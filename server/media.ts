import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import sharp from 'sharp';
import { prisma } from './db.js';

export const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);
export const ALLOWED_VIDEO_MIME = new Set(['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime']);
export const ALLOWED_FILE_MIME = new Set(['application/pdf']);
export const ALLOWED_MIME = new Set([...ALLOWED_IMAGE_MIME, ...ALLOWED_VIDEO_MIME, ...ALLOWED_FILE_MIME]);

export interface MediaStorage {
  put(key: string, data: Buffer, contentType: string): Promise<{ url: string }>;
  remove(key: string): Promise<void>;
  publicUrl(key: string): string;
}

export class LocalMediaStorage implements MediaStorage {
  constructor(private root: string, private publicBase: string) {}
  async put(key: string, data: Buffer): Promise<{ url: string }> {
    const dest = path.resolve(this.root, key);
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.writeFile(dest, data);
    return { url: this.publicUrl(key) };
  }
  async remove(key: string): Promise<void> {
    await fs.rm(path.resolve(this.root, key), { force: true }).catch(() => undefined);
  }
  publicUrl(key: string): string {
    return `${this.publicBase.replace(/\/$/, '')}/${key.split(path.sep).join('/')}`;
  }
}

export class S3MediaStorage implements MediaStorage {
  private client: S3Client;
  constructor(private bucket: string, private publicBase: string, opts: { region: string; endpoint?: string; accessKeyId?: string; secretAccessKey?: string; forcePathStyle?: boolean }) {
    this.client = new S3Client({ region: opts.region, endpoint: opts.endpoint, forcePathStyle: opts.forcePathStyle ?? Boolean(opts.endpoint), credentials: opts.accessKeyId && opts.secretAccessKey ? { accessKeyId: opts.accessKeyId, secretAccessKey: opts.secretAccessKey } : undefined });
  }
  async put(key: string, data: Buffer, contentType: string): Promise<{ url: string }> {
    await this.client.send(new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: data, ContentType: contentType }));
    return { url: this.publicUrl(key) };
  }
  async remove(key: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key })).catch(() => undefined);
  }
  async get(key: string) { return this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: key })); }
  publicUrl(key: string): string { return `${this.publicBase.replace(/\/$/, '')}/${key}`; }
}

export function mediaStorage(): MediaStorage {
  if (process.env.MEDIA_STORAGE === 's3') {
    const region = process.env.S3_REGION ?? 'us-east-1';
    const bucket = process.env.S3_BUCKET ?? '';
    const endpoint = process.env.S3_ENDPOINT || undefined;
    const publicBase = process.env.S3_PUBLIC_URL || (endpoint ? `${endpoint}/${bucket}` : `https://${bucket}.s3.${region}.amazonaws.com`);
    return new S3MediaStorage(bucket, publicBase, { region, endpoint, accessKeyId: process.env.S3_ACCESS_KEY_ID, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY, forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true' });
  }
  const root = path.resolve(process.cwd(), process.env.MEDIA_ROOT ?? 'uploads');
  const publicBase = process.env.PUBLIC_MEDIA_URL ?? '/uploads';
  return new LocalMediaStorage(root, publicBase);
}

export function maxUploadBytes(): number {
  return Number(process.env.MAX_UPLOAD_BYTES ?? 26214400);
}

export function validateUpload(file: Express.Multer.File): { ok: boolean; error?: string } {
  if (!file || !file.originalname) return { ok: false, error: 'Missing file.' };
  if (file.size > maxUploadBytes()) return { ok: false, error: `File too large. Max ${maxUploadBytes()} bytes.` };
  if (!ALLOWED_MIME.has(file.mimetype)) return { ok: false, error: `Unsupported file type: ${file.mimetype}` };
  const ext = path.extname(file.originalname).toLowerCase();
  if (/\.(php|js|mjs|ts|jsx|tsx|html|htm|xhtml|svg|xml|exe|bat|cmd|sh|ps1|dll|so)$/i.test(ext)) {
    return { ok: false, error: 'Dangerous file extension.' };
  }
  if (!hasValidMagic(file.buffer, file.mimetype)) return { ok: false, error: 'File content does not match its type.' };
  return { ok: true };
}

function hasValidMagic(buf: Buffer, mime: string): boolean {
  if (mime === 'application/pdf') return buf.subarray(0, 5).toString('ascii') === '%PDF-';
  if (mime === 'image/jpeg') return buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mime === 'image/png') return buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  if (mime === 'image/gif') return buf.subarray(0, 6).toString('ascii') === 'GIF87a' || buf.subarray(0, 6).toString('ascii') === 'GIF89a';
  if (mime === 'image/webp') return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
  if (mime === 'image/avif') return buf.subarray(4, 12).toString('ascii').includes('ftyp');
  if (mime.startsWith('video/')) return buf.length > 4;
  return true;
}

export function safeExtension(mime: string, originalName: string): string {
  const byMime: Record<string, string> = {
    'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'image/avif': '.avif',
    'video/mp4': '.mp4', 'video/webm': '.webm', 'video/ogg': '.ogv', 'video/quicktime': '.mov', 'application/pdf': '.pdf',
  };
  return byMime[mime] ?? path.extname(originalName).toLowerCase().replace(/[^a-z0-9.]/g, '') ?? '';
}

export async function saveMediaAsset(file: Express.Multer.File, userId: string | null, kindOverride?: 'IMAGE' | 'VIDEO' | 'FILE') {
  const kind = kindOverride ?? (file.mimetype.startsWith('image/') ? 'IMAGE' : file.mimetype.startsWith('video/') ? 'VIDEO' : 'FILE');
  const id = crypto.randomUUID();
  const ext = safeExtension(file.mimetype, file.originalname);
  const key = `${kind.toLowerCase()}/${id}${ext}`;
  const storage = mediaStorage();
  const { url } = await storage.put(key, file.buffer, file.mimetype);
  let width: number | null = null;
  let height: number | null = null;
  let thumbnailKey: string | null = null;
  let thumbnailUrl: string | null = null;
  if (kind === 'IMAGE') {
    try {
      const image = sharp(file.buffer);
      const meta = await image.metadata();
      width = meta.width ?? null;
      height = meta.height ?? null;
      const thumbBuffer = await image.clone().resize({ width: 480, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
      thumbnailKey = `${kind.toLowerCase()}/${id}.thumb.webp`;
      const thumb = await storage.put(thumbnailKey, thumbBuffer, 'image/webp');
      thumbnailUrl = thumb.url;
    } catch {
      thumbnailKey = null;
      thumbnailUrl = null;
    }
  }
  return prisma.mediaAsset.create({
    data: {
      kind,
      filename: `${id}${ext}`,
      originalFilename: sanitizeOriginalName(file.originalname),
      mimeType: file.mimetype,
      size: file.size,
      storageKey: key,
      url,
      thumbnailKey,
      thumbnailUrl,
      width,
      height,
      createdById: userId,
    },
  });
}

function sanitizeOriginalName(name: string): string {
  return name.replace(/[\\/\u0000-\u001F\u007F]/g, '_').slice(0, 255);
}

export async function mediaDependents(mediaId: string): Promise<string[]> {
  const deps: string[] = [];
  const checks: Array<[string, () => Promise<number>]> = [
    ['business logo', () => prisma.businessSettings.count({ where: { logoMediaId: mediaId } })],
    ['favicon', () => prisma.businessSettings.count({ where: { faviconMediaId: mediaId } })],
    ['manager photo', () => prisma.managerProfile.count({ where: { photoMediaId: mediaId } })],
    ['service media', () => prisma.serviceMedia.count({ where: { mediaId } })],
    ['offer media', () => prisma.offerMedia.count({ where: { mediaId } })],
    ['portfolio media', () => prisma.portfolioMedia.count({ where: { mediaId } })],
    ['testimonial photo', () => prisma.testimonial.count({ where: { dentistPhotoMediaId: mediaId } })],
    ['interview media', () => prisma.interview.count({ where: { OR: [{ guestPhotoMediaId: mediaId }, { coverMediaId: mediaId }, { videoMediaId: mediaId }] } })],
    ['article cover', () => prisma.article.count({ where: { coverMediaId: mediaId } })],
    ['expense receipt', () => prisma.expense.count({ where: { receiptMediaId: mediaId } })],
    ['financial document', () => prisma.financialDocument.count({ where: { mediaId } })],
  ];
  for (const [label, fn] of checks) {
    if ((await fn()) > 0) deps.push(label);
  }
  return deps;
}
