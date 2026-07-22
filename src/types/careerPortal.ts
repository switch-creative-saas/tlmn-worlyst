// Career Portal CMS types — fully tenant-agnostic
// No organization-specific defaults live here; all defaults are set in the store.

export interface CareerPortalHero {
  headline: string;
  subheadline: string;
  ctaText: string;
  ctaLink: string;
  backgroundType: 'solid' | 'gradient' | 'image' | 'video';
  backgroundValue: string; // hex | url | gradient string
}

export interface CareerPortalAboutSection {
  enabled: boolean;
  title: string;
  richText: string; // simple plaintext for now, can be HTML
  mission: string;
  vision: string;
  coreValues: string[];
  benefits: CareerPortalBenefit[];
}

export interface CareerPortalBenefit {
  id: string;
  icon: string; // emoji or lucide icon name
  title: string;
  description: string;
}

export interface CareerPortalProcessStep {
  id: string;
  order: number;
  title: string;
  description: string;
  hidden: boolean;
}

export interface CareerPortalFaq {
  id: string;
  question: string;
  answer: string;
}

export interface CareerPortalGalleryItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  caption: string;
}

export interface CareerPortalTestimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  avatarUrl?: string;
}

export interface CareerPortalContact {
  email: string;
  phone: string;
  address: string;
  whatsapp: string;
  linkedIn: string;
  facebook: string;
  twitter: string;
  instagram: string;
}

export interface CareerPortalSeo {
  metaTitle: string;
  metaDescription: string;
  ogImageUrl: string;
  keywords: string;
  careersUrlSlug: string;
}

export interface CareerPortalConfig {
  tenantId: string;
  hero: CareerPortalHero;
  about: CareerPortalAboutSection;
  process: CareerPortalProcessStep[];
  faqs: CareerPortalFaq[];
  gallery: CareerPortalGalleryItem[];
  testimonials: CareerPortalTestimonial[];
  contact: CareerPortalContact;
  seo: CareerPortalSeo;
}
