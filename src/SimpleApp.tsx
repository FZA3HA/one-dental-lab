import { Route, Routes } from 'react-router-dom';
import { LuxuryLayout } from '@/components/luxury/LuxuryLayout';
import { HomePage } from '@/pages/luxury/HomePage';
import { ServicesPage } from '@/pages/luxury/ServicesPage';
import { ServiceDetailPage } from '@/pages/luxury/ServiceDetailPage';
import { ProcessPage } from '@/pages/luxury/ProcessPage';
import { AboutPage } from '@/pages/luxury/AboutPage';
import { ContactPage } from '@/pages/luxury/ContactPage';
import { NotFoundPage } from '@/pages/luxury/NotFoundPage';

export function SimpleApp() {
  return (
    <Routes>
      <Route element={<LuxuryLayout />}>
        <Route index element={<HomePage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="services/:slug" element={<ServiceDetailPage />} />
        <Route path="process" element={<ProcessPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
