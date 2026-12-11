import { Router } from 'express';
import { z } from 'zod';
import Decimal from 'decimal.js';
import { prisma } from '../db.js';
import { requireAuth, requireCsrf, requirePermission, audit } from '../auth.js';
import { sanitizePlainText } from '../sanitize.js';
import type { InvoiceStatus, Prisma } from '@prisma/client';

export const adminFinanceRouter = Router();
adminFinanceRouter.use(requireAuth, requireCsrf);

adminFinanceRouter.get('/dashboard', requirePermission('view_financial_dashboard', 'view_financial_summaries'), async (_req, res) => {
  const [invoiceCount, paidInvoices, payments, expenses, recentInvoices, recentExpenses] = await Promise.all([
    prisma.invoice.count({ where: { voided: false } }),
    prisma.invoice.count({ where: { status: 'PAID', voided: false } }),
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: 'COMPLETED' } }),
    prisma.expense.aggregate({ _sum: { amount: true }, where: { voided: false } }),
    prisma.invoice.findMany({ where: { voided: false }, orderBy: { createdAt: 'desc' }, take: 5 }),
    prisma.expense.findMany({ where: { voided: false }, orderBy: { date: 'desc' }, take: 5 }),
  ]);
  res.json({ invoiceCount, paidInvoices, paymentsTotal: payments._sum.amount?.toString() ?? '0', expensesTotal: expenses._sum.amount?.toString() ?? '0', recentInvoices, recentExpenses, note: 'Foundation only; no tax compliance is claimed.' });
});

const invoiceItemSchema = z.object({ description: z.string().min(1).max(500), quantity: z.coerce.number().positive(), unitPrice: z.coerce.number().nonnegative() });
const invoiceSchema = z.object({
  customerName: z.string().min(1).max(255), customerEmail: z.string().email().max(255).optional().or(z.literal('')), customerAddress: z.string().max(1000).optional().or(z.literal('')),
  issueDate: z.string().optional(), dueDate: z.string().optional().or(z.literal('')), currency: z.string().max(8).default('USD'), status: z.enum(['DRAFT','ISSUED','PARTIALLY_PAID','PAID','VOID','CANCELLED']).default('DRAFT'),
  tax: z.coerce.number().nonnegative().default(0), notes: z.string().max(4000).optional().or(z.literal('')), items: z.array(invoiceItemSchema).min(1),
});

adminFinanceRouter.get('/invoices', requirePermission('view_invoices', 'manage_invoices'), async (req, res) => {
  const page = Math.max(1, Number(req.query.page ?? 1)); const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize ?? 25)));
  const where: Prisma.InvoiceWhereInput = { voided: false };
  if (req.query.status) where.status = String(req.query.status) as InvoiceStatus;
  const [items, total] = await Promise.all([
    prisma.invoice.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize, include: { items: true, payments: true } }),
    prisma.invoice.count({ where }),
  ]);
  res.json({ items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
});

adminFinanceRouter.get('/invoices/:id', requirePermission('view_invoices', 'manage_invoices'), async (req, res) => {
  const inv = await prisma.invoice.findUnique({ where: { id: (req.params.id as string) }, include: { items: true, payments: true, documents: { include: { media: true } }, records: true } });
  if (!inv) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  res.json(inv);
});

adminFinanceRouter.post('/invoices', requirePermission('manage_invoices', 'create_invoices'), async (req, res) => {
  const parsed = invoiceSchema.safeParse(req.body); if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  const currency = parsed.data.currency.toUpperCase();
  const items = parsed.data.items.map((i) => ({ description: sanitizePlainText(i.description), quantity: new Decimal(i.quantity).toString(), unitPrice: new Decimal(i.unitPrice).toString(), total: new Decimal(i.quantity).mul(i.unitPrice).toString() }));
  const subtotal = items.reduce((a, i) => a.plus(i.total), new Decimal(0));
  const tax = new Decimal(parsed.data.tax); const total = subtotal.plus(tax);
  const invoiceNumber = await nextInvoiceNumber();
  const created = await prisma.$transaction(async (tx) => {
    const inv = await tx.invoice.create({ data: { invoiceNumber, customerName: sanitizePlainText(parsed.data.customerName), customerEmail: parsed.data.customerEmail ? sanitizePlainText(parsed.data.customerEmail) : null, customerAddress: parsed.data.customerAddress ? sanitizePlainText(parsed.data.customerAddress) : null, issueDate: parsed.data.issueDate ? new Date(parsed.data.issueDate) : new Date(), dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null, currency, status: parsed.data.status, subtotal: subtotal.toString(), tax: tax.toString(), total: total.toString(), notes: parsed.data.notes ? sanitizePlainText(parsed.data.notes) : null, createdById: req.user!.id, items: { create: items } } });
    await tx.financialRecord.create({ data: { kind: 'INVOICE', title: `Invoice ${inv.invoiceNumber}`, amount: total.toString(), currency, invoiceId: inv.id, customerName: inv.customerName, createdById: req.user!.id } });
    return inv;
  });
  await audit({ req, action: 'FINANCIAL_RECORD_CREATED', entityType: 'Invoice', entityId: created.id, metadata: { invoiceNumber, total: total.toString() } });
  res.status(201).json(created);
});

adminFinanceRouter.post('/invoices/:id/void', requirePermission('manage_invoices', 'delete_void_invoices'), async (req, res) => {
  const schema = z.object({ reason: z.string().min(1).max(1000) }); const parsed = schema.safeParse(req.body); if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  const inv = await prisma.invoice.update({ where: { id: (req.params.id as string) }, data: { voided: true, status: 'VOID', voidReason: sanitizePlainText(parsed.data.reason) } });
  await prisma.financialRecord.create({ data: { kind: 'REVERSAL', title: `Void invoice ${inv.invoiceNumber}`, amount: inv.total.toString(), currency: inv.currency, invoiceId: inv.id, createdById: req.user!.id, voided: true, voidReason: sanitizePlainText(parsed.data.reason) } });
  await audit({ req, action: 'FINANCIAL_RECORD_REVERSAL', entityType: 'Invoice', entityId: inv.id, metadata: { reason: parsed.data.reason } });
  res.json(inv);
});

adminFinanceRouter.post('/invoices/:id/payments', requirePermission('manage_payments', 'record_payments'), async (req, res) => {
  const schema = z.object({ amount: z.coerce.number().positive(), currency: z.string().max(8).optional(), method: z.string().max(64).optional().or(z.literal('')), paidAt: z.string().optional(), reference: z.string().max(255).optional().or(z.literal('')), notes: z.string().max(2000).optional().or(z.literal('')) });
  const parsed = schema.safeParse(req.body); if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  const invoice = await prisma.invoice.findUnique({ where: { id: (req.params.id as string) } }); if (!invoice) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  const payment = await prisma.$transaction(async (tx) => {
    const p = await tx.payment.create({ data: { invoiceId: invoice.id, amount: new Decimal(parsed.data.amount).toString(), currency: (parsed.data.currency ?? invoice.currency).toUpperCase(), method: parsed.data.method ? sanitizePlainText(parsed.data.method) : null, paidAt: parsed.data.paidAt ? new Date(parsed.data.paidAt) : new Date(), reference: parsed.data.reference ? sanitizePlainText(parsed.data.reference) : null, notes: parsed.data.notes ? sanitizePlainText(parsed.data.notes) : null, status: 'COMPLETED', createdById: req.user!.id } });
    await tx.financialRecord.create({ data: { kind: 'PAYMENT', title: `Payment for ${invoice.invoiceNumber}`, amount: p.amount.toString(), currency: p.currency, invoiceId: invoice.id, paymentId: p.id, createdById: req.user!.id } });
    const paid = (await tx.payment.aggregate({ where: { invoiceId: invoice.id, status: 'COMPLETED' }, _sum: { amount: true } }))._sum.amount ?? new Decimal(0);
    const total = new Decimal(invoice.total.toString());
    await tx.invoice.update({ where: { id: invoice.id }, data: { status: paid.gte(total) ? 'PAID' : paid.gt(0) ? 'PARTIALLY_PAID' : invoice.status } });
    return p;
  });
  await audit({ req, action: 'FINANCIAL_RECORD_CREATED', entityType: 'Payment', entityId: payment.id });
  res.status(201).json(payment);
});

adminFinanceRouter.post('/payments/:id/reversal', requirePermission('manage_payments', 'edit_payment_records'), async (req, res) => {
  const schema = z.object({ reason: z.string().min(1).max(1000) }); const parsed = schema.safeParse(req.body); if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  const p = await prisma.payment.findUnique({ where: { id: (req.params.id as string) } }); if (!p) { res.status(404).json({ error: 'NOT_FOUND' }); return; }
  const reversal = await prisma.$transaction(async (tx) => {
    const r = await tx.payment.create({ data: { invoiceId: p.invoiceId, amount: p.amount.toString(), currency: p.currency, method: p.method, paidAt: new Date(), reference: p.reference, notes: sanitizePlainText(parsed.data.reason), status: 'REVERSAL', reversalOfId: p.id, createdById: req.user!.id } });
    await tx.financialRecord.create({ data: { kind: 'REVERSAL', title: `Reversal of payment ${p.id}`, amount: p.amount.toString(), currency: p.currency, invoiceId: p.invoiceId, paymentId: r.id, createdById: req.user!.id } });
    return r;
  });
  await audit({ req, action: 'FINANCIAL_RECORD_REVERSAL', entityType: 'Payment', entityId: p.id, metadata: { reversalId: reversal.id } });
  res.status(201).json(reversal);
});

const expenseSchema = z.object({ categoryId: z.string().optional().or(z.literal('')), description: z.string().min(1).max(500), amount: z.coerce.number().positive(), currency: z.string().max(8).default('USD'), date: z.string().optional(), supplierName: z.string().max(255).optional().or(z.literal('')), receiptMediaId: z.string().optional().or(z.literal('')), notes: z.string().max(2000).optional().or(z.literal('')) });

adminFinanceRouter.get('/expenses', requirePermission('view_expenses', 'manage_expenses'), async (_req, res) => { res.json(await prisma.expense.findMany({ orderBy: { date: 'desc' }, include: { category: true, receiptMedia: true } })); });
adminFinanceRouter.post('/expenses', requirePermission('manage_expenses', 'record_expenses'), async (req, res) => {
  const parsed = expenseSchema.safeParse(req.body); if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  const created = await prisma.expense.create({ data: { categoryId: parsed.data.categoryId ? parsed.data.categoryId : null, description: sanitizePlainText(parsed.data.description), amount: new Decimal(parsed.data.amount).toString(), currency: parsed.data.currency.toUpperCase(), date: parsed.data.date ? new Date(parsed.data.date) : new Date(), supplierName: parsed.data.supplierName ? sanitizePlainText(parsed.data.supplierName) : null, receiptMediaId: parsed.data.receiptMediaId ? parsed.data.receiptMediaId : null, notes: parsed.data.notes ? sanitizePlainText(parsed.data.notes) : null, createdById: req.user!.id } });
  await prisma.financialRecord.create({ data: { kind: 'EXPENSE', title: created.description, amount: created.amount.toString(), currency: created.currency, expenseId: created.id, supplierName: created.supplierName, createdById: req.user!.id } });
  await audit({ req, action: 'FINANCIAL_RECORD_CREATED', entityType: 'Expense', entityId: created.id });
  res.status(201).json(created);
});
adminFinanceRouter.post('/expenses/:id/void', requirePermission('manage_expenses', 'edit_expenses'), async (req, res) => {
  const schema = z.object({ reason: z.string().min(1).max(1000) }); const parsed = schema.safeParse(req.body); if (!parsed.success) { res.status(400).json({ error: 'VALIDATION' }); return; }
  const e = await prisma.expense.update({ where: { id: (req.params.id as string) }, data: { voided: true, voidReason: sanitizePlainText(parsed.data.reason) } });
  await prisma.financialRecord.create({ data: { kind: 'REVERSAL', title: `Void expense ${e.description}`, amount: e.amount.toString(), currency: e.currency, expenseId: e.id, createdById: req.user!.id, voided: true, voidReason: sanitizePlainText(parsed.data.reason) } });
  await audit({ req, action: 'FINANCIAL_RECORD_REVERSAL', entityType: 'Expense', entityId: e.id });
  res.json(e);
});

adminFinanceRouter.get('/reports', requirePermission('view_financial_reports', 'view_financial_dashboard'), async (_req, res) => {
  const [invoices, payments, expenses] = await Promise.all([
    prisma.invoice.aggregate({ _sum: { total: true, subtotal: true, tax: true }, where: { voided: false } }),
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: 'COMPLETED' } }),
    prisma.expense.aggregate({ _sum: { amount: true }, where: { voided: false } }),
  ]);
  res.json({ invoices: { total: invoices._sum.total?.toString() ?? '0', subtotal: invoices._sum.subtotal?.toString() ?? '0', tax: invoices._sum.tax?.toString() ?? '0' }, paymentsTotal: payments._sum.amount?.toString() ?? '0', expensesTotal: expenses._sum.amount?.toString() ?? '0', note: 'No tax compliance is claimed.' });
});

adminFinanceRouter.get('/reports/export.csv', requirePermission('export_financial_reports', 'view_financial_reports'), async (_req, res) => {
  const invoices = await prisma.invoice.findMany({ where: { voided: false }, include: { payments: true } });
  const rows = [['invoiceNumber','customerName','status','subtotal','tax','total','currency','paid'].join(',')];
  for (const i of invoices) {
    const paid = i.payments.filter((p) => p.status === 'COMPLETED').reduce((a, p) => a.plus(p.amount.toString()), new Decimal(0));
    rows.push([i.invoiceNumber, csv(i.customerName), i.status, i.subtotal.toString(), i.tax.toString(), i.total.toString(), i.currency, paid.toString()].join(','));
  }
  res.set('Content-Type', 'text/csv').set('Content-Disposition', 'attachment; filename="financial-report.csv"').send(rows.join('\n'));
});

async function nextInvoiceNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const count = await prisma.invoice.count({ where: { invoiceNumber: { startsWith: `INV-${year}-` } } });
  return `INV-${year}-${String(count + 1).padStart(6, '0')}`;
}

function csv(s: string): string { return `"${s.replace(/"/g, '""')}"`; }
