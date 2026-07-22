import { useRecruitmentTheme } from '@/hooks/useRecruitmentTheme';
import { useCareerPortalStore } from '@/stores/useCareerPortalStore';
import { useBrandingStore } from '@/stores/useBrandingStore';
import {
  Globe,
  Zap,
  Star,
  Users,
  MessageSquare,
  Phone,
  Search,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Eye,
  RotateCcw,
  Save,
  Info,
  Image,
  ArrowRight,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

type CmsSection =
  | 'hero'
  | 'about'
  | 'process'
  | 'benefits'
  | 'testimonials'
  | 'faq'
  | 'contact'
  | 'seo';

function SectionWrapper({
  id,
  title,
  icon: Icon,
  badge,
  expanded,
  onToggle,
  children,
}: {
  id: CmsSection;
  title: string;
  icon: React.ElementType;
  badge?: string;
  expanded: boolean;
  onToggle: (id: CmsSection) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => onToggle(id)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50/60 dark:hover:bg-gray-700/40 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Icon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          <span className="font-bold text-gray-900 dark:text-white">{title}</span>
          {badge && (
            <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-[10px] font-bold rounded-full">
              {badge}
            </span>
          )}
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>
      {expanded && <div className="p-5 pt-0 border-t border-gray-100 dark:border-gray-700 space-y-4">{children}</div>}
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-gray-700 dark:text-gray-200 flex items-center gap-1.5">
        {label}
        {hint && (
          <span className="font-normal text-gray-400" title={hint}>
            <Info className="w-3 h-3" />
          </span>
        )}
      </label>
      {children}
    </div>
  );
}

const inputClass =
  'w-full text-xs p-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]';

export function CareerPortalCmsTab() {
  const theme = useRecruitmentTheme();
  const { settings } = useBrandingStore();
  const {
    config,
    updateHero,
    updateAbout,
    updateContact,
    updateSeo,
    addBenefit,
    updateBenefit,
    removeBenefit,
    addFaq,
    updateFaq,
    removeFaq,
    addTestimonial,
    updateTestimonial,
    removeTestimonial,
    updateProcess,
    addProcessStep,
    removeProcessStep,
    resetToDefault,
  } = useCareerPortalStore();

  const [expanded, setExpanded] = useState<Set<CmsSection>>(new Set(['hero']));

  const toggle = (id: CmsSection) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSave = () => {
    toast.success('Career Portal configuration saved. Changes are live on the public site.', { duration: 3500 });
  };

  const handleReset = () => {
    resetToDefault('worklyst');
    toast.success('Portal reset to defaults.', { duration: 2000 });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Career Portal CMS</p>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">Public Careers Site Configuration</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Customize every section of <span className="font-semibold">{settings.organizationName}</span>'s public careers site without writing code.
            Colors, fonts, and logo are automatically inherited from{' '}
            <span className="font-semibold">Branding Settings</span>.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <a
            href="/careers"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 transition-colors"
          >
            <Eye className="w-4 h-4" /> Preview Site
          </a>
          <button
            onClick={handleReset}
            className="px-3 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 transition-colors"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 text-white transition-opacity hover:opacity-90"
            style={theme.styles.primaryBtn}
          >
            <Save className="w-4 h-4" /> Save All Changes
          </button>
        </div>
      </div>

      {/* Branding Inheritance Notice */}
      <div
        className="flex items-start gap-3 p-4 rounded-xl border text-xs"
        style={{ backgroundColor: theme.primaryAlpha12, borderColor: theme.primaryAlpha20 }}
      >
        <Zap className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: theme.primary }} />
        <div>
          <p className="font-bold" style={{ color: theme.primary }}>
            Live Brand Inheritance Active
          </p>
          <p className="text-gray-600 dark:text-gray-300 mt-0.5">
            Primary color{' '}
            <span className="inline-block w-3 h-3 rounded-full border" style={{ backgroundColor: theme.primary }} />{' '}
            <code>{theme.primary}</code> · Font: <strong>{theme.font}</strong> · Logo and org name
            from Branding Settings. No overrides needed here.
          </p>
        </div>
      </div>

      {/* ═══ HERO SECTION ═══ */}
      <SectionWrapper id="hero" title="Hero Section" icon={Image} expanded={expanded.has('hero')} onToggle={toggle}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Headline" hint="Main headline applicants see first">
            <input
              className={inputClass}
              value={config.hero.headline}
              onChange={(e) => updateHero({ headline: e.target.value })}
              placeholder="Join Our Mission"
            />
          </Field>
          <Field label="Sub-headline">
            <input
              className={inputClass}
              value={config.hero.subheadline}
              onChange={(e) => updateHero({ subheadline: e.target.value })}
            />
          </Field>
          <Field label="CTA Button Text">
            <input
              className={inputClass}
              value={config.hero.ctaText}
              onChange={(e) => updateHero({ ctaText: e.target.value })}
            />
          </Field>
          <Field label="CTA Button Link">
            <input
              className={inputClass}
              value={config.hero.ctaLink}
              onChange={(e) => updateHero({ ctaLink: e.target.value })}
              placeholder="#open-jobs or https://..."
            />
          </Field>
          <Field label="Background Type">
            <select
              className={inputClass}
              value={config.hero.backgroundType}
              onChange={(e) => updateHero({ backgroundType: e.target.value as 'solid' | 'gradient' | 'image' })}
            >
              <option value="gradient">Gradient (uses brand colors)</option>
              <option value="solid">Solid Color</option>
              <option value="image">Background Image URL</option>
            </select>
          </Field>
          {config.hero.backgroundType !== 'gradient' && (
            <Field label={config.hero.backgroundType === 'image' ? 'Image URL' : 'Background Color'}>
              <input
                className={inputClass}
                value={config.hero.backgroundValue}
                onChange={(e) => updateHero({ backgroundValue: e.target.value })}
                placeholder={config.hero.backgroundType === 'image' ? 'https://...' : '#1e293b'}
              />
            </Field>
          )}
        </div>

        {/* Live Hero Preview */}
        <div className="mt-4 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700">
          <div
            className="px-6 py-10 text-white text-center"
            style={
              config.hero.backgroundType === 'gradient'
                ? theme.styles.heroGradient
                : config.hero.backgroundType === 'image'
                ? { backgroundImage: `url(${config.hero.backgroundValue})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                : { backgroundColor: config.hero.backgroundValue }
            }
          >
            {settings.organizationLogo && (
              <img src={settings.organizationLogo} alt="" className="h-10 w-auto mx-auto mb-4 object-contain" />
            )}
            <h1 className="text-xl font-extrabold">{config.hero.headline || 'Headline'}</h1>
            <p className="text-sm text-white/80 mt-2 max-w-md mx-auto">{config.hero.subheadline}</p>
            <button
              className="mt-5 px-5 py-2.5 text-sm font-bold rounded-xl text-white"
              style={theme.styles.primaryBtn}
            >
              {config.hero.ctaText}
            </button>
          </div>
        </div>
      </SectionWrapper>

      {/* ═══ ABOUT SECTION ═══ */}
      <SectionWrapper id="about" title="About the Organization" icon={Info} expanded={expanded.has('about')} onToggle={toggle}>
        <div className="flex items-center gap-2 mb-2">
          <input
            type="checkbox"
            id="about-enabled"
            checked={config.about.enabled}
            onChange={(e) => updateAbout({ enabled: e.target.checked })}
            className="rounded"
          />
          <label htmlFor="about-enabled" className="text-xs font-semibold text-gray-700 dark:text-gray-200">
            Show About Section on public site
          </label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Section Title">
            <input
              className={inputClass}
              value={config.about.title}
              onChange={(e) => updateAbout({ title: e.target.value })}
            />
          </Field>
          <Field label="Mission Statement">
            <input
              className={inputClass}
              value={config.about.mission}
              onChange={(e) => updateAbout({ mission: e.target.value })}
            />
          </Field>
          <Field label="Vision Statement">
            <input
              className={inputClass}
              value={config.about.vision}
              onChange={(e) => updateAbout({ vision: e.target.value })}
            />
          </Field>
          <Field label="Core Values (comma-separated)">
            <input
              className={inputClass}
              value={config.about.coreValues.join(', ')}
              onChange={(e) =>
                updateAbout({ coreValues: e.target.value.split(',').map((v) => v.trim()).filter(Boolean) })
              }
            />
          </Field>
        </div>
        <Field label="About Text / Description">
          <textarea
            rows={3}
            className={inputClass}
            value={config.about.richText}
            onChange={(e) => updateAbout({ richText: e.target.value })}
          />
        </Field>
      </SectionWrapper>

      {/* ═══ BENEFITS ═══ */}
      <SectionWrapper
        id="benefits"
        title="Employee Benefits"
        icon={Star}
        badge={`${config.about.benefits.length} items`}
        expanded={expanded.has('benefits')}
        onToggle={toggle}
      >
        <div className="space-y-3">
          {config.about.benefits.map((b) => (
            <div key={b.id} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700">
              <input
                className="w-10 text-center text-lg p-1 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900"
                value={b.icon}
                onChange={(e) => updateBenefit(b.id, { icon: e.target.value })}
                title="Emoji icon"
              />
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2">
                <input
                  className={inputClass}
                  value={b.title}
                  onChange={(e) => updateBenefit(b.id, { title: e.target.value })}
                  placeholder="Benefit title"
                />
                <input
                  className={inputClass}
                  value={b.description}
                  onChange={(e) => updateBenefit(b.id, { description: e.target.value })}
                  placeholder="Short description"
                />
              </div>
              <button
                type="button"
                onClick={() => removeBenefit(b.id)}
                className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addBenefit}
          className="mt-2 px-3 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-opacity hover:opacity-80"
          style={theme.styles.badge}
        >
          <Plus className="w-4 h-4" /> Add Benefit
        </button>
      </SectionWrapper>

      {/* ═══ RECRUITMENT PROCESS ═══ */}
      <SectionWrapper
        id="process"
        title="Recruitment Process Steps"
        icon={ArrowRight}
        badge={`${config.process.length} stages`}
        expanded={expanded.has('process')}
        onToggle={toggle}
      >
        <div className="space-y-3">
          {config.process
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((step, idx) => (
              <div key={step.id} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold text-white flex-shrink-0 mt-1"
                  style={{ backgroundColor: theme.primary }}
                >
                  {idx + 1}
                </div>
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2">
                  <input
                    className={inputClass}
                    value={step.title}
                    onChange={(e) => updateProcess(step.id, { title: e.target.value })}
                    placeholder="Stage name"
                  />
                  <input
                    className={inputClass}
                    value={step.description}
                    onChange={(e) => updateProcess(step.id, { description: e.target.value })}
                    placeholder="Short description"
                  />
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <label className="flex items-center gap-1 text-[10px] font-semibold text-gray-500 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={step.hidden}
                      onChange={(e) => updateProcess(step.id, { hidden: e.target.checked })}
                    />
                    Hide
                  </label>
                  {config.process.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeProcessStep(step.id)}
                      className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
        </div>
        <button
          type="button"
          onClick={addProcessStep}
          className="mt-2 px-3 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-opacity hover:opacity-80"
          style={theme.styles.badge}
        >
          <Plus className="w-4 h-4" /> Add Process Step
        </button>
      </SectionWrapper>

      {/* ═══ TESTIMONIALS ═══ */}
      <SectionWrapper
        id="testimonials"
        title="Staff Testimonials"
        icon={Users}
        badge={`${config.testimonials.length} quotes`}
        expanded={expanded.has('testimonials')}
        onToggle={toggle}
      >
        <div className="space-y-3">
          {config.testimonials.map((t) => (
            <div key={t.id} className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700 space-y-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <input
                  className={inputClass}
                  value={t.name}
                  onChange={(e) => updateTestimonial(t.id, { name: e.target.value })}
                  placeholder="Staff name"
                />
                <input
                  className={inputClass}
                  value={t.role}
                  onChange={(e) => updateTestimonial(t.id, { role: e.target.value })}
                  placeholder="Role / Department"
                />
              </div>
              <div className="flex items-start gap-2">
                <textarea
                  rows={2}
                  className={`${inputClass} flex-1`}
                  value={t.quote}
                  onChange={(e) => updateTestimonial(t.id, { quote: e.target.value })}
                  placeholder="Their testimonial quote..."
                />
                <button
                  type="button"
                  onClick={() => removeTestimonial(t.id)}
                  className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addTestimonial}
          className="mt-2 px-3 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-opacity hover:opacity-80"
          style={theme.styles.badge}
        >
          <Plus className="w-4 h-4" /> Add Testimonial
        </button>
      </SectionWrapper>

      {/* ═══ FAQs ═══ */}
      <SectionWrapper
        id="faq"
        title="FAQs"
        icon={MessageSquare}
        badge={`${config.faqs.length} questions`}
        expanded={expanded.has('faq')}
        onToggle={toggle}
      >
        <div className="space-y-3">
          {config.faqs.map((faq) => (
            <div key={faq.id} className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700 space-y-2">
              <div className="flex items-start gap-2">
                <input
                  className={`${inputClass} flex-1`}
                  value={faq.question}
                  onChange={(e) => updateFaq(faq.id, { question: e.target.value })}
                  placeholder="Question?"
                />
                <button
                  type="button"
                  onClick={() => removeFaq(faq.id)}
                  className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={2}
                className={inputClass}
                value={faq.answer}
                onChange={(e) => updateFaq(faq.id, { answer: e.target.value })}
                placeholder="Answer..."
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addFaq}
          className="mt-2 px-3 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-opacity hover:opacity-80"
          style={theme.styles.badge}
        >
          <Plus className="w-4 h-4" /> Add FAQ
        </button>
      </SectionWrapper>

      {/* ═══ CONTACT & SOCIAL ═══ */}
      <SectionWrapper id="contact" title="Contact &amp; Social Links" icon={Phone} expanded={expanded.has('contact')} onToggle={toggle}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(
            [
              { key: 'email',     label: 'Recruitment Email' },
              { key: 'phone',     label: 'Phone Number' },
              { key: 'whatsapp',  label: 'WhatsApp' },
              { key: 'address',   label: 'Office Address' },
              { key: 'linkedIn',  label: 'LinkedIn URL' },
              { key: 'facebook',  label: 'Facebook URL' },
              { key: 'twitter',   label: 'Twitter / X URL' },
              { key: 'instagram', label: 'Instagram URL' },
            ] as { key: keyof typeof config.contact; label: string }[]
          ).map(({ key, label }) => (
            <Field key={key} label={label}>
              <input
                className={inputClass}
                value={config.contact[key]}
                onChange={(e) => updateContact({ [key]: e.target.value })}
                placeholder={label}
              />
            </Field>
          ))}
        </div>
      </SectionWrapper>

      {/* ═══ SEO ═══ */}
      <SectionWrapper id="seo" title="SEO &amp; Meta" icon={Search} expanded={expanded.has('seo')} onToggle={toggle}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Page Title" hint="Appears in browser tab and search results">
            <input
              className={inputClass}
              value={config.seo.metaTitle}
              onChange={(e) => updateSeo({ metaTitle: e.target.value })}
              placeholder={`Careers — ${settings.organizationName}`}
            />
          </Field>
          <Field label="URL Slug" hint="careers.yourorg.org/[slug]">
            <input
              className={inputClass}
              value={config.seo.careersUrlSlug}
              onChange={(e) => updateSeo({ careersUrlSlug: e.target.value })}
              placeholder="careers"
            />
          </Field>
          <Field label="Meta Description (max 160 chars)">
            <textarea
              rows={2}
              className={inputClass}
              maxLength={160}
              value={config.seo.metaDescription}
              onChange={(e) => updateSeo({ metaDescription: e.target.value })}
            />
          </Field>
          <Field label="Keywords (comma-separated)">
            <input
              className={inputClass}
              value={config.seo.keywords}
              onChange={(e) => updateSeo({ keywords: e.target.value })}
              placeholder="NGO jobs, careers, health"
            />
          </Field>
          <Field label="OG Image URL" hint="Preview image for social sharing">
            <input
              className={inputClass}
              value={config.seo.ogImageUrl}
              onChange={(e) => updateSeo({ ogImageUrl: e.target.value })}
              placeholder="https://..."
            />
          </Field>
        </div>

        {/* SEO Preview */}
        <div className="mt-4 p-4 rounded-xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-900 space-y-1 text-xs">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">Google Search Preview</p>
          <p className="text-blue-600 font-semibold text-sm">
            {config.seo.metaTitle || `Careers — ${settings.organizationName}`}
          </p>
          <p className="text-green-700 text-[11px]">
            https://careers.{settings.organizationAcronym?.toLowerCase() || 'org'}.org/
            {config.seo.careersUrlSlug || 'careers'}
          </p>
          <p className="text-gray-600">{config.seo.metaDescription || 'Meta description will appear here...'}</p>
        </div>
      </SectionWrapper>

      {/* Save Bar */}
      <div className="sticky bottom-0 left-0 right-0 z-10 py-3">
        <div className="flex items-center justify-between bg-white/90 dark:bg-gray-900/90 backdrop-blur-md px-5 py-3 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-lg">
          <p className="text-xs text-gray-500">
            <Globe className="w-3.5 h-3.5 inline mr-1" />
            Changes apply to the public careers portal at{' '}
            <code className="font-mono text-[11px]">
              careers.{settings.organizationAcronym?.toLowerCase() || 'org'}.org
            </code>
          </p>
          <button
            onClick={handleSave}
            className="px-5 py-2.5 text-xs font-bold rounded-xl flex items-center gap-2 text-white transition-opacity hover:opacity-90 shadow-md"
            style={theme.styles.primaryBtn}
          >
            <Save className="w-4 h-4" /> Save All Changes
          </button>
        </div>
      </div>
    </div>
  );
}
