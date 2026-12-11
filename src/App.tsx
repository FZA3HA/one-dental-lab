import { Routes, Route } from 'react-router-dom';
import { PublicLayout } from '@/components/PublicLayout';
import { Home } from '@/pages/Home';
import { About } from '@/pages/About';
import { Services } from '@/pages/Services';
import { ServiceDetail } from '@/pages/ServiceDetail';
import { Pricing } from '@/pages/Pricing';
import { Offers } from '@/pages/Offers';
import { OfferDetail } from '@/pages/OfferDetail';
import { Portfolio } from '@/pages/Portfolio';
import { PortfolioDetail } from '@/pages/PortfolioDetail';
import { Testimonials } from '@/pages/Testimonials';
import { Interviews } from '@/pages/Interviews';
import { InterviewDetail } from '@/pages/InterviewDetail';
import { Articles } from '@/pages/Articles';
import { ArticleDetail } from '@/pages/ArticleDetail';
import { Contact } from '@/pages/Contact';
import { Page } from '@/pages/Page';
import { NotFound } from '@/pages/NotFound';
import { AdminProvider } from '@/admin/AdminContext';
import { AdminLayout } from '@/admin/AdminLayout';
import { AdminLogin } from '@/admin/AdminLogin';
import { AdminRoute } from '@/admin/AdminRoute';
import { AdminDashboard } from '@/admin/AdminDashboard';
import { AdminSettings } from '@/admin/AdminSettings';
import { AdminManager } from '@/admin/AdminManager';
import { AdminResourcePage } from '@/admin/AdminResourcePage';
import { AdminUsers } from '@/admin/AdminUsers';
import { AdminPermissions } from '@/admin/AdminPermissions';
import { AdminMedia } from '@/admin/AdminMedia';
import { AdminFinance } from '@/admin/AdminFinance';
import { AdminAudit } from '@/admin/AdminAudit';
import { AdminDm } from '@/admin/AdminDm';
import { AdminPortfolioPreview } from '@/admin/AdminPortfolioPreview';
import { AdminPortfolioGallery } from '@/admin/AdminPortfolioGallery';
import { DmPage } from '@/pages/DmPage';
import { PublicAuth } from '@/pages/PublicAuth';

const serviceFields = [
  { key: 'name', label: 'Name', required: true }, { key: 'nameAr', label: 'Arabic name' }, { key: 'slug', label: 'Slug' }, { key: 'shortDescription', label: 'Short description', type: 'textarea' as const }, { key: 'shortDescriptionAr', label: 'Arabic short description', type: 'textarea' as const }, { key: 'description', label: 'Detailed description', type: 'textarea' as const }, { key: 'descriptionAr', label: 'Arabic detailed description', type: 'textarea' as const }, { key: 'price', label: 'Price', type: 'number' as const }, { key: 'previousPrice', label: 'Previous price', type: 'number' as const }, { key: 'currency', label: 'Currency' }, { key: 'unit', label: 'Unit or pricing basis' }, { key: 'categoryId', label: 'Category ID' }, { key: 'availability', label: 'Available', type: 'checkbox' as const }, { key: 'featured', label: 'Featured', type: 'checkbox' as const }, { key: 'displayOrder', label: 'Display order', type: 'number' as const }, { key: 'pricingNotes', label: 'Pricing notes', type: 'textarea' as const }, { key: 'additionalInfo', label: 'Additional info', type: 'textarea' as const }, { key: 'seoTitle', label: 'SEO title' }, { key: 'seoDescription', label: 'SEO description' }, { key: 'videoUrl', label: 'Video URL' },
];
const offerFields = [
  { key: 'title', label: 'Title', required: true }, { key: 'titleAr', label: 'Arabic title' }, { key: 'slug', label: 'Slug' }, { key: 'description', label: 'Description', type: 'textarea' as const }, { key: 'descriptionAr', label: 'Arabic description', type: 'textarea' as const }, { key: 'promotionalMediaId', label: 'Promotional image media ID' }, { key: 'videoMediaId', label: 'Video media ID' }, { key: 'videoUrl', label: 'External video URL' }, { key: 'discountAmount', label: 'Discount amount', type: 'number' as const }, { key: 'discountPercent', label: 'Discount percent', type: 'number' as const }, { key: 'previousPrice', label: 'Previous price', type: 'number' as const }, { key: 'newPrice', label: 'New price', type: 'number' as const }, { key: 'currency', label: 'Currency' }, { key: 'conditions', label: 'Conditions', type: 'textarea' as const }, { key: 'conditionsAr', label: 'Arabic conditions', type: 'textarea' as const }, { key: 'startAt', label: 'Start date and time', type: 'date' as const }, { key: 'endAt', label: 'End date and time', type: 'date' as const }, { key: 'timezone', label: 'Timezone' }, { key: 'featured', label: 'Featured', type: 'checkbox' as const }, { key: 'displayOrder', label: 'Display order', type: 'number' as const }, { key: 'seoTitle', label: 'SEO title' }, { key: 'seoDescription', label: 'SEO description' },
];
const portfolioFields = [
  { key: 'title', label: 'Title', required: true }, { key: 'titleAr', label: 'Arabic title' }, { key: 'slug', label: 'Slug' }, { key: 'description', label: 'Description', type: 'textarea' as const }, { key: 'descriptionAr', label: 'Arabic description', type: 'textarea' as const }, { key: 'serviceCategory', label: 'Service category' }, { key: 'technicalDetails', label: 'Technical details', type: 'textarea' as const }, { key: 'technicalDetailsAr', label: 'Arabic technical details', type: 'textarea' as const }, { key: 'categoryId', label: 'Category ID' }, { key: 'coverMediaId', label: 'Cover media ID' }, { key: 'videoUrl', label: 'Video URL' }, { key: 'featured', label: 'Pinned', type: 'checkbox' as const }, { key: 'commentsEnabled', label: 'Comments enabled', type: 'checkbox' as const }, { key: 'displayOrder', label: 'Display order', type: 'number' as const }, { key: 'seoTitle', label: 'SEO title' }, { key: 'seoDescription', label: 'SEO description' },
];
const testimonialFields = [
  { key: 'dentistName', label: 'Dentist name', required: true }, { key: 'dentistNameAr', label: 'Arabic name' }, { key: 'dentistPhotoMediaId', label: 'Photo media ID' }, { key: 'clinicName', label: 'Clinic' }, { key: 'professionalTitle', label: 'Professional title' }, { key: 'review', label: 'Review', type: 'textarea' as const, required: true }, { key: 'reviewAr', label: 'Arabic review', type: 'textarea' as const }, { key: 'rating', label: 'Rating', type: 'number' as const }, { key: 'videoMediaId', label: 'Video media ID' }, { key: 'videoUrl', label: 'Video URL' }, { key: 'relatedServiceId', label: 'Related service ID' }, { key: 'featured', label: 'Featured', type: 'checkbox' as const }, { key: 'displayOrder', label: 'Display order', type: 'number' as const },
];
const interviewFields = [
  { key: 'title', label: 'Title', required: true }, { key: 'titleAr', label: 'Arabic title' }, { key: 'slug', label: 'Slug' }, { key: 'guestName', label: 'Guest name', required: true }, { key: 'guestNameAr', label: 'Arabic guest name' }, { key: 'guestPhotoMediaId', label: 'Guest photo media ID' }, { key: 'guestProfessionalInfo', label: 'Guest professional info', type: 'textarea' as const }, { key: 'coverMediaId', label: 'Cover media ID' }, { key: 'videoMediaId', label: 'Video media ID' }, { key: 'videoUrl', label: 'External video URL' }, { key: 'description', label: 'Description', type: 'textarea' as const }, { key: 'descriptionAr', label: 'Arabic description', type: 'textarea' as const }, { key: 'publishedAt', label: 'Publication date', type: 'date' as const }, { key: 'transcript', label: 'Transcript', type: 'textarea' as const }, { key: 'featured', label: 'Featured', type: 'checkbox' as const }, { key: 'commentsEnabled', label: 'Comments enabled', type: 'checkbox' as const }, { key: 'seoTitle', label: 'SEO title' }, { key: 'seoDescription', label: 'SEO description' },
];
const articleFields = [
  { key: 'title', label: 'Title', required: true }, { key: 'titleAr', label: 'Arabic title' }, { key: 'slug', label: 'Slug' }, { key: 'excerpt', label: 'Excerpt', type: 'textarea' as const }, { key: 'excerptAr', label: 'Arabic excerpt', type: 'textarea' as const }, { key: 'body', label: 'Body', type: 'textarea' as const, required: true }, { key: 'bodyAr', label: 'Arabic body', type: 'textarea' as const }, { key: 'coverMediaId', label: 'Cover media ID' }, { key: 'author', label: 'Author' }, { key: 'publishedAt', label: 'Publication date', type: 'date' as const }, { key: 'featured', label: 'Featured', type: 'checkbox' as const }, { key: 'commentsEnabled', label: 'Comments enabled', type: 'checkbox' as const }, { key: 'seoTitle', label: 'SEO title' }, { key: 'seoDescription', label: 'SEO description' },
];
const pageFields = [{ key: 'title', label: 'Title', required: true }, { key: 'titleAr', label: 'Arabic title' }, { key: 'slug', label: 'Slug', required: true }, { key: 'seoTitle', label: 'SEO title' }, { key: 'seoDescription', label: 'SEO description' }, { key: 'visible', label: 'Visible', type: 'checkbox' as const }];
const navigationFields = [{ key: 'label', label: 'Label', required: true }, { key: 'labelAr', label: 'Arabic label' }, { key: 'href', label: 'Link', required: true }, { key: 'order', label: 'Order', type: 'number' as const }, { key: 'visible', label: 'Visible', type: 'checkbox' as const }];
const commentFields = [{ key: 'displayName', label: 'Display name' }, { key: 'body', label: 'Comment', type: 'textarea' as const }, { key: 'spam', label: 'Spam', type: 'checkbox' as const }, { key: 'reported', label: 'Reported', type: 'checkbox' as const }];
const inquiryFields = [{ key: 'status', label: 'Status' }, { key: 'response', label: 'Response', type: 'textarea' as const }, { key: 'respondedAt', label: 'Responded at', type: 'date' as const }];

const contentStatuses = ['DRAFT', 'PUBLISHED', 'UNPUBLISHED', 'ARCHIVED'];
const offerStatuses = ['DRAFT', 'SCHEDULED', 'PUBLISHED', 'PAUSED', 'EXPIRED', 'TERMINATED', 'ARCHIVED'];
const commentStatuses = ['PENDING', 'APPROVED', 'REJECTED', 'HIDDEN', 'SPAM'];
const inquiryStatuses = ['NEW', 'IN_PROGRESS', 'RESPONDED', 'CLOSED', 'SPAM'];

export function App() {
  return (
    <AdminProvider>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="services" element={<Services />} />
          <Route path="services/:slug" element={<ServiceDetail />} />
          <Route path="pricing" element={<Pricing />} />
          <Route path="offers" element={<Offers />} />
          <Route path="offers/:slug" element={<OfferDetail />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="portfolio/:slug" element={<PortfolioDetail />} />
          <Route path="testimonials" element={<Testimonials />} />
          <Route path="interviews" element={<Interviews />} />
          <Route path="interviews/:slug" element={<InterviewDetail />} />
          <Route path="articles" element={<Articles />} />
          <Route path="articles/:slug" element={<ArticleDetail />} />
          <Route path="contact" element={<Contact />} />
          <Route path="pages/:slug" element={<Page />} />
          <Route path="login" element={<PublicAuth mode="login" />} />
          <Route path="register" element={<PublicAuth mode="register" />} />
          <Route path="dm" element={<DmPage basePath="/dm" />} />
          <Route path="dm/:conversationId" element={<DmPage basePath="/dm" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin/login" element={<AdminLogin />} />
        <Route path="admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="settings" element={<AdminSettings kind="settings" />} />
          <Route path="business" element={<AdminSettings kind="business" />} />
          <Route path="manager" element={<AdminManager />} />
          <Route path="system" element={<AdminSettings kind="system" />} />
          <Route path="dm" element={<AdminDm />} />
          <Route path="dm/:conversationId" element={<AdminDm />} />
          <Route path="services" element={<AdminResourcePage title="Services" resource="services" fields={serviceFields} statusOptions={contentStatuses} />} />
          <Route path="offers" element={<AdminResourcePage title="Offers" resource="offers" fields={offerFields} statusOptions={offerStatuses} />} />
          <Route path="portfolio" element={<AdminResourcePage title="Portfolio" resource="portfolio" fields={portfolioFields} statusOptions={contentStatuses} />} />
          <Route path="portfolio/:id/gallery" element={<AdminPortfolioGallery />} />
          <Route path="portfolio/:slug/preview" element={<AdminPortfolioPreview />} />
          <Route path="testimonials" element={<AdminResourcePage title="Testimonials" resource="testimonials" fields={testimonialFields} statusOptions={contentStatuses} />} />
          <Route path="interviews" element={<AdminResourcePage title="Interviews" resource="interviews" fields={interviewFields} statusOptions={contentStatuses} />} />
          <Route path="articles" element={<AdminResourcePage title="Articles" resource="articles" fields={articleFields} statusOptions={contentStatuses} />} />
          <Route path="comments" element={<AdminResourcePage title="Comments" resource="comments" fields={commentFields} statusOptions={commentStatuses} />} />
          <Route path="inquiries" element={<AdminResourcePage title="Contact inquiries" resource="inquiries" fields={inquiryFields} statusOptions={inquiryStatuses} />} />
          <Route path="pages" element={<AdminResourcePage title="Pages" resource="pages" fields={pageFields} statusOptions={contentStatuses} />} />
          <Route path="navigation" element={<AdminResourcePage title="Navigation" resource="navigation" fields={navigationFields} />} />
          <Route path="media" element={<AdminMedia />} />
          <Route path="employees" element={<AdminUsers role="EMPLOYEE" />} />
          <Route path="accountants" element={<AdminUsers role="ACCOUNTANT" />} />
          <Route path="permissions" element={<AdminPermissions />} />
          <Route path="finance" element={<AdminFinance />} />
          <Route path="audit" element={<AdminAudit />} />
        </Route>
      </Routes>
    </AdminProvider>
  );
}
