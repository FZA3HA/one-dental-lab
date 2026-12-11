export type ContentStatus = 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED' | 'ARCHIVED' | 'EXPIRED';
export type OfferStatus = 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'PAUSED' | 'EXPIRED' | 'TERMINATED' | 'ARCHIVED';

export type MediaAsset = {
  id: string; kind: 'IMAGE' | 'VIDEO' | 'FILE'; filename: string; originalFilename: string; mimeType: string; size: number; url: string;
  thumbnailUrl?: string | null; alt?: string | null; caption?: string | null; width?: number | null; height?: number | null; externalUrl?: string | null;
};

export type Service = {
  id: string; slug: string; name: string; nameAr?: string | null; shortDescription?: string | null; shortDescriptionAr?: string | null; description?: string | null; descriptionAr?: string | null;
  price?: string | null; previousPrice?: string | null; currency: string; unit?: string | null; categoryId?: string | null; availability: boolean; displayOrder: number; featured: boolean; status: ContentStatus;
  pricingNotes?: string | null; additionalInfo?: string | null; seoTitle?: string | null; seoDescription?: string | null; videoUrl?: string | null; category?: { id: string; slug: string; name: string; nameAr?: string | null } | null;
  features?: { id: string; label: string; labelAr?: string | null; order: number }[]; media?: { id: string; media: MediaAsset; role: string; order: number }[];
};

export type Offer = {
  id: string; slug: string; title: string; titleAr?: string | null; description?: string | null; descriptionAr?: string | null; promotionalMediaId?: string | null; videoMediaId?: string | null; videoUrl?: string | null;
  discountAmount?: string | null; discountPercent?: string | null; previousPrice?: string | null; newPrice?: string | null; currency: string; conditions?: string | null; conditionsAr?: string | null; startAt?: string | null; endAt?: string | null; timezone: string;
  status: OfferStatus; featured: boolean; displayOrder: number; seoTitle?: string | null; seoDescription?: string | null; promotionalMedia?: MediaAsset | null; videoMedia?: MediaAsset | null; services?: { service: Service }[];
};

export type PortfolioItem = {
  id: string; slug: string; title: string; titleAr?: string | null; description?: string | null; descriptionAr?: string | null; serviceCategory?: string | null; technicalDetails?: string | null; technicalDetailsAr?: string | null; categoryId?: string | null;
  featured: boolean; status: ContentStatus; displayOrder: number; coverMediaId?: string | null; videoUrl?: string | null; seoTitle?: string | null; seoDescription?: string | null; commentsEnabled: boolean; coverMedia?: MediaAsset | null; gallery?: { id: string; media: MediaAsset; order: number; caption?: string | null }[]; category?: { id: string; slug: string; name: string; nameAr?: string | null } | null;
};

export type Testimonial = { id: string; dentistName: string; dentistNameAr?: string | null; dentistPhotoMediaId?: string | null; clinicName?: string | null; professionalTitle?: string | null; review: string; reviewAr?: string | null; rating?: number | null; videoMediaId?: string | null; videoUrl?: string | null; relatedServiceId?: string | null; status: ContentStatus; featured: boolean; displayOrder: number; dentistPhotoMedia?: MediaAsset | null; videoMedia?: MediaAsset | null };

export type Interview = { id: string; slug: string; title: string; titleAr?: string | null; guestName: string; guestNameAr?: string | null; guestPhotoMediaId?: string | null; guestProfessionalInfo?: string | null; coverMediaId?: string | null; videoMediaId?: string | null; videoUrl?: string | null; description?: string | null; descriptionAr?: string | null; publishedAt?: string | null; transcript?: string | null; questionsAnswers: unknown; featured: boolean; status: ContentStatus; seoTitle?: string | null; seoDescription?: string | null; commentsEnabled: boolean; guestPhotoMedia?: MediaAsset | null; coverMedia?: MediaAsset | null; videoMedia?: MediaAsset | null };

export type Article = { id: string; slug: string; title: string; titleAr?: string | null; excerpt?: string | null; excerptAr?: string | null; body: string; bodyAr?: string | null; coverMediaId?: string | null; author?: string | null; publishedAt?: string | null; status: ContentStatus; featured: boolean; seoTitle?: string | null; seoDescription?: string | null; commentsEnabled: boolean; coverMedia?: MediaAsset | null };

export type BusinessSettings = {
  id: string; name: string; legalName?: string | null; logoMediaId?: string | null; faviconMediaId?: string | null; biography?: string | null; biographyAr?: string | null; businessIntro?: string | null; businessIntroAr?: string | null; mission?: string | null; missionAr?: string | null; experience?: string | null; phone: string[]; whatsapp?: string | null; email?: string | null; address?: string | null; addressAr?: string | null; mapsLink?: string | null; workingHours: unknown; social: unknown; contactInstructions?: string | null; contactInstructionsAr?: string | null; contactCta?: string | null; contactCtaAr?: string | null; defaultLanguage: string; direction: string; currency: string; timezone: string; footerContent?: string | null; footerContentAr?: string | null; canonicalUrl?: string | null; seoTitle?: string | null; seoDescription?: string | null; ogImageMediaId?: string | null; robots: string; maintenanceMode: boolean; commentSettings: unknown; homepageConfig: unknown; navigationVisible: boolean; logoMedia?: MediaAsset | null; faviconMedia?: MediaAsset | null; ogImageMedia?: MediaAsset | null;
};

export type ManagerProfile = { id: string; name: string; nameAr?: string | null; photoMediaId?: string | null; professionalTitle?: string | null; professionalTitleAr?: string | null; biography?: string | null; biographyAr?: string | null; qualifications?: string | null; experience?: string | null; publicContact?: string | null; photoMedia?: MediaAsset | null };

export type AuthUser = { id: string; username: string; displayName: string; role: 'OWNER' | 'EMPLOYEE' | 'ACCOUNTANT' | 'USER' | 'DENTIST'; status: 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED'; isPrimary: boolean; permissions: string[] };
