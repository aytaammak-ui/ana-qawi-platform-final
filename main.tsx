import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { NavLink, Route, BrowserRouter as Router, Routes, useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  CircleHelp,
  Copy,
  Heart,
  Home,
  Menu,
  Printer,
  Search,
  Shield,
  Trash2,
  X,
} from "lucide-react";
import { activities, activityFilters } from "./content/activities";
import { crisisTypes, fearSigns, resilienceNotes } from "./content/crisis-types";
import { empowermentAxes } from "./content/empowerment-axes";
import { impactIndicators, impactStages } from "./content/impact-indicators";
import { supportScenarios, type SupportScenario } from "./content/scenarios";
import { guideMeta } from "./content/settings";
import { disasterActions, first72Needs, psychologicalFirstAid, sayInstead } from "./content/support-now";
import { supportPhrases } from "./content/support-phrases";
import { commonMistakes, warningSigns, warningSteps } from "./content/warning-signs";
import "./styles.css";

type JournalEntry = {
  id: string;
  activity: string;
  date: string;
  before: string;
  during: string;
  feeling: string;
  later: string;
  next: string;
};

type ImpactPeriod = "before" | "week2" | "week4";
type ImpactData = {
  alias: string;
  scores: Record<ImpactPeriod, number[]>;
};

const navItems = [
  { path: "/", label: "الرئيسية" },
  { path: "/#scenarios", label: "المواقف" },
  { path: "/#quick-assessment", label: "الاختبار السريع" },
  { path: "/warning-signs", label: "المؤشرات" },
];

const searchIndex = [
  ...supportScenarios.map((item) => ({ title: item.title, body: item.shortDescription, path: `/scenarios/${item.id}`, type: "موقف" })),
  ...activities.map((item) => ({ title: item.title, body: item.why, path: "/activities", type: "نشاط" })),
  ...supportPhrases.map((item) => ({ title: item.text, body: item.category, path: "/phrases", type: "عبارة" })),
  ...warningSigns.map((item) => ({ title: item, body: "مؤشر تحذيري", path: "/warning-signs", type: "مؤشر" })),
  ...navItems.map((item) => ({ title: item.label, body: "قسم في المنصة", path: item.path, type: "قسم" })),
];

function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? (JSON.parse(stored) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const update = (next: T) => {
    setValue(next);
    localStorage.setItem(key, JSON.stringify(next));
  };

  return [value, update] as const;
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <Router>
      <AppHeader onMenu={() => setMenuOpen(true)} />
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/scenarios/:scenarioId" element={<ScenarioJourneyPage />} />
          <Route path="/understand" element={<UnderstandPage />} />
          <Route path="/support-now" element={<SupportNowPage />} />
          <Route path="/resilience" element={<ResiliencePage />} />
          <Route path="/activities" element={<ActivitiesPage />} />
          <Route path="/warning-signs" element={<WarningSignsPage />} />
          <Route path="/impact" element={<ImpactPage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/phrases" element={<PhrasesPage />} />
          <Route path="/about" element={<AboutPage />} />
        </Routes>
      </main>
      <MobileBottomNav />
      <Footer />
    </Router>
  );
}

function AppHeader({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="app-header">
      <div className="container header-inner">
        <NavLink to="/" className="brand" aria-label="العودة إلى الصفحة الرئيسية">
          <img src="/visuals/tamkeen-logo.png" alt="جمعية تمكين الأيتام بمكة" />
          <span>{guideMeta.title}</span>
        </NavLink>
        <nav className="desktop-nav" aria-label="التنقل الرئيسي">
          {navItems.map((item) => (
            <NavLink key={item.path} to={item.path}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <NavLink className="urgent-link" to="/scenarios/fear-tension">
            ابدئي رحلة الدعم
          </NavLink>
          <button className="icon-button mobile-only" type="button" onClick={onMenu} aria-label="فتح القائمة">
            <Menu size={22} />
          </button>
        </div>
      </div>
    </header>
  );
}

function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="drawer-backdrop" role="presentation" onClick={onClose}>
      <aside className="drawer" aria-label="قائمة الجوال" onClick={(event) => event.stopPropagation()}>
        <button className="icon-button" type="button" onClick={onClose} aria-label="إغلاق القائمة">
          <X />
        </button>
        {navItems.map((item) => (
          <NavLink key={item.path} to={item.path} onClick={onClose}>
            {item.label}
          </NavLink>
        ))}
      </aside>
    </div>
  );
}

function MobileBottomNav() {
  return (
    <nav className="bottom-nav" aria-label="تنقل الجوال السفلي">
      <NavLink to="/"><Home size={18} />الرئيسية</NavLink>
      <NavLink to="/#scenarios"><Shield size={18} />المواقف</NavLink>
      <NavLink to="/#quick-assessment"><CircleHelp size={18} />اختبار سريع</NavLink>
      <NavLink to="/warning-signs"><AlertTriangle size={18} />المساعدة</NavLink>
    </nav>
  );
}

function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const results = useMemo(() => {
    const value = query.trim();
    if (!value) return searchIndex.slice(0, 6);
    return searchIndex.filter((item) => `${item.title} ${item.body}`.includes(value)).slice(0, 10);
  }, [query]);

  if (!open) return null;
  return (
    <div className="search-layer" role="dialog" aria-modal="true" aria-label="بحث في المنصة">
      <div className="search-panel">
        <div className="search-row">
          <Search />
          <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث في العبارات والأنشطة والمؤشرات" />
          <button className="icon-button" type="button" onClick={onClose} aria-label="إغلاق البحث"><X /></button>
        </div>
        <div className="search-results">
          {results.map((item, index) => (
            <button
              key={`${item.path}-${index}`}
              type="button"
              onClick={() => {
                navigate(item.path);
                onClose();
              }}
            >
              <span>{item.type}</span>
              <strong>{item.title}</strong>
              <small>{item.body}</small>
            </button>
          ))}
          {results.length === 0 && <EmptyState title="لا توجد نتائج" text="جرّب كلمة أبسط أو افتح القسم الأقرب لاحتياجك." />}
        </div>
      </div>
    </div>
  );
}

function HomePage() {
  const featuredScenarios = supportScenarios.slice(0, 4);
  const featuredActivities = activities.filter((activity) => ["breathing-478", "safety-circle", "shared-feelings"].includes(activity.id));
  return (
    <>
      <HeroSection />
      <SupportJourney />
      <section className="section container scenario-entry" id="quick-assessment">
        <QuickAssessment />
      </section>
      <section className="section container" id="scenarios">
        <SectionIntro eyebrow="اختاري الموقف الأقرب" title="ابدئي من السيناريو، لا من الأداة" text="كل موقف يفتح لك مسارًا واحدًا يجمع الفهم والعبارات والخطوات والنشاط والمتابعة." />
        <ScenarioGrid scenarios={featuredScenarios} />
        <div className="single-action-row">
          <NavLink className="secondary-action" to="/#all-scenarios">عرض جميع المواقف</NavLink>
        </div>
      </section>
      <section className="section muted-band" id="all-scenarios">
        <div className="container">
          <SectionIntro eyebrow="كل المواقف" title="اختاري ما يحدث الآن" text="لا تحتاجين لتصفح أقسام كثيرة. افتحي الموقف الأقرب واتبعي الخطوات حتى النهاية." />
          <ScenarioGrid scenarios={supportScenarios} compact />
        </div>
      </section>
      <section className="section container">
        <SectionIntro eyebrow="تطبيقات عملية" title="أنشطة أساسية عند الحاجة" text="هذه أمثلة مختصرة، وستظهر الأنشطة داخل رحلة كل موقف في المكان المناسب." />
        <div className="practical-preview-grid">
          {featuredActivities.map((activity) => <PracticalActivity key={activity.id} activity={activity} preview />)}
        </div>
        <div className="single-action-row">
          <NavLink className="secondary-action" to="/activities">عرض المزيد عند الحاجة</NavLink>
        </div>
      </section>
      <section className="section container calm-help-strip">
        <SpecialistHelpNotice compact />
        <NavLink className="secondary-action" to="/warning-signs">متى أحتاج إلى مساعدة مختص؟</NavLink>
      </section>
    </>
  );
}

function HeroSection() {
  return (
    <section className="hero-section">
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="eyebrow">دليل أسري عملي</span>
          <h1>{guideMeta.title}</h1>
          <p>دليل عملي يساعد الأسرة على دعم الطفل نفسيًا عند مواجهة التحديات.</p>
          <div className="hero-actions">
            <NavLink className="primary-action" to="/#quick-assessment">ابدئي رحلة الدعم</NavLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function SupportJourney() {
  const steps = [
    { label: "أفهم الموقف", text: "ما الذي قد يشعر به الطفل؟" },
    { label: "أطمئن طفلي", text: "كلمات قريبة وخطوة أمان." },
    { label: "أطبق الخطوات", text: "نشاط واحد مناسب للموقف." },
    { label: "أتابع التحسن", text: "مقياس بسيط قبل وبعد." },
  ];
  return (
    <section className="section journey-band">
      <div className="container">
        <SectionIntro eyebrow="رحلة الدعم" title="أربع مراحل واضحة في جلسة واحدة" text="كل سيناريو يرتب لك الأدوات في مسار واحد، حتى لا تتنقلي بين صفحات كثيرة وقت الحاجة." />
        <div className="journey-steps">
          {steps.map((step, index) => (
            <div key={step.label}>
              <span>{index + 1}</span>
              <strong>{step.label}</strong>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SectionIntro({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <div className="section-intro">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}

function ScenarioGrid({ scenarios, compact = false }: { scenarios: SupportScenario[]; compact?: boolean }) {
  return (
    <div className={`scenario-grid ${compact ? "compact" : ""}`}>
      {scenarios.map((scenario) => <ScenarioCard key={scenario.id} scenario={scenario} />)}
    </div>
  );
}

function ScenarioCard({ scenario }: { scenario: SupportScenario }) {
  return (
    <NavLink className="scenario-card" to={`/scenarios/${scenario.id}`}>
      <span>موقف</span>
      <h3>{scenario.title}</h3>
      <p>{scenario.shortDescription}</p>
      <strong>ابدئي الخطوات المناسبة <ChevronLeft size={18} /></strong>
    </NavLink>
  );
}

function QuickAssessment() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<string[]>([]);
  const options = [
    "خوف أو توتر واضح",
    "أسئلة متكررة عن الحدث",
    "صعوبة في النوم",
    "غضب أو عصبية",
    "متابعة الأخبار بكثرة",
    "انعزال أو قلة كلام",
  ];
  const result = useMemo(() => {
    const text = answers.join(" ");
    const ranked = supportScenarios
      .map((scenario) => ({
        scenario,
        score: scenario.quizTags.reduce((sum, tag) => sum + (text.includes(tag) ? 1 : 0), 0),
      }))
      .sort((a, b) => b.score - a.score);
    return ranked[0]?.score ? ranked[0].scenario : supportScenarios[0];
  }, [answers]);
  const toggle = (answer: string) => {
    setAnswers((current) => current.includes(answer) ? current.filter((item) => item !== answer) : [...current, answer]);
  };

  return (
    <div className="assessment-panel">
      <SectionIntro eyebrow="اختبار سريع" title="ما الأقرب لحالة طفلك الآن؟" text="اختاري علامة أو أكثر. النتيجة تساعدك على اختيار المسار المناسب، ولا تعد تشخيصًا نفسيًا." />
      <div className="assessment-options">
        {options.map((option) => (
          <label key={option} className={answers.includes(option) ? "selected" : ""}>
            <input type="checkbox" checked={answers.includes(option)} onChange={() => toggle(option)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
      <AssessmentResult scenario={result} disabled={answers.length === 0} onStart={() => navigate(`/scenarios/${result.id}`)} />
    </div>
  );
}

function AssessmentResult({ scenario, disabled, onStart }: { scenario: SupportScenario; disabled: boolean; onStart: () => void }) {
  return (
    <div className="assessment-result">
      <span>المسار المقترح</span>
      <h3>{disabled ? "اختاري علامة واحدة للبدء" : scenario.title}</h3>
      <p>{disabled ? "سيظهر هنا السيناريو الأقرب، ثم يمكنك فتح خطواته في صفحة واحدة." : scenario.shortDescription}</p>
      <button className="primary-action" type="button" disabled={disabled} onClick={onStart}>ابدئي الخطوات المناسبة</button>
    </div>
  );
}

function ScenarioJourneyPage() {
  const { scenarioId } = useParams();
  const scenario = supportScenarios.find((item) => item.id === scenarioId) ?? supportScenarios[0];
  const activity = activities.find((item) => item.id === scenario.activityId) ?? activities[0];
  const storageKey = `aqra-scenario-progress-${scenario.id}`;
  const [progress, setProgress] = useLocalStorage<number[]>(storageKey, []);
  const [completed, setCompleted] = useState(false);
  const totalSteps = 8;
  const toggleStep = (step: number) => {
    setProgress(progress.includes(step) ? progress.filter((item) => item !== step) : [...progress, step].sort((a, b) => a - b));
  };
  const completedCount = progress.length;

  return (
    <div className="scenario-page">
      <section className="scenario-hero container">
        <div>
          <span className="eyebrow">رحلة موقف واحد</span>
          <h1>{scenario.title}</h1>
          <p>{scenario.shortDescription}</p>
        </div>
        <ProgressStepper current={completedCount} total={totalSteps} />
      </section>
      <div className="container scenario-journey-layout">
        <aside className="scenario-side">
          <ProgressStepper current={completedCount} total={totalSteps} labels={["افهمي", "لاحظي", "افعلي", "قولي", "تجنبي", "طبقي", "قيسي", "اطلبي"]} />
          <NavLink className="secondary-action" to="/">اختيار موقف آخر</NavLink>
        </aside>
        <div className="scenario-flow">
          <JourneySection step={1} title="افهمي الموقف" checked={progress.includes(1)} onToggle={() => toggleStep(1)}>
            <p>{scenario.feeling}</p>
          </JourneySection>
          <JourneySection step={2} title="لاحظي هذه العلامات" checked={progress.includes(2)} onToggle={() => toggleStep(2)}>
            <ul className="plain-list">{scenario.signs.map((item) => <li key={item}>{item}</li>)}</ul>
          </JourneySection>
          <JourneySection step={3} title="ماذا أفعل الآن؟" checked={progress.includes(3)} onToggle={() => toggleStep(3)}>
            <ol className="step-list">{scenario.actions.map((item) => <li key={item}>{item}</li>)}</ol>
          </JourneySection>
          <JourneySection step={4} title="ماذا أقول لطفلي؟" checked={progress.includes(4)} onToggle={() => toggleStep(4)}>
            <div className="phrase-stack">{scenario.phrases.map((phrase) => <SupportPhraseCard key={phrase} phrase={phrase} category="عبارة مناسبة لهذا الموقف" />)}</div>
          </JourneySection>
          <JourneySection step={5} title="ماذا أتجنب؟" checked={progress.includes(5)} onToggle={() => toggleStep(5)}>
            <div className="avoid-grid">{scenario.avoid.map((item) => <AvoidPhraseCard key={item} text={item} />)}</div>
          </JourneySection>
          <JourneySection step={6} title="نشاط عملي" checked={progress.includes(6)} onToggle={() => toggleStep(6)}>
            <PracticalActivity activity={activity} />
            <details className="soft-details">
              <summary>فتح أنشطة إضافية</summary>
              <div className="practical-preview-grid">
                {activities.filter((item) => item.id !== activity.id).slice(0, 2).map((item) => <PracticalActivity key={item.id} activity={item} preview />)}
              </div>
            </details>
          </JourneySection>
          <JourneySection step={7} title="مقياس بسيط" checked={progress.includes(7)} onToggle={() => toggleStep(7)}>
            <SimpleMeasurement scenarioId={scenario.id} prompt={scenario.measurementPrompt} />
          </JourneySection>
          <JourneySection step={8} title="متى أطلب مساعدة مختص؟" checked={progress.includes(8)} onToggle={() => toggleStep(8)}>
            <SpecialistHelpNotice signals={scenario.specialistSignals} />
          </JourneySection>
          <section className="journey-complete-panel">
            <button className="primary-action" type="button" onClick={() => setCompleted(true)}>أنهيت خطوات هذا الموقف</button>
            {completed && <JourneyCompletionSummary scenario={scenario} completedCount={completedCount} />}
          </section>
        </div>
      </div>
    </div>
  );
}

function ProgressStepper({ current, total, labels }: { current: number; total: number; labels?: string[] }) {
  return (
    <div className="progress-stepper" aria-label={`تم إكمال ${current} من ${total}`}>
      <div className="progress-track"><i style={{ width: `${Math.min(100, (current / total) * 100)}%` }} /></div>
      <div className="progress-meta"><strong>{current} من {total}</strong><span>خطوات مكتملة</span></div>
      {labels && <div className="progress-labels">{labels.map((label, index) => <span className={index < current ? "done" : ""} key={label}>{label}</span>)}</div>}
    </div>
  );
}

function JourneySection({ step, title, checked, onToggle, children }: { step: number; title: string; checked: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <section className={`journey-section ${checked ? "done" : ""}`}>
      <div className="journey-section-head">
        <span>{step}</span>
        <h2>{title}</h2>
        <button type="button" onClick={onToggle}>{checked ? "تمت" : "تحديد كمنجزة"}</button>
      </div>
      <div className="journey-section-body">{children}</div>
    </section>
  );
}

function AvoidPhraseCard({ text }: { text: string }) {
  return <article className="avoid-card"><span>تجنبي</span><p>{text}</p></article>;
}

function PracticalActivity({ activity, preview = false }: { activity: (typeof activities)[number]; preview?: boolean }) {
  return (
    <article className={`practical-activity ${preview ? "preview" : ""}`}>
      <span>{activity.duration}</span>
      <h3>{activity.title}</h3>
      <p>{activity.why}</p>
      {!preview && (
        <>
          <h4>خطوات التطبيق</h4>
          <ol className="step-list">{activity.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        </>
      )}
    </article>
  );
}

function SimpleMeasurement({ scenarioId, prompt }: { scenarioId: string; prompt: string }) {
  const [measure, setMeasure] = useLocalStorage(`aqra-simple-measure-${scenarioId}`, { before: 0, after: 0, note: "" });
  return (
    <div className="simple-measurement">
      <p>اختاري رقمًا من 0 إلى 5 قبل التطبيق وبعده. ركزي على التغير، وليس على حكم نهائي.</p>
      <div className="scale-row">
        <StressScale label={`${prompt} قبل التطبيق`} value={measure.before} onChange={(before) => setMeasure({ ...measure, before })} />
        <StressScale label={`${prompt} بعد التطبيق`} value={measure.after} onChange={(after) => setMeasure({ ...measure, after })} />
      </div>
      <label>ملاحظة قصيرة للأسبوع القادم<textarea value={measure.note} onChange={(event) => setMeasure({ ...measure, note: event.target.value })} placeholder="مثال: هدأ أسرع عندما كررنا التنفس معًا" /></label>
    </div>
  );
}

function SpecialistHelpNotice({ signals, compact = false }: { signals?: string[]; compact?: boolean }) {
  const items = signals ?? warningSigns.slice(0, 4);
  return (
    <section className={`specialist-notice ${compact ? "compact" : ""}`}>
      <h3>متى أحتاج إلى مساعدة مختص؟</h3>
      <p>طلب المساعدة لا يعني أن الأسرة فشلت. هو خطوة حماية عندما تستمر المؤشرات أو يظهر خطر مباشر.</p>
      {!compact && <ul className="plain-list">{items.map((item) => <li key={item}>{item}</li>)}</ul>}
      <small>عند وجود خطر مباشر على سلامة الطفل، تواصلي فورًا مع الجهات المختصة المعتمدة في منطقتك.</small>
    </section>
  );
}

function JourneyCompletionSummary({ scenario, completedCount }: { scenario: SupportScenario; completedCount: number }) {
  return (
    <div className="completion-summary">
      <h3>ملخص الرحلة</h3>
      <p>أنهيتِ مسار: {scenario.title}. تم تحديد {completedCount} خطوات كمنجزة، ويمكنك الرجوع لاحقًا لأن التقدم محفوظ على هذا الجهاز فقط.</p>
      <ul className="plain-list">
        <li>راجعتِ ما قد يشعر به الطفل.</li>
        <li>حددتِ علامات تحتاج إلى متابعة.</li>
        <li>اخترتِ عبارات داعمة وخطوات عملية.</li>
        <li>سجلتِ قياسًا بسيطًا قبل وبعد التطبيق عند الحاجة.</li>
      </ul>
    </div>
  );
}

function UnderstandPage() {
  return (
    <PageShell eyebrow="افهم الأزمة" title="كيف يرى الطفل الأزمة؟" text="الأزمة قد تكون حدثًا كبيرًا أو لحظة يومية تحمل ثقلًا استثنائيًا على الطفل.">
      <CardGrid>
        {crisisTypes.map((item) => <KnowledgeCard key={item.title} title={item.title} text={item.body} note={item.example} />)}
      </CardGrid>
      <div className="two-columns">
        {resilienceNotes.map((item) => <KnowledgeCard key={item.title} title={item.title} text={item.body} />)}
      </div>
      <section className="paper-panel">
        <h3>كيف يظهر الخوف في سلوك الطفل؟</h3>
        <div className="tag-list">{fearSigns.map((sign) => <span key={sign}>{sign}</span>)}</div>
        <p>الطفل لا يختار سلوكه دائمًا، بل قد يحاول حماية نفسه بالطريقة الوحيدة التي يعرفها.</p>
      </section>
    </PageShell>
  );
}

function SupportNowPage() {
  return (
    <PageShell eyebrow="ادعم الطفل الآن" title="خطوات قريبة للحظة الأزمة" text="ابدأ بالأمان والقرب والروتين، ثم استخدم الحوار والأنشطة عندما يهدأ الطفل.">
      <div className="needs-table">
        <h3>احتياجات أول 72 ساعة بعد الأزمة</h3>
        <div className="table-head"><span>يحتاج</span><span>لا يحتاج</span></div>
        {first72Needs.map((row) => <div key={row.need}><span>{row.need}</span><span>{row.avoid}</span></div>)}
      </div>
      <section className="paper-panel">
        <h3>الإسعاف النفسي الأول للأطفال</h3>
        <ol className="step-list">{psychologicalFirstAid.map((step) => <li key={step}>{step}</li>)}</ol>
      </section>
      <section>
        <SectionIntro eyebrow="قل هذا بدلًا من ذلك" title="عبارات فورية أكثر احتواء" text="استبدل العبارة التي تغلق الحديث بعبارة تمنح الطفل أمانًا ومساحة." />
        <div className="say-grid">{sayInstead.map((pair) => <SayInsteadCard key={pair.dont} {...pair} />)}</div>
      </section>
      <section className="paper-panel">
        <h3>ماذا نفعل أثناء الأزمات والكوارث؟</h3>
        <ul className="check-list">{disasterActions.map((item) => <li key={item}><Check />{item}</li>)}</ul>
      </section>
      <EmergencyNotice />
    </PageShell>
  );
}

function ResiliencePage() {
  return (
    <PageShell eyebrow="منهج التمكين" title="محاور دعم الطفل وبناء المرونة النفسية" text="سبعة محاور يومية يمكن تطبيقها بهدوء في البيت أو المدرسة أو بيئة الرعاية.">
      <CardGrid>
        {empowermentAxes.map((axis) => (
          <article className="axis-card" key={axis.title}>
            <h3>{axis.title}</h3>
            <p>{axis.description}</p>
            <dl>
              <div><dt>مثال عملي</dt><dd>{axis.example}</dd></div>
              <div><dt>عبارة</dt><dd>{axis.phrase}</dd></div>
              <div><dt>فعل اليوم</dt><dd>{axis.action}</dd></div>
            </dl>
          </article>
        ))}
      </CardGrid>
    </PageShell>
  );
}

function ActivitiesPage() {
  const [activeFilter, setActiveFilter] = useState("الكل");
  const [selected, setSelected] = useState(activities[0].id);
  const filtered = activeFilter === "الكل" ? activities : activities.filter((item) => item.category === activeFilter);
  const current = activities.find((item) => item.id === selected) ?? activities[0];
  return (
    <PageShell eyebrow="التطبيقات العملية" title="مكتبة أنشطة قابلة للتطبيق" text="كل نشاط مصمم ليكون مساحة آمنة بين الطفل ومقدم الرعاية دون ضغط أو تشخيص.">
      <div className="filter-row">{activityFilters.map((filter) => <button className={filter === activeFilter ? "active" : ""} type="button" key={filter} onClick={() => setActiveFilter(filter)}>{filter}</button>)}</div>
      <div className="activities-layout">
        <div className="activity-list">{filtered.map((activity) => <ActivityCard key={activity.id} activity={activity} active={selected === activity.id} onClick={() => setSelected(activity.id)} />)}</div>
        <ActivityDetails activity={current} />
      </div>
    </PageShell>
  );
}

function ActivityCard({ activity, active, onClick }: { activity: (typeof activities)[number]; active: boolean; onClick: () => void }) {
  return (
    <button className={`activity-card ${active ? "active" : ""}`} type="button" onClick={onClick}>
      <span>{activity.category}</span>
      <h3>{activity.title}</h3>
      <p>{activity.duration} · {activity.participants}</p>
    </button>
  );
}

function ActivityDetails({ activity }: { activity: (typeof activities)[number] }) {
  return (
    <article className="activity-detail">
      <div className="detail-header">
        <span>{activity.category}</span>
        <h3>{activity.title}</h3>
        <p>{activity.duration} · {activity.participants}</p>
      </div>
      <div className="meta-strip"><span>الأدوات: {activity.tools}</span><span>علامة التقدم: {activity.progress}</span></div>
      <h4>لماذا ينجح؟</h4>
      <p>{activity.why}</p>
      <h4>خطوات التنفيذ</h4>
      <ol className="step-list">{activity.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      <h4>أسئلة بعد النشاط</h4>
      <ul className="check-list">{activity.questions.map((item) => <li key={item}><Check />{item}</li>)}</ul>
      <h4>مؤشرات نجاح النشاط</h4>
      <ul className="check-list">{activity.success.map((item) => <li key={item}><Check />{item}</li>)}</ul>
      {activity.id === "breathing-478" && <BreathingExercise />}
      {activity.id === "shared-feelings" && <MiniFeelingNote />}
      {activity.id === "safety-circle" && <SafetyCircle />}
    </article>
  );
}

function StressScale({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <fieldset className="stress-scale">
      <legend>{label}</legend>
      {[0, 1, 2, 3, 4, 5].map((score) => (
        <label key={score}>
          <input type="radio" name={label} checked={value === score} onChange={() => onChange(score)} />
          <span>{score}</span>
        </label>
      ))}
    </fieldset>
  );
}

function BreathingExercise() {
  const phases = [
    { label: "شهيق", seconds: 4, className: "inhale" },
    { label: "ثبات", seconds: 7, className: "hold" },
    { label: "زفير", seconds: 8, className: "exhale" },
  ];
  const [running, setRunning] = useState(false);
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState(0);
  const [count, setCount] = useState(4);
  const [before, setBefore] = useState(0);
  const [after, setAfter] = useState(0);

  React.useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setCount((current) => {
        if (current > 1) return current - 1;
        setPhase((currentPhase) => {
          if (currentPhase < phases.length - 1) {
            setCount(phases[currentPhase + 1].seconds);
            return currentPhase + 1;
          }
          if (round < 3) {
            setRound((currentRound) => currentRound + 1);
            setCount(phases[0].seconds);
            return 0;
          }
          setRunning(false);
          setCount(phases[0].seconds);
          return 0;
        });
        return 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, round]);

  const start = () => {
    setRound(1);
    setPhase(0);
    setCount(4);
    setRunning(true);
  };

  return (
    <section className="breathing-tool">
      <h4>أداة التنفس التفاعلية</h4>
      <div className="scale-row">
        <StressScale label="قبل التمرين" value={before} onChange={setBefore} />
        <StressScale label="بعد التمرين" value={after} onChange={setAfter} />
      </div>
      <div className={`breath-circle ${running ? phases[phase].className : ""}`}>
        <strong>{running ? phases[phase].label : "جاهز"}</strong>
        <span>{running ? count : "3 جولات"}</span>
      </div>
      <div className="tool-actions">
        <button className="primary-action" type="button" onClick={start}>ابدأ التمرين</button>
        <button className="secondary-action" type="button" onClick={() => setRunning(false)}>إيقاف</button>
      </div>
      <p>الجولة {round} من 3. لا يوجد صوت تلقائي.</p>
    </section>
  );
}

function MiniFeelingNote() {
  const [notes, setNotes] = useLocalStorage<string[]>("aqra-feeling-notes-v1", []);
  const [text, setText] = useState("");
  return (
    <section className="inline-tool">
      <h4>مساحة ملاحظة محلية</h4>
      <textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="اكتب شعورًا أو رمزًا دون اسم الطفل الحقيقي" />
      <button type="button" onClick={() => { if (text.trim()) { setNotes([text.trim(), ...notes]); setText(""); } }}>حفظ الملاحظة</button>
      <ul>{notes.slice(0, 3).map((note, index) => <li key={`${note}-${index}`}>{note}</li>)}</ul>
    </section>
  );
}

function SafetyCircle() {
  const [text, setText] = useState("");
  const [inside, setInside] = useState(["التنفس الهادئ", "التحدث مع أمي", "اللعب"]);
  const [outside, setOutside] = useState(["الحرب أو الكارثة", "الأخبار"]);
  const add = (target: "inside" | "outside") => {
    if (!text.trim()) return;
    if (target === "inside") setInside([...inside, text.trim()]);
    else setOutside([...outside, text.trim()]);
    setText("");
  };
  return (
    <section className="safety-tool">
      <h4>دائرة الأمان</h4>
      <div className="add-row">
        <input value={text} onChange={(event) => setText(event.target.value)} placeholder="أضف فكرة أو شعورًا" />
        <button type="button" onClick={() => add("inside")}>أستطيع التحكم</button>
        <button type="button" onClick={() => add("outside")}>لا أستطيع التحكم</button>
      </div>
      <div className="circle-columns">
        <div><h5>أشياء أستطيع التحكم بها</h5>{inside.map((item) => <span key={item}>{item}</span>)}</div>
        <div><h5>أشياء لا أستطيع التحكم بها</h5>{outside.map((item) => <span key={item}>{item}</span>)}</div>
      </div>
      <p>ما الشيء الذي أستطيع فعله اليوم لأشعر بالأمان؟</p>
    </section>
  );
}

function WarningSignsPage() {
  return (
    <PageShell eyebrow="مؤشرات طلب المساعدة" title="متى نطلب دعمًا متخصصًا؟" text="ظهور عدة مؤشرات واستمرارها لأكثر من أسبوعين يستدعي الاستعانة بمختص.">
      <EmergencyNotice />
      <CardGrid>{warningSigns.map((sign) => <WarningSignCard key={sign} text={sign} />)}</CardGrid>
      <section className="paper-panel">
        <h3>تجنب هذه الأخطاء</h3>
        <ul className="check-list mistake-list">{commonMistakes.map((item) => <li key={item}><X />{item}</li>)}</ul>
      </section>
      <section className="paper-panel">
        <h3>خطوات التعامل</h3>
        <ol className="step-list">{warningSteps.map((step) => <li key={step}>{step}</li>)}</ol>
      </section>
    </PageShell>
  );
}

function ImpactPage() {
  const initialScores = Array(impactIndicators.length).fill(0);
  const [data, setData] = useLocalStorage<ImpactData>("aqra-impact-v1", {
    alias: "",
    scores: { before: initialScores, week2: initialScores, week4: initialScores },
  });
  const periods: { key: ImpactPeriod; label: string }[] = [
    { key: "before", label: "قبل التطبيقات" },
    { key: "week2", label: "بعد أسبوعين" },
    { key: "week4", label: "بعد 4 أسابيع" },
  ];
  const totals = periods.map((period) => ({ ...period, total: data.scores[period.key].reduce((sum, value) => sum + value, 0) }));
  const latest = [...totals].reverse().find((item) => item.total > 0) ?? totals[0];
  const stage = impactStages.find((item) => latest.total >= item.min && latest.total <= item.max) ?? impactStages[0];
  const updateScore = (period: ImpactPeriod, index: number, score: number) => {
    const nextScores = data.scores[period].map((value, itemIndex) => (itemIndex === index ? score : value));
    setData({ ...data, scores: { ...data.scores, [period]: nextScores } });
  };

  return (
    <PageShell eyebrow="قياس الأثر" title="مقياس ملاحظة إرشادي" text="التقييم يساعدك على ملاحظة التقدم مقارنة بالقياس السابق، وليس الحكم على الطفل.">
      <div className="notice-card">هذا المقياس أداة ملاحظة إرشادية، وليس اختبارًا نفسيًا أو أداة تشخيصية.</div>
      <label className="field-label">اسم رمزي اختياري<input value={data.alias} onChange={(event) => setData({ ...data, alias: event.target.value })} placeholder="مثال: نجم صغير" /></label>
      <div className="impact-table">
        <div className="impact-head"><span>المؤشر</span>{periods.map((period) => <span key={period.key}>{period.label}</span>)}</div>
        {impactIndicators.map((indicator, index) => (
          <div className="impact-row" key={indicator}>
            <p>{indicator}</p>
            {periods.map((period) => (
              <select key={period.key} value={data.scores[period.key][index]} onChange={(event) => updateScore(period.key, index, Number(event.target.value))} aria-label={`${period.label}: ${indicator}`}>
                {[0, 1, 2, 3].map((score) => <option key={score} value={score}>{score}</option>)}
              </select>
            ))}
          </div>
        ))}
      </div>
      <ProgressComparison totals={totals} />
      <section className="paper-panel">
        <h3>{stage.title}</h3>
        <p>{stage.note}</p>
      </section>
      <div className="tool-actions">
        <button className="secondary-action" type="button" onClick={() => window.print()}><Printer /> طباعة النتيجة</button>
        <button className="secondary-action" type="button" onClick={() => downloadSummary(data, totals)}><BookOpen /> تنزيل ملخص</button>
        <button className="danger-button" type="button" onClick={() => setData({ alias: "", scores: { before: initialScores, week2: initialScores, week4: initialScores } })}><Trash2 /> حذف البيانات</button>
      </div>
    </PageShell>
  );
}

function ProgressComparison({ totals }: { totals: { key: ImpactPeriod; label: string; total: number }[] }) {
  return (
    <section className="progress-comparison">
      {totals.map((item) => (
        <div key={item.key}>
          <span>{item.label}</span>
          <strong>{item.total} من 21</strong>
          <i style={{ width: `${(item.total / 21) * 100}%` }} />
        </div>
      ))}
    </section>
  );
}

function downloadSummary(data: ImpactData, totals: { label: string; total: number }[]) {
  const lines = [
    "أنا قوي رغم الأزمات - ملخص قياس الأثر",
    `اسم رمزي: ${data.alias || "غير محدد"}`,
    ...totals.map((item) => `${item.label}: ${item.total} من 21`),
    "هذا المقياس أداة ملاحظة إرشادية وليس تشخيصًا.",
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "impact-summary.txt";
  link.click();
  URL.revokeObjectURL(url);
}

function JournalPage() {
  const [entries, setEntries] = useLocalStorage<JournalEntry[]>("aqra-journal-v1", []);
  const emptyEntry = { id: "", activity: activities[0].title, date: new Date().toISOString().slice(0, 10), before: "", during: "", feeling: "", later: "ليس بعد", next: "" };
  const [entry, setEntry] = useState<JournalEntry>(emptyEntry);
  const [filter, setFilter] = useState("الكل");
  const filtered = filter === "الكل" ? entries : entries.filter((item) => item.activity === filter);
  const save = () => {
    if (!entry.before.trim() && !entry.during.trim()) return;
    if (entry.id) setEntries(entries.map((item) => (item.id === entry.id ? entry : item)));
    else setEntries([{ ...entry, id: String(Date.now()) }, ...entries]);
    setEntry(emptyEntry);
  };
  return (
    <PageShell eyebrow="سجل المتابعة" title="ملاحظات تحفظ محليًا فقط" text="لا تطلب المنصة اسم الطفل الحقيقي ولا ترسل البيانات إلى أي خادم.">
      <div className="journal-layout">
        <section className="journal-form">
          <label>اسم التطبيق<select value={entry.activity} onChange={(event) => setEntry({ ...entry, activity: event.target.value })}>{activities.map((activity) => <option key={activity.id}>{activity.title}</option>)}</select></label>
          <label>تاريخ التطبيق<input type="date" value={entry.date} onChange={(event) => setEntry({ ...entry, date: event.target.value })} /></label>
          <label>كيف كان الطفل قبل التطبيق؟<textarea value={entry.before} onChange={(event) => setEntry({ ...entry, before: event.target.value })} /></label>
          <label>ماذا لاحظت أثناء التطبيق؟<textarea value={entry.during} onChange={(event) => setEntry({ ...entry, during: event.target.value })} /></label>
          <label>ما الشعور أو الاحتياج الذي ظهر؟<textarea value={entry.feeling} onChange={(event) => setEntry({ ...entry, feeling: event.target.value })} /></label>
          <label>هل استخدم الطفل ما تعلمه لاحقًا؟<select value={entry.later} onChange={(event) => setEntry({ ...entry, later: event.target.value })}><option>نعم، تلقائيًا</option><option>نعم، بعد تذكير</option><option>ليس بعد</option></select></label>
          <label>ملاحظة للأسبوع القادم<textarea value={entry.next} onChange={(event) => setEntry({ ...entry, next: event.target.value })} /></label>
          <button className="primary-action" type="button" onClick={save}>حفظ السجل</button>
        </section>
        <section>
          <div className="list-tools">
            <select value={filter} onChange={(event) => setFilter(event.target.value)}><option>الكل</option>{activities.map((activity) => <option key={activity.id}>{activity.title}</option>)}</select>
            <button className="secondary-action" type="button" onClick={() => window.print()}><Printer /> طباعة الكل</button>
          </div>
          <div className="journal-list">
            {filtered.map((item) => (
              <article key={item.id}>
                <h3>{item.activity}</h3>
                <span><CalendarDays size={15} />{item.date}</span>
                <p>{item.before}</p>
                <p>{item.during}</p>
                <small>{item.feeling}</small>
                <div className="tool-actions">
                  <button type="button" onClick={() => setEntry(item)}>تعديل</button>
                  <button type="button" onClick={() => window.print()}>طباعة</button>
                  <button type="button" onClick={() => setEntries(entries.filter((entryItem) => entryItem.id !== item.id))}>حذف</button>
                </div>
              </article>
            ))}
            {filtered.length === 0 && <EmptyState title="لا توجد سجلات بعد" text="ابدأ بسجل صغير بعد تطبيق أول نشاط." />}
          </div>
        </section>
      </div>
    </PageShell>
  );
}

function PhrasesPage() {
  const categories = ["الكل", ...Array.from(new Set(supportPhrases.map((item) => item.category)))];
  const [category, setCategory] = useState("الكل");
  const [picked, setPicked] = useState(supportPhrases[0].text);
  const list = category === "الكل" ? supportPhrases : supportPhrases.filter((item) => item.category === category);
  return (
    <PageShell eyebrow="عبارات داعمة" title="كلمات يحتاج الطفل سماعها" text="اختر عبارة قصيرة وصادقة، وقلها بنبرة هادئة قريبة من الطفل.">
      <div className="tool-actions">
        <button className="primary-action" type="button" onClick={() => setPicked(supportPhrases[Math.floor(Math.random() * supportPhrases.length)].text)}>اختر لي عبارة</button>
        <strong className="picked-phrase">{picked}</strong>
      </div>
      <div className="filter-row">{categories.map((item) => <button className={category === item ? "active" : ""} type="button" key={item} onClick={() => setCategory(item)}>{item}</button>)}</div>
      <CardGrid>{list.map((phrase) => <SupportPhraseCard key={phrase.text} phrase={phrase.text} category={phrase.category} />)}</CardGrid>
    </PageShell>
  );
}

function AboutPage() {
  return (
    <PageShell eyebrow="عن الدليل" title="منتج معرفي من جمعية تمكين الأيتام بمكة" text="منصة إرشادية تحول الدليل إلى خطوات وأنشطة ونماذج متابعة سهلة الوصول.">
      <section className="about-visual"><img src="/visuals/ana-qawi-journey.png" alt="صفحة مرجعية من هوية مبادرة أنا قوي رغم الأزمات" /></section>
      <CardGrid>
        <KnowledgeCard title="الهدف" text="دعم الأم والأسرة الحاضنة ومقدم الرعاية والمعلم بأدوات عملية تساعد الطفل على الأمان والتعبير والتكيف." />
        <KnowledgeCard title="الفئة المستهدفة" text="كل شخص مسؤول عن رعاية طفل، وليست المنصة موجهة للطفل مباشرة." />
        <KnowledgeCard title="حقوق المحتوى" text="المحتوى مستند إلى ملفات الدليل والمبادرة التابعة لجمعية تمكين الأيتام بمكة، ويحتاج أي نشر رسمي إلى مراجعة واعتماد." />
        <KnowledgeCard title="نسخة الدليل" text="مسودة دليل دعم الطفل نفسيًا في الأزمات، وملف هوية أنا قوي رغم الأزمات 2026." />
      </CardGrid>
    </PageShell>
  );
}

function PageShell({ eyebrow, title, text, children }: { eyebrow: string; title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="page-shell container">
      <SectionIntro eyebrow={eyebrow} title={title} text={text} />
      {children}
    </div>
  );
}

function CardGrid({ children }: { children: React.ReactNode }) {
  return <div className="card-grid">{children}</div>;
}

function KnowledgeCard({ title, text, note }: { title: string; text: string; note?: string }) {
  return <article className="knowledge-card"><h3>{title}</h3><p>{text}</p>{note && <small>{note}</small>}</article>;
}

function SayInsteadCard({ dont, do: replacement }: { dont: string; do: string }) {
  return <article className="say-card"><div><span>لا تقل</span><strong>{dont}</strong></div><div><span>قل بدلًا منها</span><strong>{replacement}</strong></div></article>;
}

function WarningSignCard({ text }: { text: string }) {
  return <article className="warning-card"><AlertTriangle /><p>{text}</p></article>;
}

function EmergencyNotice() {
  return (
    <section className="emergency-notice container-narrow">
      <Shield />
      <div>
        <strong>تنبيه مهم</strong>
        <p>المنصة إرشادية وليست أداة تشخيص نفسي. عند وجود خطر مباشر على سلامة الطفل، تواصل فورًا مع الجهات المختصة المعتمدة في منطقتك.</p>
      </div>
    </section>
  );
}

function SupportPhraseCard({ phrase, category }: { phrase: string; category: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <article className="phrase-card">
      <span>{category}</span>
      <p>{phrase}</p>
      <button type="button" onClick={() => { navigator.clipboard?.writeText(phrase); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
        <Copy size={16} />{copied ? "تم النسخ" : "انسخ العبارة"}
      </button>
    </article>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return <div className="empty-state"><Heart /><h3>{title}</h3><p>{text}</p></div>;
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <img src="/visuals/tamkeen-logo.png" alt="" />
        <p>{guideMeta.title} - {guideMeta.organization}. لا تجمع المنصة بيانات شخصية ولا تستخدم خدمات تتبع افتراضيًا.</p>
        <span className="footer-note">منتج معرفي مقدم من جمعية تمكين الأيتام بمكة</span>
      </div>
    </footer>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
