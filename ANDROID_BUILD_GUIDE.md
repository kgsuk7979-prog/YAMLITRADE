# دليل رفع YALITRADE إلى GitHub وبناء APK على Android

تم تجهيز مشروع **YALITRADE** الحالي بالكامل لرفعه إلى المستودع:
`https://github.com/kgsuk7979-prog/YALITRADE.git`

- معرّف الحزمة (Package Name): `com.yalitrade.app`
- محرّك التغليف: **Capacitor 7**
- البناء التلقائي: **GitHub Actions** (مجاني بالكامل بدون أي خدمات مدفوعة)
- ملف سير العمل: `.github/workflows/android-build.yml`

---

## خطوات رفع الملفات إلى GitHub من الهاتف (خطوة بخطوة)

> **تنبيه مهم:** عند رفع الملفات من متصفح الهاتف العادي، لا تظهر المجلدات التي تبدأ بنقطة مثل `.github/` أو يتجاهلها المتصفح. لذلك اتبع الخطوة (4) بالضبط لإنشاء ملف `.github/workflows/android-build.yml` يدوياً أو باستخدام Termux / وضع سطح المكتب.

### الطريقة الأسهل من الهاتف (متصفح Chrome + مدير ملفات)
1. **تحميل الملف المضغوط:** نزّل ملف `YALITRADE-github-ready.zip` على هاتفك.
2. **فك الضغط:** افتح مدير الملفات (أو تطبيق **ZArchiver**)، فك ضغط الملف داخل مجلد واضح باسم `YALITRADE`.
3. **فتح المستودع:** افتح متصفح Chrome على هاتفك وادخل إلى:
   `https://github.com/kgsuk7979-prog/YALITRADE`
   (سجّل دخولك إلى حساب `kgsuk7979-prog`).
4. **رفع ملف البناء `.github/workflows/android-build.yml` أولاً (حتى لا يضيع):**
   - في صفحة المستودع اضغط على **Add file** ثم **Create new file**.
   - في خانة اسم الملف اكتب حرفياً:
     `.github/workflows/android-build.yml`
   - افتح الملف `.github/workflows/android-build.yml` من المجلد الذي فككت ضغطه على هاتفك (أو فعّل إظهار الملفات المخفية في ZArchiver)، انسخ كامل محتواه وألصقه في GitHub، ثم اضغط **Commit changes**.
5. **رفع باقي ملفات المشروع:**
   - فعّل خيار **الموقع الإلكتروني المخصّص لسطح المكتب (Desktop site)** من قائمة Chrome.
   - اضغط **Add file** ثم **Upload files**.
   - **الأفضل:** ارفع الملفات على دفعات صغيرة (مثلاً ملفات الجذر أولاً، ثم `src/`، ثم `public/`، ثم `android/` مع الانتباه لتجاوز 100 ملف في المرة الواحدة، لأن GitHub يقبل حتى 100 ملف لكل عملية رفع عبر الويب).
   - تأكد من رفع الملفات المخفية المهمة أيضاً: `.gitignore` و `.env.example` (يمكن إنشاؤها بـ **Create new file** إن لم تظهر).
   - بعد كل دفعة اضغط **Commit changes**.

### الطريقة الأسرع والأضمن من الهاتف (تطبيق GitHub أو Termux)
إذا كان لديك تطبيق **Termux** على Android وتريد رفع المشروع كاملاً دفعة واحدة بدون فقدان أي ملف مخفي:
```bash
pkg install git unzip -y
mkdir -p ~/yalitrade && cd ~/yalitrade
unzip /sdcard/Download/YALITRADE-github-ready.zip
git init -b main
git remote add origin https://github.com/kgsuk7979-prog/YALITRADE.git
git add .
git commit -m "Initial YALITRADE Android & GitHub Actions setup"
git push -u origin main
```
*(عند طلب كلمة المرور، استخدم GitHub Personal Access Token بدلاً من كلمة مرور الحساب، أو سجّل الدخول عبر `gh auth login`).*

---

## استخراج ملف APK تلقائياً من GitHub Actions

1. بعد اكتمال رفع الملفات، افتح المستودع على GitHub ثم افتح تبويب **Actions**.
2. اختر سير العمل: **Build YALITRADE Android APK & AAB**.
3. إذا لم يبدأ تلقائياً، اضغط **Run workflow** ثم اختر الفرع (`main` أو `master`) واضغط **Run workflow**.
4. انتظر حتى تظهر علامة الصح الخضراء (عادةً 4–7 دقائق).
5. انزل إلى قسم **Artifacts** في أسفل الصفحة.
6. اضغط على **`yalitrade-debug-apk`** لتنزيل الملف المضغوط، ثم فك ضغطه على هاتفك لتحصل على:
   `app-debug.apk`
7. يتوفر أيضاً ملف `yalitrade-release-aab` عند نجاح بناء الحزمة المخصصة للنشر على متجر Google Play.

---

## تثبيت ملف APK على هاتف Android

1. افتح ملف `app-debug.apk` من مدير الملفات على هاتفك.
2. إذا طُلب منك، فعّل خيار **السماح بالتثبيت من هذا المصدر (Install unknown apps)**.
3. اضغط **تثبيت (Install)** ثم افتح تطبيق **YALITRADE**.

---

## البناء المحلي عبر Android Studio (اختياري)

```bash
npm install --legacy-peer-deps
npm run android:sync
npm run android:open
```
ثم من Android Studio اختر: `Build > Build Bundle(s) / APK(s) > Build APK(s)`.

---

## ملاحظات الأمان و Google Sign-In

- **لا توجد أسرار خاصة أو كلمات مرور** داخل المشروع أو ملف ZIP.
- ملف `firebase-applet-config.json` يحتوي على إعدادات عميل Firebase العامة فقط (وهي آمنة للتضمين داخل تطبيقات الويب وAndroid وتعمل مع قواعد `firestore.rules`).
- لتشغيل **تسجيل الدخول بحساب Google** بسلاسة تامة داخل ملف APK الأصلي (لأن WebView قد يحجب النوافذ المنبثقة `signInWithPopup`):
  1. أضف تطبيق Android في **Firebase Console** بمعرّف الحزمة `com.yalitrade.app`.
  2. أضف بصمتَي **SHA-1** و **SHA-256** في إعدادات التطبيق بـ Firebase.
  3. حمّل ملف `google-services.json` وضعه داخل `android/app/` (مملوك لبيئتك ومُهيّأ تلقائياً في `android/app/build.gradle`).
  4. يمكنك مستقبلاً إضافة `@capacitor-firebase/authentication` أو استخدام **TWA (Bubblewrap)** لتجربة تسجيل دخول أصلية بالكامل.
