import { create } from 'zustand';
import type { CareerPortalConfig } from '@/types/careerPortal';

const STORAGE_PREFIX = 'worklyst_careers_';
const storageKey = (tenantId: string) => `${STORAGE_PREFIX}${tenantId}`;

const buildDefault = (tenantId: string): CareerPortalConfig => ({
  tenantId,
  hero: {
    headline: 'Join Our Mission',
    subheadline: 'Make a difference. Build meaningful careers alongside passionate people.',
    ctaText: 'View Open Positions',
    ctaLink: '#open-jobs',
    backgroundType: 'gradient',
    backgroundValue: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
  },
  about: {
    enabled: true,
    title: 'About Our Organization',
    richText: 'We are dedicated to transforming communities through impact-driven work.',
    mission: 'To serve communities with excellence and compassion.',
    vision: 'A world where every person has access to quality care and opportunity.',
    coreValues: ['Integrity', 'Excellence', 'Compassion', 'Innovation', 'Accountability'],
    benefits: [
      { id: 'b1', icon: '🏥', title: 'Health Insurance', description: 'Comprehensive medical coverage for you and dependants.' },
      { id: 'b2', icon: '🏦', title: 'Pension Plan', description: '10% employer-matched contribution monthly.' },
      { id: 'b3', icon: '🌍', title: 'Flexible Work', description: 'Hybrid arrangements where roles permit.' },
      { id: 'b4', icon: '📚', title: 'Learning Budget', description: 'Annual training grant for professional development.' },
      { id: 'b5', icon: '🌴', title: 'Paid Leave', description: '24 days annual leave plus public holidays.' },
      { id: 'b6', icon: '💪', title: 'Wellness', description: 'Staff wellbeing programmes and mental health support.' },
    ],
  },
  process: [
    { id: 'p1', order: 1, title: 'Apply Online', description: 'Submit your application through our careers portal.', hidden: false },
    { id: 'p2', order: 2, title: 'Application Review', description: 'Our HR team carefully reviews every submission.', hidden: false },
    { id: 'p3', order: 3, title: 'Interview', description: 'Shortlisted candidates are invited for a structured interview.', hidden: false },
    { id: 'p4', order: 4, title: 'Assessment', description: 'Role-specific technical or written evaluation.', hidden: false },
    { id: 'p5', order: 5, title: 'Offer', description: 'Successful candidates receive a formal offer letter.', hidden: false },
    { id: 'p6', order: 6, title: 'Onboarding', description: 'Welcome to the team! Structured onboarding begins.', hidden: false },
  ],
  faqs: [
    { id: 'f1', question: 'How long does the hiring process take?', answer: 'Typically 2–4 weeks from application to offer, depending on the role.' },
    { id: 'f2', question: 'Can I apply for multiple positions?', answer: 'Yes, you may apply to any role you are qualified for.' },
    { id: 'f3', question: 'Will I hear back if I am not shortlisted?', answer: 'We aim to notify all applicants of their status within 4 weeks of the closing date.' },
  ],
  gallery: [],
  testimonials: [
    { id: 't1', name: 'Amina Bello', role: 'Field Coordinator', quote: 'Working here has been the most rewarding experience of my career. Every day has purpose.' },
    { id: 't2', name: 'James Oke', role: 'Finance Officer', quote: 'A truly professional environment that genuinely cares about staff wellbeing.' },
  ],
  contact: {
    email: 'recruitment@organization.org',
    phone: '',
    address: '',
    whatsapp: '',
    linkedIn: '',
    facebook: '',
    twitter: '',
    instagram: '',
  },
  seo: {
    metaTitle: 'Careers',
    metaDescription: 'Explore open positions and build your career with us.',
    ogImageUrl: '',
    keywords: 'careers, jobs, recruitment',
    careersUrlSlug: 'careers',
  },
});

const load = (tenantId: string): CareerPortalConfig => {
  try {
    const raw = localStorage.getItem(storageKey(tenantId));
    if (raw) return { ...buildDefault(tenantId), ...JSON.parse(raw) } as CareerPortalConfig;
  } catch {
    // ignore
  }
  return buildDefault(tenantId);
};

const persist = (config: CareerPortalConfig) => {
  try {
    localStorage.setItem(storageKey(config.tenantId), JSON.stringify(config));
  } catch {
    // ignore
  }
};

interface CareerPortalState {
  config: CareerPortalConfig;
  updateConfig: (partial: Partial<CareerPortalConfig>) => void;
  updateHero: (partial: Partial<CareerPortalConfig['hero']>) => void;
  updateAbout: (partial: Partial<CareerPortalConfig['about']>) => void;
  updateContact: (partial: Partial<CareerPortalConfig['contact']>) => void;
  updateSeo: (partial: Partial<CareerPortalConfig['seo']>) => void;
  addBenefit: () => void;
  updateBenefit: (id: string, partial: Partial<CareerPortalConfig['about']['benefits'][0]>) => void;
  removeBenefit: (id: string) => void;
  addFaq: () => void;
  updateFaq: (id: string, partial: Partial<CareerPortalConfig['faqs'][0]>) => void;
  removeFaq: (id: string) => void;
  addTestimonial: () => void;
  updateTestimonial: (id: string, partial: Partial<CareerPortalConfig['testimonials'][0]>) => void;
  removeTestimonial: (id: string) => void;
  updateProcess: (id: string, partial: Partial<CareerPortalConfig['process'][0]>) => void;
  addProcessStep: () => void;
  removeProcessStep: (id: string) => void;
  resetToDefault: (tenantId: string) => void;
}

export const useCareerPortalStore = create<CareerPortalState>()((set, get) => ({
  config: load('worklyst'),

  updateConfig: (partial) => {
    const next = { ...get().config, ...partial };
    persist(next);
    set({ config: next });
  },
  updateHero: (partial) => {
    get().updateConfig({ hero: { ...get().config.hero, ...partial } });
  },
  updateAbout: (partial) => {
    get().updateConfig({ about: { ...get().config.about, ...partial } });
  },
  updateContact: (partial) => {
    get().updateConfig({ contact: { ...get().config.contact, ...partial } });
  },
  updateSeo: (partial) => {
    get().updateConfig({ seo: { ...get().config.seo, ...partial } });
  },

  addBenefit: () => {
    const id = `b_${Date.now()}`;
    get().updateAbout({
      benefits: [...get().config.about.benefits, { id, icon: '✅', title: 'New Benefit', description: 'Describe this benefit.' }],
    });
  },
  updateBenefit: (id, partial) => {
    get().updateAbout({
      benefits: get().config.about.benefits.map((b) => (b.id === id ? { ...b, ...partial } : b)),
    });
  },
  removeBenefit: (id) => {
    get().updateAbout({ benefits: get().config.about.benefits.filter((b) => b.id !== id) });
  },

  addFaq: () => {
    const id = `f_${Date.now()}`;
    get().updateConfig({ faqs: [...get().config.faqs, { id, question: 'New Question?', answer: 'Add your answer here.' }] });
  },
  updateFaq: (id, partial) => {
    get().updateConfig({ faqs: get().config.faqs.map((f) => (f.id === id ? { ...f, ...partial } : f)) });
  },
  removeFaq: (id) => {
    get().updateConfig({ faqs: get().config.faqs.filter((f) => f.id !== id) });
  },

  addTestimonial: () => {
    const id = `t_${Date.now()}`;
    get().updateConfig({
      testimonials: [...get().config.testimonials, { id, name: 'Staff Member', role: 'Department', quote: 'Share their story here.' }],
    });
  },
  updateTestimonial: (id, partial) => {
    get().updateConfig({ testimonials: get().config.testimonials.map((t) => (t.id === id ? { ...t, ...partial } : t)) });
  },
  removeTestimonial: (id) => {
    get().updateConfig({ testimonials: get().config.testimonials.filter((t) => t.id !== id) });
  },

  updateProcess: (id, partial) => {
    get().updateConfig({ process: get().config.process.map((p) => (p.id === id ? { ...p, ...partial } : p)) });
  },
  addProcessStep: () => {
    const id = `p_${Date.now()}`;
    const nextOrder = get().config.process.length + 1;
    get().updateConfig({
      process: [...get().config.process, { id, order: nextOrder, title: 'New Stage', description: 'Describe this stage.', hidden: false }],
    });
  },
  removeProcessStep: (id) => {
    get().updateConfig({ process: get().config.process.filter((p) => p.id !== id) });
  },

  resetToDefault: (tenantId) => {
    const def = buildDefault(tenantId);
    persist(def);
    set({ config: def });
  },
}));
