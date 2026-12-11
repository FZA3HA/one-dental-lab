import { prisma } from './db.js';
import { PERMISSIONS } from './permissions.js';

export async function seedPermissions(): Promise<void> {
  for (const p of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key: p.key },
      update: { name: p.name, group: p.group, description: p.name },
      create: { key: p.key, name: p.name, group: p.group, description: p.name },
    });
  }
}

export async function seedBusinessDefaults(): Promise<void> {
  await prisma.businessSettings.upsert({
    where: { id: 'main' },
    update: {
      defaultLanguage: process.env.DEFAULT_LANGUAGE ?? 'ar',
      direction: process.env.DEFAULT_DIRECTION ?? 'rtl',
    },
    create: {
      id: 'main',
      name: '1D | ONE DENTAL LAB',
      currency: process.env.DEFAULT_CURRENCY ?? 'USD',
      timezone: process.env.DEFAULT_TIMEZONE ?? 'UTC',
      defaultLanguage: process.env.DEFAULT_LANGUAGE ?? 'ar',
      direction: process.env.DEFAULT_DIRECTION ?? 'rtl',
      robots: 'index,follow',
      commentSettings: {
        allowedTypes: ['PORTFOLIO', 'ARTICLE', 'INTERVIEW'],
        requireApproval: true,
        autoPublish: false,
        disabledByDefault: false,
      },
      homepageConfig: {
        featuredServices: true,
        featuredPortfolio: true,
        activeOffers: true,
        featuredTestimonials: true,
        featuredInterviews: true,
        latestContent: true,
      },
    },
  });
  await prisma.managerProfile.upsert({
    where: { id: 'main' },
    update: {},
    create: { id: 'main', name: '', professionalTitle: '', biography: '' },
  });
  const nav = [
    { label: 'الخدمات', labelAr: 'الخدمات', href: '/services', order: 10 },
    { label: 'الأسعار', labelAr: 'الأسعار', href: '/pricing', order: 20 },
    { label: 'العروض', labelAr: 'العروض', href: '/offers', order: 30 },
    { label: 'أعمالنا', labelAr: 'أعمالنا', href: '/portfolio', order: 40 },
    { label: 'آراء الأطباء', labelAr: 'آراء الأطباء', href: '/testimonials', order: 50 },
    { label: 'المقابلات', labelAr: 'المقابلات', href: '/interviews', order: 60 },
    { label: 'من نحن', labelAr: 'من نحن', href: '/about', order: 70 },
    { label: 'تواصل معنا', labelAr: 'تواصل معنا', href: '/contact', order: 80 },
  ];
  for (const item of nav) {
    const existing = await prisma.siteNavigation.findFirst({ where: { href: item.href } });
    if (!existing) await prisma.siteNavigation.create({ data: item });
  }
}

export async function seedAll(): Promise<void> {
  await seedPermissions();
  await seedBusinessDefaults();
}
