<div dir="rtl">

# 🎓 مرکز مطالعه کارشناسی ارشد

## 🌐 [ورود به سایت مطالعه ←](https://metsafiri.github.io/masters-study-hub/)

پادکست، خلاصه‌ی PDF، نقشه‌ی ذهنی تعاملی، نمونه سؤال، فلش‌کارت و تمرین‌های حل‌شده — روی موبایل و کامپیوتر.

---

مخزنی مشترک برای همه‌ی درس‌های دوره‌ی ارشد: خلاصه‌ها، نقشه‌های ذهنی، نمونه سؤال‌ها، فلش‌کارت‌ها و جزوه‌ی آمادگی امتحان — ساخته‌شده با کمک هوش مصنوعی (NotebookLM و Claude) و بازبینی‌شده توسط خود ما.

## 📚 درس‌های این ترم

| درس | استاد | خلاصه‌ها | نقشه ذهنی | آزمون |
|-----|-------|---------|-----------|-------|
| [تصمیم‌گیری برای مدیران](courses/decision-making-for-managers/) | - | [briefs](courses/decision-making-for-managers/briefs/) | [mindmaps](courses/decision-making-for-managers/mindmaps/) | [quizzes](courses/decision-making-for-managers/quizzes/) |
| [اخلاق در کسب و کار](courses/business-ethics/) | - | [briefs](courses/business-ethics/briefs/) | [mindmaps](courses/business-ethics/mindmaps/) | [quizzes](courses/business-ethics/quizzes/) |
| [نظریه‌های سازمان و مدیریت](courses/organization-management-theories/) | - | [briefs](courses/organization-management-theories/briefs/) | [mindmaps](courses/organization-management-theories/mindmaps/) | [quizzes](courses/organization-management-theories/quizzes/) |
| [مدیریت عملیات](courses/operations-management/) | - | [briefs](courses/operations-management/briefs/) | [mindmaps](courses/operations-management/mindmaps/) | [quizzes](courses/operations-management/quizzes/) |
| [اصول اقتصاد](courses/principles-of-economics/) | - | [briefs](courses/principles-of-economics/briefs/) | [mindmaps](courses/principles-of-economics/mindmaps/) | [quizzes](courses/principles-of-economics/quizzes/) |
<!-- COURSES-TABLE -->

> برای افزودن درس جدید (در PowerShell، داخل پوشه‌ی مخزن):
>
> ```powershell
> powershell -ExecutionPolicy Bypass -File scripts/new-course.ps1 -Slug "machine-learning" -Title "یادگیری ماشین" -Instructor "دکتر …"
> ```

## 🗂️ ساختار هر درس

```
courses/<نام-درس>/
├── README.md        ← معرفی درس، استاد، منابع، برنامه‌ی جلسات
├── sources.md       ← فهرست منابع (لینک، نه فایل!)
├── lectures/        ← یادداشت هر جلسه (md یا pdf)  (week-01-1405-09-11.md, week-02-1405-09-18.pdf …)
├── briefs/          ← خلاصه‌ی یک‌صفحه‌ای هر جلسه/فصل (md یا pdf)
├── podcasts/        ← پادکست Audio Overview از NotebookLM (mp3)
├── guides/          ← راهنمای مطالعه‌ی تعاملی هر جلسه (html، و نسخه‌ی چاپی pdf)
├── mindmaps/        ← نقشه‌ی ذهنی: تصویر NotebookLM (png)، تعاملی (html) یا Mermaid (md)
├── quizzes/         ← نمونه سؤال تستی و تشریحی + پاسخ
├── flashcards/      ← فلش‌کارت (قابل وارد کردن در Anki)
├── assignments/     ← تمرین‌ها با پاسخ کامل (md یا pdf) — پس از مهلت تحویل
└── exam-prep/       ← جمع‌بندی و برگه‌ی مرور شب امتحان (md یا pdf)
```

## 🤖 روند کار با هوش مصنوعی

```mermaid
flowchart LR
    A[اسلاید / فیلم / مقاله] --> B[NotebookLM<br/>یک نوت‌بوک برای هر درس]
    B --> C[پرامپت‌های پوشه‌ی prompts]
    C --> D[خروجی Markdown]
    D --> E[بازبینی انسانی ✅]
    E --> F[Pull Request به مخزن]
```

1. برای هر درس **یک نوت‌بوک در NotebookLM** بسازید و اسلایدها، متن جلسات و مقاله‌ها را به‌عنوان منبع اضافه کنید.
2. از پرامپت‌های آماده در پوشه‌ی [`prompts/`](prompts/) استفاده کنید (کپی ← پیست در چت NotebookLM یا Claude).
3. خروجی را در فایل Markdown پوشه‌ی مربوطه بگذارید.
4. **حتماً بازبینی کنید** — هوش مصنوعی اشتباه می‌کند. در بالای هر فایل وضعیت بازبینی را مشخص کنید.
5. تغییرات را Commit یا Pull Request کنید.

| هدف | پرامپت |
|-----|--------|
| خلاصه‌ی جلسه | [prompts/01-brief.md](prompts/01-brief.md) |
| نقشه‌ی ذهنی | [prompts/02-mindmap.md](prompts/02-mindmap.md) |
| نمونه سؤال تستی و تشریحی | [prompts/03-quiz.md](prompts/03-quiz.md) |
| فلش‌کارت (Anki) | [prompts/04-flashcards.md](prompts/04-flashcards.md) |
| واژه‌نامه‌ی اصطلاحات | [prompts/05-glossary.md](prompts/05-glossary.md) |
| جزوه‌ی آمادگی امتحان | [prompts/06-exam-prep.md](prompts/06-exam-prep.md) |
| یادداشت از متن/فیلم جلسه | [prompts/07-lecture-notes.md](prompts/07-lecture-notes.md) |
| نقشه‌ی ذهنی تعاملی (HTML) | [prompts/08-html-mindmap.md](prompts/08-html-mindmap.md) |
| حل تمرین با پاسخ تشریحی | [prompts/09-assignment.md](prompts/09-assignment.md) |
| راهنمای مطالعه‌ی تعاملی (HTML) | [prompts/10-html-guide.md](prompts/10-html-guide.md) |

## ⚠️ قانون کپی‌رایت (مهم!)

این مخزن **عمومی** است. پس:

- ❌ اسلاید، PDF کتاب، فیلم کلاس یا فایل استاد را اینجا **آپلود نکنید**.
- ✅ فقط یادداشت‌ها، خلاصه‌ها، پادکست‌ها و سؤال‌هایی که خودمان (با کمک AI) ساخته‌ایم.
- ✅ برای منابع، **لینک** بگذارید (در `sources.md`).
- فایل‌های خام را در پوشه‌ی `_private/` نگه دارید — این پوشه در `.gitignore` است و هرگز آپلود نمی‌شود.

## 🤝 مشارکت

هم‌کلاسی‌ها خوش آمدید!

- 📘 **تازه‌کار هستید؟** [راهنمای قدم‌به‌قدم افزودن فایل](docs/guide-adding-files.md) — بدون نیاز به نصب برنامه
- 📏 قوانین و قراردادها: [CONTRIBUTING.md](CONTRIBUTING.md)

## 📄 مجوز

محتوای این مخزن تحت مجوز [CC BY-NC-SA 4.0](LICENSE) منتشر می‌شود: استفاده‌ی آزاد غیرتجاری با ذکر منبع.

</div>
