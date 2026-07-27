import { useState, useEffect } from 'react';
import type { Vacancy, FullCandidate } from '@/types/recruitment';
import { mockVacancies, mockCandidates } from '@/data/recruitmentData';
import { useBrandingStore } from '@/stores/useBrandingStore';
import { useCareerPortalStore } from '@/stores/useCareerPortalStore';
import {
  Briefcase,
  MapPin,
  Building2,
  Search,
  CheckCircle2,
  Upload,
  ChevronRight,
  ArrowLeft,
  Calendar,
  Star,
  X,
  Menu,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Phone,
  Mail,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function PublicCareersPortal() {
  const { settings } = useBrandingStore();
  const { config: cmsConfig } = useCareerPortalStore();

  // Derive theme tokens from branding store
  const primary = settings.primaryColor;
  const secondary = settings.secondaryColor;
  const textOnPrimary = settings.textOnPrimary || '#FFFFFF';
  const orgName = settings.organizationName;
  const orgLogo = settings.organizationLogo;
  const orgAcronym = settings.organizationAcronym;
  const orgTagline = settings.tagline;
  const font = settings.font;

  const [vacancies] = useState<Vacancy[]>(mockVacancies);
  const [selectedVacancy, setSelectedVacancy] = useState<Vacancy | null>(null);
  const [isApplying, setIsApplying] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [statusLookupModal, setStatusLookupModal] = useState<boolean>(false);
  const [lookupEmail, setLookupEmail] = useState<string>('');
  const [lookupResult, setLookupResult] = useState<FullCandidate | null>(null);
  const [expandedFaqs, setExpandedFaqs] = useState<Set<string>>(new Set());

  // Multi-step application form
  const [formStep, setFormStep] = useState<number>(1);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('Male');
  const [dob, setDob] = useState('1996-04-12');
  const [nationality, setNationality] = useState('');
  const [currentEmployer, setCurrentEmployer] = useState('');
  const [currentPosition, setCurrentPosition] = useState('');
  const [yearsExp, setYearsExp] = useState(3);
  const [salaryExp, setSalaryExp] = useState(500000);
  const [noticePeriod, setNoticePeriod] = useState('1 Month');
  const [screeningAnswers, setScreeningAnswers] = useState<Record<string, string>>({});
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  // Apply brand font to the public page
  useEffect(() => {
    if (font) {
      document.documentElement.style.fontFamily = `${font}, system-ui, sans-serif`;
    }
    // Set page title dynamically
    document.title = `Careers — ${orgName}`;
  }, [font, orgName]);

  const openVacancies = vacancies.filter((v) => v.status === 'Open');
  const departments = ['All', ...Array.from(new Set(openVacancies.map((v) => v.department)))];

  const filteredVacancies = openVacancies.filter((v) => {
    const matchesSearch =
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.dutyStation.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = selectedDept === 'All' || v.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newCode = `APP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedCode(newCode);
  };

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = mockCandidates.find((c) => c.email.toLowerCase() === lookupEmail.toLowerCase());
    setLookupResult(found || mockCandidates[0]);
  };

  const toggleFaq = (id: string) => {
    setExpandedFaqs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // ── Hero background style ──
  const heroBg =
    cmsConfig.hero.backgroundType === 'gradient'
      ? { background: `linear-gradient(135deg, ${secondary} 0%, ${primary} 100%)` }
      : cmsConfig.hero.backgroundType === 'image'
      ? {
          backgroundImage: `linear-gradient(rgba(0,0,0,0.55),rgba(0,0,0,0.55)), url(${cmsConfig.hero.backgroundValue})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
      : { backgroundColor: cmsConfig.hero.backgroundValue };

  const inputCls =
    'w-full text-sm p-3 border border-slate-200 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900" style={{ fontFamily: `${font}, system-ui, sans-serif` }}>

      {/* ── NAVBAR ── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {orgLogo ? (
              <img src={orgLogo} alt={orgName} className="h-9 w-auto object-contain" />
            ) : (
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center font-extrabold text-sm shadow-md"
                style={{ backgroundColor: primary, color: textOnPrimary }}
              >
                {orgAcronym?.slice(0, 2) || orgName?.charAt(0)}
              </div>
            )}
            <div>
              <p className="font-bold text-slate-900 text-sm">{orgName}</p>
              <p className="text-[10px] text-slate-400 font-medium">Careers Portal</p>
            </div>
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-5 text-sm font-semibold text-slate-600">
            <a href="#open-jobs" className="hover:opacity-70 transition-opacity">Open Roles</a>
            <a href="#about" className="hover:opacity-70 transition-opacity">About Us</a>
            <a href="#process" className="hover:opacity-70 transition-opacity">Process</a>
            <a href="#faqs" className="hover:opacity-70 transition-opacity">FAQs</a>
            <button
              onClick={() => setStatusLookupModal(true)}
              className="px-4 py-2 text-xs font-bold rounded-xl border-2 transition-opacity hover:opacity-80"
              style={{ borderColor: primary, color: primary }}
            >
              Track My Application
            </button>
          </nav>

          {/* Mobile menu */}
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 rounded-lg text-slate-600">
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden mt-3 px-4 pb-3 space-y-2 border-t border-slate-100 pt-3">
            {['Open Roles', 'About Us', 'Process', 'FAQs'].map((label) => (
              <a
                key={label}
                href={`#${label.toLowerCase().replace(' ', '-')}`}
                className="block text-sm font-semibold text-slate-700 py-1"
                onClick={() => setMobileMenuOpen(false)}
              >
                {label}
              </a>
            ))}
            <button
              onClick={() => { setStatusLookupModal(true); setMobileMenuOpen(false); }}
              className="w-full text-left text-sm font-semibold py-1"
              style={{ color: primary }}
            >
              Track My Application
            </button>
          </div>
        )}
      </header>

      {/* ── HERO ── */}
      <section className="py-20 px-4 text-white text-center relative overflow-hidden" style={heroBg}>
        <div className="max-w-3xl mx-auto relative z-10">
          {orgLogo && (
            <img src={orgLogo} alt={orgName} className="h-14 w-auto mx-auto mb-6 object-contain" />
          )}
          <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
            {cmsConfig.hero.headline}
          </h1>
          <p className="mt-4 text-lg text-white/80 max-w-xl mx-auto">
            {cmsConfig.hero.subheadline || orgTagline}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={cmsConfig.hero.ctaLink || '#open-jobs'}
              className="px-7 py-3.5 text-sm font-bold rounded-2xl shadow-lg transition-opacity hover:opacity-90"
              style={{ backgroundColor: '#FFFFFF', color: primary }}
            >
              {cmsConfig.hero.ctaText}
            </a>
            <button
              onClick={() => setStatusLookupModal(true)}
              className="px-7 py-3.5 text-sm font-bold rounded-2xl border-2 border-white/60 text-white hover:bg-white/10 transition-colors"
            >
              Track My Application
            </button>
          </div>
          {/* Stats Bar */}
          <div className="mt-12 grid grid-cols-3 gap-6 max-w-lg mx-auto">
            {[
              { value: `${openVacancies.length}`, label: 'Open Positions' },
              { value: '2–4 Wks', label: 'Avg. Process Time' },
              { value: '100%', label: 'Application Feedback' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-extrabold">{stat.value}</p>
                <p className="text-xs text-white/70 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── OPEN JOBS ── */}
      <section id="open-jobs" className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-slate-900">Open Positions</h2>
            <p className="mt-2 text-slate-500">
              {openVacancies.length} role{openVacancies.length !== 1 ? 's' : ''} currently available at {orgName}
            </p>
          </div>

          {/* Search + Filter */}
          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by role or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-sm border border-slate-200 rounded-2xl bg-white text-slate-900 focus:outline-none shadow-sm"
                style={{ outlineColor: primary }}
              />
            </div>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="text-sm p-3 border border-slate-200 rounded-2xl bg-white text-slate-700 shadow-sm min-w-[180px]"
            >
              {departments.map((d) => (
                <option key={d} value={d}>{d === 'All' ? 'All Departments' : d}</option>
              ))}
            </select>
          </div>

          {/* Vacancy Cards */}
          {filteredVacancies.length === 0 ? (
            <div className="text-center py-20 text-slate-400">
              <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-semibold">No open positions match your search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredVacancies.map((v) => (
                <div
                  key={v.id}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all p-5 flex flex-col justify-between cursor-pointer"
                  onClick={() => setSelectedVacancy(v)}
                >
                  <div>
                    <div
                      className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold mb-3"
                      style={{ backgroundColor: `${primary}15`, color: primary }}
                    >
                      {v.department}
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">{v.title}</h3>
                    <div className="mt-3 space-y-1.5 text-xs text-slate-500">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" /> {v.dutyStation}
                      </div>
                      <div className="flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" /> {v.employmentType}
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" /> Closes: {v.dates.closingDate}
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 mt-3 line-clamp-2">{v.description.aboutRole}</p>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">
                      {v.metrics.applicationsCount} Applicants
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); setSelectedVacancy(v); setIsApplying(true); }}
                      className="px-4 py-1.5 text-xs font-bold rounded-xl text-white transition-opacity hover:opacity-90"
                      style={{ backgroundColor: primary, color: textOnPrimary }}
                    >
                      Apply Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── ABOUT SECTION ── */}
      {cmsConfig.about.enabled && (
        <section id="about" className="py-16 px-4" style={{ backgroundColor: `${secondary}08` }}>
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-extrabold text-slate-900">{cmsConfig.about.title}</h2>
              <p className="mt-3 text-slate-500 max-w-2xl mx-auto">{cmsConfig.about.richText}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              {[
                { label: 'Our Mission', text: cmsConfig.about.mission },
                { label: 'Our Vision', text: cmsConfig.about.vision },
              ].map(({ label, text }) => (
                <div key={label} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                  <h3 className="font-extrabold text-lg text-slate-900 mb-2" style={{ color: primary }}>{label}</h3>
                  <p className="text-sm text-slate-600">{text}</p>
                </div>
              ))}
            </div>

            {/* Core Values */}
            {cmsConfig.about.coreValues.length > 0 && (
              <div className="mb-10 flex flex-wrap gap-2 justify-center">
                {cmsConfig.about.coreValues.map((val) => (
                  <span
                    key={val}
                    className="px-4 py-1.5 rounded-full text-xs font-bold border"
                    style={{ backgroundColor: `${primary}12`, color: primary, borderColor: `${primary}25` }}
                  >
                    {val}
                  </span>
                ))}
              </div>
            )}

            {/* Benefits Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {cmsConfig.about.benefits.map((benefit) => (
                <div key={benefit.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="text-3xl mb-3">{benefit.icon}</div>
                  <h4 className="font-extrabold text-sm text-slate-900 mb-1">{benefit.title}</h4>
                  <p className="text-xs text-slate-500">{benefit.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── RECRUITMENT PROCESS ── */}
      <section id="process" className="py-16 px-4 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-extrabold text-slate-900 mb-3">How We Hire</h2>
          <p className="text-slate-500 mb-12">Our transparent recruitment process, start to finish.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {cmsConfig.process
              .filter((p) => !p.hidden)
              .sort((a, b) => a.order - b.order)
              .map((step, i) => (
                <div key={step.id} className="flex flex-col items-center gap-2 text-center">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-extrabold text-white shadow-md"
                    style={{ backgroundColor: primary }}
                  >
                    {i + 1}
                  </div>
                  <p className="text-xs font-bold text-slate-800">{step.title}</p>
                  <p className="text-[11px] text-slate-400">{step.description}</p>
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      {cmsConfig.testimonials.length > 0 && (
        <section className="py-16 px-4" style={{ backgroundColor: `${primary}08` }}>
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-extrabold text-slate-900 text-center mb-10">
              What Our People Say
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {cmsConfig.testimonials.map((t) => (
                <div key={t.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-600 italic mb-4">"{t.quote}"</p>
                  <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white"
                      style={{ backgroundColor: primary }}
                    >
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{t.name}</p>
                      <p className="text-xs text-slate-400">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FAQs ── */}
      {cmsConfig.faqs.length > 0 && (
        <section id="faqs" className="py-16 px-4 bg-white">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-extrabold text-slate-900 text-center mb-10">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {cmsConfig.faqs.map((faq) => (
                <div
                  key={faq.id}
                  className="rounded-2xl border border-slate-100 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(faq.id)}
                    className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50 transition-colors"
                  >
                    <span className="font-bold text-sm text-slate-900">{faq.question}</span>
                    {expandedFaqs.has(faq.id) ? (
                      <ChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    )}
                  </button>
                  {expandedFaqs.has(faq.id) && (
                    <div className="px-5 pb-5 text-sm text-slate-600 border-t border-slate-100 pt-4">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CONTACT ── */}
      {(cmsConfig.contact.email || cmsConfig.contact.phone) && (
        <section className="py-16 px-4" style={{ backgroundColor: `${secondary}08` }}>
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-extrabold text-slate-900 mb-3">Get in Touch</h2>
            <p className="text-slate-500 mb-8">Reach out to our recruitment team with any questions.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {cmsConfig.contact.email && (
                <a
                  href={`mailto:${cmsConfig.contact.email}`}
                  className="flex items-center gap-2 px-5 py-3 rounded-2xl border font-semibold text-sm transition-opacity hover:opacity-80"
                  style={{ borderColor: primary, color: primary }}
                >
                  <Mail className="w-4 h-4" /> {cmsConfig.contact.email}
                </a>
              )}
              {cmsConfig.contact.phone && (
                <a
                  href={`tel:${cmsConfig.contact.phone}`}
                  className="flex items-center gap-2 px-5 py-3 rounded-2xl border border-slate-200 font-semibold text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <Phone className="w-4 h-4" /> {cmsConfig.contact.phone}
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── FOOTER ── */}
      <footer
        className="py-10 px-4 text-white/80 text-center text-xs"
        style={{ background: `linear-gradient(135deg, ${secondary} 0%, ${primary} 100%)` }}
      >
        <p className="font-bold text-white text-sm">{orgName}</p>
        <p className="mt-1 opacity-70">{orgTagline}</p>
        {cmsConfig.contact.address && <p className="mt-1 opacity-60">{cmsConfig.contact.address}</p>}
        <div className="flex justify-center gap-4 mt-4">
          {cmsConfig.contact.linkedIn && (
            <a href={cmsConfig.contact.linkedIn} target="_blank" rel="noopener noreferrer" className="hover:opacity-100 opacity-70">LinkedIn</a>
          )}
          {cmsConfig.contact.facebook && (
            <a href={cmsConfig.contact.facebook} target="_blank" rel="noopener noreferrer" className="hover:opacity-100 opacity-70">Facebook</a>
          )}
          {cmsConfig.contact.twitter && (
            <a href={cmsConfig.contact.twitter} target="_blank" rel="noopener noreferrer" className="hover:opacity-100 opacity-70">Twitter</a>
          )}
        </div>
        <p className="mt-6 opacity-40">
          © {new Date().getFullYear()} {orgName}. Powered by WorkLyst.
        </p>
      </footer>

      {/* ══════════════════════════════════════════════════════
          ── VACANCY DETAIL PANEL (Slide-in from right)
          ══════════════════════════════════════════════════════ */}
      {selectedVacancy && !isApplying && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedVacancy(null)} />
          <div className="w-full max-w-lg bg-white shadow-2xl overflow-y-auto flex flex-col">
            {/* Header */}
            <div className="sticky top-0 z-10 px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white">
              <button onClick={() => setSelectedVacancy(null)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => { setSelectedVacancy(null); setIsApplying(false); }}
                className="p-2 hover:bg-slate-100 rounded-xl text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Vacancy Content */}
            <div className="p-6 flex-1 space-y-5">
              <div>
                <span
                  className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold mb-2"
                  style={{ backgroundColor: `${primary}15`, color: primary }}
                >
                  {selectedVacancy.department}
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900">{selectedVacancy.title}</h2>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs text-slate-600 bg-slate-50 p-4 rounded-2xl">
                <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" />{selectedVacancy.dutyStation}</div>
                <div className="flex items-center gap-2"><Building2 className="w-4 h-4 text-slate-400" />{selectedVacancy.employmentType}</div>
                <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-slate-400" />Closes: {selectedVacancy.dates.closingDate}</div>
                <div className="flex items-center gap-2 font-semibold" style={{ color: primary }}>
                  {selectedVacancy.salary.min.toLocaleString()} – {selectedVacancy.salary.max.toLocaleString()} {selectedVacancy.salary.currency}
                </div>
              </div>

              {[
                { label: 'About the Role', text: selectedVacancy.description.aboutRole },
                { label: 'Key Responsibilities', text: selectedVacancy.description.responsibilities },
                { label: 'Requirements', text: selectedVacancy.description.requirements },
              ].map(({ label, text }) => (
                <div key={label}>
                  <h3 className="font-extrabold text-slate-900 mb-2">{label}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{text}</p>
                </div>
              ))}
            </div>

            {/* Apply Button */}
            <div className="sticky bottom-0 bg-white border-t border-slate-100 p-5">
              <button
                onClick={() => setIsApplying(true)}
                className="w-full py-3.5 text-sm font-bold rounded-2xl text-white shadow-lg transition-opacity hover:opacity-90 flex items-center justify-center gap-2"
                style={{ backgroundColor: primary, color: textOnPrimary }}
              >
                Apply for this Position <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          ── MULTI-STEP APPLICATION FORM
          ══════════════════════════════════════════════════════ */}
      {isApplying && selectedVacancy && (
        <div className="fixed inset-0 z-50 bg-slate-50 overflow-y-auto">
          {/* Header */}
          <header className="sticky top-0 z-10 bg-white border-b border-slate-100 px-5 py-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              {orgLogo ? (
                <img src={orgLogo} alt="" className="h-8 w-auto object-contain" />
              ) : (
                <div className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs text-white" style={{ backgroundColor: primary }}>
                  {orgAcronym?.slice(0, 2)}
                </div>
              )}
              <div>
                <p className="text-xs font-bold text-slate-900">Applying for: <span style={{ color: primary }}>{selectedVacancy.title}</span></p>
                <p className="text-[10px] text-slate-400">{orgName}</p>
              </div>
            </div>
            <button onClick={() => { setIsApplying(false); setFormStep(1); setSubmittedCode(null); }} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400">
              <X className="w-5 h-5" />
            </button>
          </header>

          {/* Progress Bar */}
          <div className="h-1.5 bg-slate-200">
            <div
              className="h-full transition-all duration-500 rounded-full"
              style={{ width: `${(formStep / (submittedCode ? 4 : 3)) * 100}%`, backgroundColor: primary }}
            />
          </div>

          <div className="max-w-2xl mx-auto px-5 py-10">
            {!submittedCode ? (
              <form onSubmit={formStep < 3 ? (e) => { e.preventDefault(); setFormStep(formStep + 1); } : handleApplySubmit}>
                {/* Step indicators */}
                <div className="flex items-center gap-2 mb-8">
                  {['Personal Info', 'Experience', 'Screening'].map((label, i) => (
                    <div key={label} className="flex items-center gap-2">
                      <div
                        className={cn('w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold', {
                          'text-white': formStep > i || formStep === i + 1,
                        })}
                        style={
                          formStep >= i + 1
                            ? { backgroundColor: primary, color: textOnPrimary }
                            : { backgroundColor: '#E5E7EB', color: '#6B7280' }
                        }
                      >
                        {formStep > i + 1 ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                      </div>
                      <span className={cn('text-xs font-semibold hidden sm:block', formStep >= i + 1 ? 'text-slate-900' : 'text-slate-400')}>
                        {label}
                      </span>
                      {i < 2 && <div className="w-8 h-px bg-slate-200 hidden sm:block" />}
                    </div>
                  ))}
                </div>

                {/* Step 1: Personal */}
                {formStep === 1 && (
                  <div className="space-y-5">
                    <h2 className="text-xl font-extrabold text-slate-900">Personal Information</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">First Name *</label>
                        <input required className={inputCls} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">Last Name *</label>
                        <input required className={inputCls} value={lastName} onChange={(e) => setLastName(e.target.value)} />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">Email Address *</label>
                      <input required type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">Phone Number *</label>
                        <input required type="tel" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">Gender *</label>
                        <select required className={inputCls} value={gender} onChange={(e) => setGender(e.target.value)}>
                          <option>Male</option><option>Female</option><option>Prefer not to say</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">Date of Birth *</label>
                        <input required type="date" className={inputCls} value={dob} onChange={(e) => setDob(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">Nationality</label>
                        <input className={inputCls} value={nationality} onChange={(e) => setNationality(e.target.value)} placeholder="e.g. Nigerian" />
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 2: Experience */}
                {formStep === 2 && (
                  <div className="space-y-5">
                    <h2 className="text-xl font-extrabold text-slate-900">Work Experience</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">Current / Last Employer</label>
                        <input className={inputCls} value={currentEmployer} onChange={(e) => setCurrentEmployer(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">Current Position</label>
                        <input className={inputCls} value={currentPosition} onChange={(e) => setCurrentPosition(e.target.value)} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">Years of Experience</label>
                        <input type="number" min={0} className={inputCls} value={yearsExp} onChange={(e) => setYearsExp(Number(e.target.value))} />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1.5">Notice Period</label>
                        <select className={inputCls} value={noticePeriod} onChange={(e) => setNoticePeriod(e.target.value)}>
                          {['Immediate', '2 Weeks', '1 Month', '2 Months', '3 Months'].map((p) => <option key={p}>{p}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">Salary Expectation (monthly)</label>
                      <input type="number" className={inputCls} value={salaryExp} onChange={(e) => setSalaryExp(Number(e.target.value))} />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">Upload CV / Resume *</label>
                      <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-slate-300 transition-colors cursor-pointer">
                        <Upload className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="text-xs text-slate-500 font-semibold">Click to upload PDF or DOCX</p>
                        <p className="text-[11px] text-slate-400">Max 5MB</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Screening */}
                {formStep === 3 && (
                  <div className="space-y-5">
                    <h2 className="text-xl font-extrabold text-slate-900">Screening Questions</h2>
                    {(selectedVacancy.config.screeningQuestions ?? []).length > 0 ? (
                      selectedVacancy.config.screeningQuestions?.map((q: any, idx: number) => (
                        <div key={q.id}>
                          <label className="text-xs font-bold text-slate-700 block mb-1.5">
                            {idx + 1}. {q.questionText} {q.required && <span className="text-red-500">*</span>}
                          </label>
                          {q.type === 'yes_no' || q.options ? (
                            <select
                              required={q.required}
                              className={inputCls}
                              value={screeningAnswers[q.id] || ''}
                              onChange={(e) => setScreeningAnswers({ ...screeningAnswers, [q.id]: e.target.value })}
                            >
                              <option value="">— Select —</option>
                              {(q.options ?? []).map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                          ) : (
                            <textarea
                              rows={3}
                              required={q.required}
                              className={inputCls}
                              value={screeningAnswers[q.id] || ''}
                              onChange={(e) => setScreeningAnswers({ ...screeningAnswers, [q.id]: e.target.value })}
                              placeholder="Your answer..."
                            />
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-slate-400">
                        <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-30" />
                        <p className="text-sm">No screening questions for this role.</p>
                      </div>
                    )}

                    <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input type="checkbox" required className="mt-0.5" />
                        <span className="text-xs text-slate-600">
                          I confirm that all information provided is accurate. I consent to {orgName} processing my data for recruitment purposes.
                        </span>
                      </label>
                    </div>
                  </div>
                )}

                {/* Nav buttons */}
                <div className="flex items-center justify-between mt-8 pt-4 border-t border-slate-100">
                  {formStep > 1 ? (
                    <button type="button" onClick={() => setFormStep(formStep - 1)} className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
                      <ArrowLeft className="w-4 h-4" /> Back
                    </button>
                  ) : <div />}
                  <button
                    type="submit"
                    className="px-7 py-3 text-sm font-bold rounded-2xl text-white shadow-md transition-opacity hover:opacity-90 flex items-center gap-2"
                    style={{ backgroundColor: primary, color: textOnPrimary }}
                  >
                    {formStep < 3 ? <>Next Step <ChevronRight className="w-4 h-4" /></> : <>Submit Application <CheckCircle2 className="w-4 h-4" /></>}
                  </button>
                </div>
              </form>
            ) : (
              /* ── SUCCESS STATE ── */
              <div className="text-center space-y-6 py-12">
                <div
                  className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto shadow-lg text-white"
                  style={{ backgroundColor: primary }}
                >
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900">Application Submitted!</h2>
                  <p className="text-slate-500 mt-2">Thank you, {firstName}! Your application for <strong>{selectedVacancy.title}</strong> has been received.</p>
                </div>
                <div
                  className="inline-block px-8 py-4 rounded-2xl border-2 text-center"
                  style={{ borderColor: primary, backgroundColor: `${primary}08` }}
                >
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Your Application Code</p>
                  <p className="text-2xl font-extrabold font-mono mt-1" style={{ color: primary }}>{submittedCode}</p>
                  <p className="text-xs text-slate-400 mt-1">Save this code to track your application status</p>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    onClick={() => { setIsApplying(false); setFormStep(1); setSubmittedCode(null); }}
                    className="px-6 py-2.5 text-sm font-bold rounded-2xl text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: primary, color: textOnPrimary }}
                  >
                    Back to Careers
                  </button>
                  <button
                    onClick={() => setStatusLookupModal(true)}
                    className="px-6 py-2.5 text-sm font-semibold rounded-2xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Track Application
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          ── APPLICATION STATUS LOOKUP MODAL
          ══════════════════════════════════════════════════════ */}
      {statusLookupModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-5 flex items-center justify-between" style={{ backgroundColor: primary }}>
              <div>
                <p className="text-xs font-semibold text-white/70 uppercase tracking-wide">Application Tracker</p>
                <h3 className="text-lg font-bold text-white">Track Your Status</h3>
              </div>
              <button onClick={() => { setStatusLookupModal(false); setLookupResult(null); }} className="p-2 hover:bg-white/10 rounded-full text-white/80">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {!lookupResult ? (
                <form onSubmit={handleLookupSubmit} className="space-y-4">
                  <p className="text-xs text-slate-500">Enter the email address you applied with to check your application status.</p>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">Email Address</label>
                    <input
                      type="email"
                      required
                      className={inputCls}
                      value={lookupEmail}
                      onChange={(e) => setLookupEmail(e.target.value)}
                      placeholder="you@email.com"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 text-sm font-bold rounded-2xl text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: primary, color: textOnPrimary }}
                  >
                    Find My Application
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <div
                    className="p-4 rounded-2xl border"
                    style={{ backgroundColor: `${primary}10`, borderColor: `${primary}25` }}
                  >
                    <p className="text-xs font-semibold text-slate-500">Applicant</p>
                    <p className="font-bold text-slate-900">{lookupResult.firstName} {lookupResult.lastName}</p>
                    <p className="text-xs text-slate-500 mt-1">{lookupResult.vacancyTitle}</p>
                  </div>
                  <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                      style={{ backgroundColor: primary }}
                    >
                      {lookupResult.stage.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-semibold">Current Stage</p>
                      <p className="font-extrabold text-slate-900">{lookupResult.stage}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => { setStatusLookupModal(false); setLookupResult(null); setLookupEmail(''); }}
                    className="w-full py-2.5 text-sm font-semibold border border-slate-200 rounded-2xl text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
