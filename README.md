# أنا قوي رغم الأزمات

منصة معرفية عربية تفاعلية لجمعية تمكين الأيتام بمكة، تساعد الأم والأسرة الحاضنة ومقدم الرعاية والمعلم على دعم الطفل نفسيًا أثناء الأزمات وبعدها.

## التثبيت

```bash
pnpm install
```

## التشغيل

```bash
pnpm dev
```

ثم افتح الرابط الذي يظهر في الطرفية.

## البناء

```bash
pnpm build
```

ينتج الموقع الثابت داخل مجلد `dist`.

## النشر

يمكن نشر مجلد `dist` على Vercel أو Netlify أو Cloudflare Pages أو أي استضافة مواقع ثابتة. لا تحتاج النسخة الحالية إلى Backend.

### Cloudflare Pages

استخدم هذه الإعدادات:

- Framework preset: `Vite`
- Build command: `pnpm build`
- Build output directory: `dist`
- Root directory: مجلد المشروع `منصة أنا قوي رغم الأزمات`

إذا كنت تستخدم الرفع اليدوي، ارفع مجلد `dist` الناتج بعد تنفيذ `pnpm build`.

## تعديل المحتوى

المحتوى مفصول عن مكونات الواجهة داخل:

- `src/content/crisis-types.ts`
- `src/content/empowerment-axes.ts`
- `src/content/activities.ts`
- `src/content/support-phrases.ts`
- `src/content/warning-signs.ts`
- `src/content/impact-indicators.ts`

بعد تعديل أي ملف، شغّل `pnpm build` للتأكد من سلامة الأنواع والبناء.

## تحديث بيانات التواصل

عدّل القيم في:

```ts
src/content/settings.ts
```

الحقول المتاحة:

- `CONTACT_PHONE`
- `WHATSAPP_NUMBER`
- `CONTACT_EMAIL`
- `SPECIALIST_REFERRAL_URL`

لا توجد أرقام طوارئ افتراضية داخل المنصة.

## إضافة نشاط جديد

افتح `src/content/activities.ts` وأضف عنصرًا جديدًا إلى مصفوفة `activities` بنفس البنية:

```ts
{
  id: "unique-id",
  title: "اسم النشاط",
  category: "تهدئة فورية",
  duration: "15 دقيقة",
  participants: "الأم + الطفل",
  tools: "أدوات النشاط",
  why: "لماذا ينجح؟",
  steps: ["خطوة 1"],
  questions: ["سؤال بعد النشاط"],
  success: ["مؤشر نجاح"],
  progress: "علامة التقدم"
}
```

إذا كان التصنيف جديدًا، أضفه إلى `activityFilters` في الملف نفسه.

## الخصوصية

كل بيانات مقياس الأثر وسجل المتابعة تحفظ في `localStorage` على جهاز المستخدم فقط. لا توجد حسابات، ولا إرسال إلى خادم، ولا خدمات تتبع افتراضية.

## الملفات المرجعية

تم فحص ملفات PDF الثلاثة المشار إليها في الطلب. أي محتوى لم يكن واضحًا بسبب تشوه استخراج النص وُضع في `docs/content-review.md`.
