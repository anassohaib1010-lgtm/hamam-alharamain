# دليل رفع تطبيق «حمام الحرمين» على Google Play و Apple App Store

تم تجهيز التطبيق بالكامل بملفات النشر الأساسية:
- **أيقونات المتاجر الرسمية** داخل مجلد `public/`:
  - `app-store-icon-1024x1024.png` (لرفع التطبيق على Apple App Store بدون شفافية)
  - `pwa-512x512.png` و `pwa-192x192.png` و `pwa-maskable-512x512.png` (لأندرويد وGoogle Play)
  - `apple-touch-icon.png` (180×180 لآيفون)
- **ملف Manifest كامل** (`public/manifest.webmanifest`) و **Service Worker** (`public/sw.js`) للعمل دون اتصال ودعم التثبيت المباشر.
- **صفحة سياسة الخصوصية** (`public/privacy.html`) — مطلوبة إلزامياً عند المراجعة في Google Play وApp Store.
- **ملف إعدادات التغليف** (`capacitor.config.json`) بمعرّف `iq.hamamalharamain.app`.

---

## الطريقة الأسرع لـ Google Play (بدون برمجة — خلال 10 دقائق)
1. انشر التطبيق على رابط HTTPS (عبر زر Publish أو Vercel / Netlify).
2. افتح موقع [PWABuilder.com](https://www.pwabuilder.com) وضع رابط التطبيق.
3. اختر **Package for Stores → Android (Google Play)** وحمّل ملف `.aab`.
4. ارفع ملف `.aab` في **Google Play Console** مع رابط سياسة الخصوصية `https://رابطك/privacy.html` وأيقونة `public/pwa-512x512.png`.

---

## الطريقة الرسمية لـ Google Play و Apple App Store (عبر Capacitor)
تُنفَّذ على جهازك (Windows/Mac لأندرويد، و**Mac + Xcode** لآيفون):

```bash
# 1. تثبيت أدوات Capacitor
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios

# 2. بناء نسخة الإنتاج
npm run build

# 3. إنشاء مشروعي أندرويد وآيفون ومزامنة الملفات
npx cap add android
npx cap add ios
npx cap sync

# 4. فتح المشروع للتوقيع والرفع
npx cap open android   # يفتح Android Studio → Generate Signed App Bundle (.aab)
npx cap open ios       # يفتح Xcode → Product → Archive → Upload to App Store Connect
```

## ملاحظات المراجعة في المتجرين
- **Google Play**: حساب مطوّر لمرة واحدة (25$) + رابط سياسة الخصوصية (`/privacy.html`).
- **Apple App Store**: حساب Apple Developer (99$ سنوياً) + جهاز Mac مع Xcode + رابط سياسة الخصوصية + استخدام أيقونة `public/app-store-icon-1024x1024.png`.
- بعد إنشاء مشروعي Capacitor، يمكنك إضافة مكتبة `@capacitor/local-notifications` لتفعيل منبّه الأذان المحلي حتى عند قفل الهاتف تماماً.
