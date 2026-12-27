# YALITRADE

منصة تواصل اجتماعي عالمية مصممة بنمط **Mobile-First** بهوية بصرية داكنة (كحلي داكن، أزرق ملكي، بنفسجي) مع دعم اللغة العربية (`RTL`) كلغة افتراضية إضافةً إلى 9 لغات عالمية، وتكامل **Firebase Auth & Firestore**، ودعم **PWA**، ومشروع **Android (Capacitor 7)** جاهز لبناء ملف **APK** تلقائياً عبر **GitHub Actions**.

- **مستودع GitHub المستهدف:** `https://github.com/kgsuk7979-prog/YALITRADE.git`
- **معرّف حزمة Android:** `com.yalitrade.app`

---

## الميزات الرئيسية
- تسجيل الدخول وإنشاء الحسابات عبر **Firebase Authentication** (حساب Google).
- الملف الشخصي وتعديل الصورة والبيانات والروابط.
- نشر الصور ومقاطع الفيديو القصيرة.
- خلاصة اجتماعية (Instagram-style) وخلاصة فيديو عمودية (TikTok-style Reels).
- الإعجابات، التعليقات، المشاركة، الحفظ، والمتابعة.
- الرسائل الخاصة والمحادثات الفورية.
- البحث والإشعارات.
- واجهة عربية (`RTL`) افتراضية مع مبدّل لغات يدعم 10 لغات عالمية.
- بنية جاهزة لإعلانات وتحقيق الدخل مستقبلاً.
- قواعد أمان **Firestore Rules** (`firestore.rules`).

---

## بناء تطبيق Android بصيغة APK عبر GitHub Actions (مجاناً)
1. ارفع جميع ملفات المشروع بما فيها مجلد `.github/workflows/` ومجلد `android/` إلى المستودع:
   `https://github.com/kgsuk7979-prog/YALITRADE`
2. افتح تبويب **Actions** في المستودع.
3. شغّل سير العمل **Build YALITRADE Android APK & AAB** (أو يعمل تلقائياً عند كل `push` على `main` أو `master`).
4. بعد انتهاء البناء (حوالي 4-7 دقائق)، نزّل ملف **yalitrade-debug-apk** من قسم **Artifacts**، فك الضغط عنه وثبّت `app-debug.apk` على هاتفك.

راجع ملف [ANDROID_BUILD_GUIDE.md](./ANDROID_BUILD_GUIDE.md) للحصول على الشرح الكامل وخطوات الرفع من الهاتف.

---

## الأوامر المحلية (للمطورين)
```bash
npm install --legacy-peer-deps
npm run build
npm run android:sync
npm run android:open
```

## الأمان
- لا يحتوي المستودع على كلمات مرور أو مفاتيح خاصة أو شهادات توقيع.
- ملف `.env.example` يحتوي على متغيرات توضيحية فقط بدون أسرار.
- ملف `firebase-applet-config.json` يحتوي على إعدادات عميل Firebase العامة فقط (وهي مصممة لتكون داخل تطبيقات الويب والموبايل، بينما تحمي قواعد `firestore.rules` البيانات).
