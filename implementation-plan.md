# خطة التنفيذ

## الصفحات

1. `/` الصفحة الرئيسية.
2. `/understand` افهم الأزمة.
3. `/support-now` ادعم الطفل الآن.
4. `/resilience` منهج التمكين.
5. `/activities` التطبيقات العملية.
6. `/warning-signs` مؤشرات طلب المساعدة.
7. `/impact` قياس الأثر.
8. `/journal` سجل المتابعة.
9. `/phrases` عبارات داعمة.
10. `/about` عن الدليل.

## المكونات

`AppHeader`, `MobileBottomNav`, `HeroSection`, `NeedSelector`, `SupportJourney`, `SectionIntro`, `KnowledgeCard`, `CrisisTypeCard`, `EmpowermentAxisCard`, `ActivityCard`, `ActivityDetails`, `BreathingExercise`, `StressScale`, `SayInsteadCard`, `WarningSignCard`, `EmergencyNotice`, `SupportPhraseCard`, `ImpactAssessment`, `ProgressComparison`, `JournalForm`, `JournalList`, `PrintSummary`, `EmptyState`, `SearchDialog`, `Footer`.

## نموذج البيانات

- المحتوى الثابت في `src/content/*`.
- بيانات المتابعة في localStorage: `aqra-journal-v1`.
- بيانات مقياس الأثر في localStorage: `aqra-impact-v1`.
- إعدادات التواصل في `src/content/settings.ts`.

## ترتيب التنفيذ

1. إعداد React/Vite/TypeScript.
2. إنشاء المحتوى المنفصل.
3. بناء التخطيط العام والتنقل والبحث.
4. تنفيذ الصفحات المعرفية.
5. تنفيذ الأنشطة التفاعلية.
6. تنفيذ مقياس الأثر وسجل المتابعة.
7. إضافة الطباعة والتصدير.
8. فحص responsive وlint/typecheck/build.
