<div dir="rtl">

# ۰۸ — نقشه‌ی ذهنی تعاملی (HTML)

**خروجی در:** `courses/<درس>/mindmaps/week-XX-YYYY-MM-DD.html`

نقشه‌ای که در سایت **باز و بسته** می‌شود، زوم دارد و روی موبایل هم کار می‌کند. با ابزار رایگان [Markmap](https://markmap.js.org) ساخته می‌شود.

> ⚡ **راه ساده‌تر:** [نقشه‌ساز سایت](https://metsafiri.github.io/masters-study-hub/#/mindmap) — فقط طرح کلی را بچسبانید، فایل HTML با نام درست دانلود می‌شود. این پرامپت برای وقتی است که می‌خواهید کل HTML را مستقیم از AI بگیرید.

**روش:**
1. پرامپت زیر را در NotebookLM یا Claude بدهید.
2. پاسخ (کل کد HTML) را کپی کنید.
3. در گیت‌هاب در پوشه‌ی `mindmaps/` فایل جدید بسازید با نام `week-03-1405-09-25.html` و کد را بچسبانید.
4. می‌توانید فایل را روی کامپیوتر ذخیره و با مرورگر باز کنید تا پیش از آپلود ببینید.

> از Claude بخواهید؟ بگویید «فقط کد HTML را بده». اگر NotebookLM کد را ناقص داد، فقط بخش فهرست تیترها را از آن بگیرید و در قالب پایین بگذارید.

</div>

````text
از محتوای [جلسه X] یک نقشه‌ی ذهنی به زبان فارسی بساز و خروجی را دقیقاً در قالب HTML زیر بده. فقط کد HTML، بدون هیچ توضیح.

قوانین محتوا:
- تیتر # = موضوع اصلی جلسه (فقط یک عدد)
- تیترهای ## = ۴ تا ۷ مفهوم اصلی
- ### و فهرست «- » = زیرمفهوم‌ها، تعریف‌های کوتاه و مثال‌ها
- حداکثر ۴ سطح عمق؛ هر گره حداکثر ۸ کلمه؛ اصطلاح انگلیسی داخل پرانتز
- فقط از محتوای منابع
- در تگ <html> ویژگی dir="rtl" نگذار (نقشه نامرئی می‌شود)

قالب (فقط بخش بین <script type="text/template"> و </script> را پر کن):

<!DOCTYPE html>
<html lang="fa">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>نقشه‌ی ذهنی</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;700&display=swap">
<style>
  html, body { margin: 0; height: 100%; background: #fff; }
  .markmap { height: 100vh; }
  .markmap > svg { width: 100%; height: 100%; font-family: Vazirmatn, Tahoma, sans-serif; }
</style>
<script>window.markmap = { autoLoader: { toolbar: true } };</script>
<script src="https://cdn.jsdelivr.net/npm/markmap-autoloader@0.18"></script>
</head>
<body>
<div class="markmap">
<script type="text/template">
---
markmap:
  colorFreezeLevel: 2
  initialExpandLevel: 2
---
# موضوع جلسه
## مفهوم اول
- زیرمفهوم
## مفهوم دوم
</script>
</div>
</body>
</html>
````
