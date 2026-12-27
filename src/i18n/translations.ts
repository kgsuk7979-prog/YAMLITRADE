import { LanguageCode, LanguageOption } from '../types';

export const LANGUAGES: LanguageOption[] = [
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl' },
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', dir: 'ltr' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', dir: 'ltr' },
  { code: 'tr', nativeName: 'Türkçe', englishName: 'Turkish', dir: 'ltr' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', dir: 'ltr' },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', dir: 'rtl' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', dir: 'ltr' },
  { code: 'zh', nativeName: '中文', englishName: 'Chinese', dir: 'ltr' },
];

export interface TranslationStrings {
  appTagline: string;
  navFeed: string;
  navReels: string;
  navSearch: string;
  navCreate: string;
  navMessages: string;
  navNotifications: string;
  navProfile: string;
  signIn: string;
  signUp: string;
  signOut: string;
  authPromptTitle: string;
  authPromptDesc: string;
  email: string;
  password: string;
  displayName: string;
  username: string;
  createAccount: string;
  welcomeBack: string;
  alreadyHaveAccount: string;
  needAccount: string;
  quickContinueDemo: string;
  authErrorInvalid: string;
  authErrorExists: string;
  authErrorShort: string;
  feedForYou: string;
  feedFollowing: string;
  emptyFollowing: string;
  suggestedCreators: string;
  follow: string;
  following: string;
  like: string;
  comment: string;
  share: string;
  save: string;
  saved: string;
  writeComment: string;
  postComment: string;
  noComments: string;
  commentsTitle: string;
  views: string;
  shares: string;
  sponsored: string;
  hideAd: string;
  shareCopied: string;
  shareSentToDm: string;
  shareViaMessage: string;
  copyLink: string;
  createTitle: string;
  formatPhoto: string;
  formatVideo: string;
  formatReel: string;
  selectMedia: string;
  changeMedia: string;
  captionPlaceholder: string;
  tagsPlaceholder: string;
  locationPlaceholder: string;
  audioPlaceholder: string;
  allowCommentsLabel: string;
  publish: string;
  publishing: string;
  mediaRequired: string;
  publishedSuccess: string;
  searchPlaceholder: string;
  searchUsers: string;
  searchPosts: string;
  searchTags: string;
  trendingTopics: string;
  noResults: string;
  messagesTitle: string;
  selectConversation: string;
  newConversation: string;
  typeMessage: string;
  send: string;
  noConversations: string;
  messagingBlockedByPrivacy: string;
  notificationsTitle: string;
  markAllRead: string;
  noNotifications: string;
  notifLiked: string;
  notifCommented: string;
  notifFollowed: string;
  notifMessaged: string;
  notifShared: string;
  profilePosts: string;
  profileReels: string;
  profileSaved: string;
  followers: string;
  followingCount: string;
  editProfile: string;
  changeAvatar: string;
  bio: string;
  location: string;
  website: string;
  saveChanges: string;
  cancel: string;
  deletePost: string;
  messageUser: string;
  privacySettings: string;
  privateAccount: string;
  privateAccountDesc: string;
  allowMessagesLabel: string;
  msgEveryone: string;
  msgFollowing: string;
  msgNobody: string;
  showInSearch: string;
  personalizedAds: string;
  personalizedAdsDesc: string;
  monetizationTitle: string;
  monetizationDesc: string;
  estimatedBalance: string;
  monthlyImpressions: string;
  revenueShare: string;
  enrolledStatus: string;
  notEnrolledStatus: string;
  enableMonetization: string;
  adNetworkSlotTitle: string;
  languageLabel: string;
  localStorageNotice: string;
  continueWithGoogle: string;
  firebaseConnectedNote: string;
  orMediaUrl: string;
  mediaUrlPlaceholder: string;
  justNow: string;
  minutesAgo: string;
  hoursAgo: string;
  daysAgo: string;
  playPause: string;
  muteUnmute: string;
  close: string;
  back: string;
  privateContentNote: string;
}

const en: TranslationStrings = {
  appTagline: 'Global social network for creators, visual stories, and direct conversation.',
  navFeed: 'Feed',
  navReels: 'Reels',
  navSearch: 'Search',
  navCreate: 'Create',
  navMessages: 'Messages',
  navNotifications: 'Alerts',
  navProfile: 'Profile',
  signIn: 'Sign in',
  signUp: 'Create account',
  signOut: 'Sign out',
  authPromptTitle: 'Join YALITRADE',
  authPromptDesc: 'Sign in to publish photos and videos, follow creators, like, comment, and send private messages.',
  email: 'Email address',
  password: 'Password',
  displayName: 'Full name',
  username: 'Username',
  createAccount: 'Create account',
  welcomeBack: 'Welcome back',
  alreadyHaveAccount: 'Already have an account?',
  needAccount: 'New to YALITRADE?',
  quickContinueDemo: 'Continue as guest creator',
  authErrorInvalid: 'Invalid email or password.',
  authErrorExists: 'An account with this email or username already exists.',
  authErrorShort: 'Please fill in all fields (password min. 6 characters).',
  feedForYou: 'For you',
  feedFollowing: 'Following',
  emptyFollowing: 'Follow creators to see their latest posts in this stream.',
  suggestedCreators: 'Suggested creators',
  follow: 'Follow',
  following: 'Following',
  like: 'Like',
  comment: 'Comment',
  share: 'Share',
  save: 'Save',
  saved: 'Saved',
  writeComment: 'Write a comment...',
  postComment: 'Post',
  noComments: 'No comments yet. Start the conversation.',
  commentsTitle: 'Comments',
  views: 'views',
  shares: 'shares',
  sponsored: 'Sponsored',
  hideAd: 'Hide',
  shareCopied: 'Post link copied.',
  shareSentToDm: 'Shared in direct messages.',
  shareViaMessage: 'Send in message',
  copyLink: 'Copy link',
  createTitle: 'Create post',
  formatPhoto: 'Photo',
  formatVideo: 'Video',
  formatReel: 'Short reel',
  selectMedia: 'Choose a photo or video from your device',
  changeMedia: 'Replace media',
  captionPlaceholder: 'Share the story behind this moment...',
  tagsPlaceholder: 'Tags separated by commas (e.g. travel, design)',
  locationPlaceholder: 'Location (optional)',
  audioPlaceholder: 'Audio label (optional)',
  allowCommentsLabel: 'Allow comments',
  publish: 'Publish',
  publishing: 'Publishing...',
  mediaRequired: 'Please select a photo or video first.',
  publishedSuccess: 'Published to YALITRADE.',
  searchPlaceholder: 'Search people, posts, or topics...',
  searchUsers: 'People',
  searchPosts: 'Posts',
  searchTags: 'Topics',
  trendingTopics: 'Trending topics',
  noResults: 'No matching results found.',
  messagesTitle: 'Messages',
  selectConversation: 'Select a conversation or start a new chat.',
  newConversation: 'New message',
  typeMessage: 'Write a message...',
  send: 'Send',
  noConversations: 'No conversations yet. Message a creator from their profile.',
  messagingBlockedByPrivacy: 'This user restricts direct messages.',
  notificationsTitle: 'Notifications',
  markAllRead: 'Mark all read',
  noNotifications: 'You are all caught up.',
  notifLiked: 'liked your post',
  notifCommented: 'commented on your post',
  notifFollowed: 'started following you',
  notifMessaged: 'sent you a message',
  notifShared: 'shared your post',
  profilePosts: 'Posts',
  profileReels: 'Reels',
  profileSaved: 'Saved',
  followers: 'Followers',
  followingCount: 'Following',
  editProfile: 'Edit profile',
  changeAvatar: 'Change photo',
  bio: 'Bio',
  location: 'Location',
  website: 'Website',
  saveChanges: 'Save changes',
  cancel: 'Cancel',
  deletePost: 'Delete post',
  messageUser: 'Message',
  privacySettings: 'Privacy & safety',
  privateAccount: 'Private account',
  privateAccountDesc: 'Only approved followers can view your posts.',
  allowMessagesLabel: 'Who can message you',
  msgEveryone: 'Everyone',
  msgFollowing: 'People you follow',
  msgNobody: 'No one',
  showInSearch: 'Appear in global search',
  personalizedAds: 'Personalized ads',
  personalizedAdsDesc: 'Allow relevant sponsored placements based on activity.',
  monetizationTitle: 'Ad monetization readiness',
  monetizationDesc: 'Ad slots are integrated across the feed, reels, and sidebar for future campaign partners.',
  estimatedBalance: 'Est. balance',
  monthlyImpressions: 'Monthly impressions',
  revenueShare: 'Creator share',
  enrolledStatus: 'Ready for campaigns',
  notEnrolledStatus: 'Not enrolled',
  enableMonetization: 'Enable creator ads',
  adNetworkSlotTitle: 'Partner ad placement',
  languageLabel: 'Language',
  localStorageNotice: 'Connected to Firebase Authentication and Cloud Firestore.',
  continueWithGoogle: 'Continue with Google',
  firebaseConnectedNote: 'Protected with Firebase Authentication and Firestore security rules.',
  orMediaUrl: 'Or paste an image/video URL (https://)',
  mediaUrlPlaceholder: 'https://example.com/photo.jpg',
  justNow: 'Just now',
  minutesAgo: 'm',
  hoursAgo: 'h',
  daysAgo: 'd',
  playPause: 'Play or pause',
  muteUnmute: 'Mute or unmute',
  close: 'Close',
  back: 'Back',
  privateContentNote: 'This account is private.',
};

const ar: TranslationStrings = {
  appTagline: 'منصة تواصل اجتماعي عالمية لصنّاع المحتوى والقصص البصرية والرسائل الخاصة.',
  navFeed: 'الرئيسية',
  navReels: 'ريلز',
  navSearch: 'بحث',
  navCreate: 'نشر',
  navMessages: 'الرسائل',
  navNotifications: 'الإشعارات',
  navProfile: 'حسابي',
  signIn: 'تسجيل الدخول',
  signUp: 'إنشاء حساب',
  signOut: 'تسجيل الخروج',
  authPromptTitle: 'انضم إلى YALITRADE',
  authPromptDesc: 'سجّل الدخول لنشر الصور والفيديوهات القصيرة، متابعة المبدعين، التفاعل، وإرسال الرسائل الخاصة.',
  email: 'البريد الإلكتروني',
  password: 'كلمة المرور',
  displayName: 'الاسم الكامل',
  username: 'اسم المستخدم',
  createAccount: 'إنشاء حساب',
  welcomeBack: 'مرحباً بعودتك',
  alreadyHaveAccount: 'لديك حساب بالفعل؟',
  needAccount: 'مستخدم جديد؟',
  quickContinueDemo: 'الدخول السريع بحساب تجريبي',
  authErrorInvalid: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  authErrorExists: 'يوجد حساب مسجّل بهذا البريد أو اسم المستخدم.',
  authErrorShort: 'يرجى تعبئة جميع الحقول (كلمة المرور 6 أحرف على الأقل).',
  feedForYou: 'لك',
  feedFollowing: 'المتابَعون',
  emptyFollowing: 'تابع صنّاع المحتوى لتظهر أحدث منشوراتهم هنا.',
  suggestedCreators: 'حسابات مقترحة',
  follow: 'متابعة',
  following: 'تتابعه',
  like: 'إعجاب',
  comment: 'تعليق',
  share: 'مشاركة',
  save: 'حفظ',
  saved: 'محفوظ',
  writeComment: 'اكتب تعليقاً...',
  postComment: 'إرسال',
  noComments: 'لا توجد تعليقات بعد. كن أول من يشارك رأيه.',
  commentsTitle: 'التعليقات',
  views: 'مشاهدة',
  shares: 'مشاركة',
  sponsored: 'محتوى مموّل',
  hideAd: 'إخفاء',
  shareCopied: 'تم نسخ رابط المنشور.',
  shareSentToDm: 'تمت مشاركة المنشور في الرسائل الخاصة.',
  shareViaMessage: 'إرسال في رسالة خاصة',
  copyLink: 'نسخ الرابط',
  createTitle: 'نشر محتوى جديد',
  formatPhoto: 'صورة',
  formatVideo: 'فيديو',
  formatReel: 'فيديو قصير',
  selectMedia: 'اختر صورة أو فيديو من جهازك',
  changeMedia: 'تغيير الملف',
  captionPlaceholder: 'اكتب وصفاً يروي قصة هذه اللحظة...',
  tagsPlaceholder: 'وسوم مفصولة بفاصلة (مثال: سفر، تصوير، تصميم)',
  locationPlaceholder: 'الموقع (اختياري)',
  audioPlaceholder: 'اسم الصوت (اختياري)',
  allowCommentsLabel: 'السماح بالتعليقات',
  publish: 'نشر الآن',
  publishing: 'جارٍ النشر...',
  mediaRequired: 'يرجى اختيار صورة أو فيديو أولاً.',
  publishedSuccess: 'تم نشر المحتوى بنجاح على YALITRADE.',
  searchPlaceholder: 'ابحث عن أشخاص أو منشورات أو وسوم...',
  searchUsers: 'الأشخاص',
  searchPosts: 'المنشورات',
  searchTags: 'المواضيع',
  trendingTopics: 'الأكثر تداولاً',
  noResults: 'لم يتم العثور على نتائج مطابقة.',
  messagesTitle: 'الرسائل الخاصة',
  selectConversation: 'اختر محادثة أو ابدأ رسالة جديدة.',
  newConversation: 'رسالة جديدة',
  typeMessage: 'اكتب رسالتك...',
  send: 'إرسال',
  noConversations: 'لا توجد محادثات بعد. يمكنك مراسلة أي حساب من صفحته الشخصية.',
  messagingBlockedByPrivacy: 'هذا المستخدم يقيّد استقبال الرسائل الخاصة.',
  notificationsTitle: 'الإشعارات',
  markAllRead: 'تحديد الكل كمقروء',
  noNotifications: 'لا توجد إشعارات جديدة حالياً.',
  notifLiked: 'أعجب بمنشورك',
  notifCommented: 'علّق على منشورك',
  notifFollowed: 'بدأ بمتابعتك',
  notifMessaged: 'أرسل لك رسالة خاصة',
  notifShared: 'شارك منشورك',
  profilePosts: 'المنشورات',
  profileReels: 'ريلز',
  profileSaved: 'المحفوظات',
  followers: 'متابع',
  followingCount: 'يتابع',
  editProfile: 'تعديل الملف',
  changeAvatar: 'تغيير الصورة',
  bio: 'النبذة التعريفية',
  location: 'الموقع',
  website: 'الموقع الإلكتروني',
  saveChanges: 'حفظ التغييرات',
  cancel: 'إلغاء',
  deletePost: 'حذف المنشور',
  messageUser: 'مراسلة',
  privacySettings: 'الخصوصية والأمان',
  privateAccount: 'حساب خاص',
  privateAccountDesc: 'لن يتمكن غير المتابعين من مشاهدة منشوراتك.',
  allowMessagesLabel: 'من يمكنه مراسلتك',
  msgEveryone: 'الجميع',
  msgFollowing: 'من أتابعهم فقط',
  msgNobody: 'لا أحد',
  showInSearch: 'الظهور في نتائج البحث العالمية',
  personalizedAds: 'الإعلانات المخصّصة',
  personalizedAdsDesc: 'السماح بعرض مساحات إعلانية متوافقة مع اهتماماتك.',
  monetizationTitle: 'جاهزية تحقيق الدخل والإعلانات',
  monetizationDesc: 'تم تجهيز مساحات إعلانية مرنة داخل الخلاصة ومقاطع الفيديو القصيرة والشريط الجانبي للربط المستقبلي.',
  estimatedBalance: 'الرصيد التقديري',
  monthlyImpressions: 'مشاهدات الشهر',
  revenueShare: 'حصة المبدع',
  enrolledStatus: 'جاهز للحملات',
  notEnrolledStatus: 'غير مفعّل',
  enableMonetization: 'تفعيل برنامج الإعلانات',
  adNetworkSlotTitle: 'مساحة إعلانية للشركاء',
  languageLabel: 'اللغة',
  localStorageNotice: 'متصل بمصادقة Firebase وقاعدة بيانات Firestore السحابية.',
  continueWithGoogle: 'المتابعة باستخدام Google',
  firebaseConnectedNote: 'محمي عبر مصادقة Firebase وقواعد أمان Firestore.',
  orMediaUrl: 'أو الصق رابط صورة/فيديو مباشر (https://)',
  mediaUrlPlaceholder: 'https://example.com/photo.jpg',
  justNow: 'الآن',
  minutesAgo: 'د',
  hoursAgo: 'س',
  daysAgo: 'ي',
  playPause: 'تشغيل أو إيقاف',
  muteUnmute: 'كتم أو تشغيل الصوت',
  close: 'إغلاق',
  back: 'رجوع',
  privateContentNote: 'هذا الحساب خاص.',
};

const fr: TranslationStrings = {
  ...en,
  navFeed: 'Accueil',
  navReels: 'Reels',
  navSearch: 'Recherche',
  navCreate: 'Publier',
  navMessages: 'Messages',
  navNotifications: 'Alertes',
  navProfile: 'Profil',
  signIn: 'Connexion',
  signUp: 'Créer un compte',
  signOut: 'Déconnexion',
  feedForYou: 'Pour vous',
  feedFollowing: 'Abonnements',
  follow: 'Suivre',
  following: 'Abonné',
  like: 'J’aime',
  comment: 'Commenter',
  share: 'Partager',
  save: 'Enregistrer',
  saved: 'Enregistré',
  sponsored: 'Sponsorisé',
  publish: 'Publier',
  searchPlaceholder: 'Rechercher des profils, publications ou thèmes...',
  messagesTitle: 'Messages privés',
  notificationsTitle: 'Notifications',
  editProfile: 'Modifier le profil',
  privacySettings: 'Confidentialité',
  languageLabel: 'Langue',
  cancel: 'Annuler',
  saveChanges: 'Enregistrer',
};

const es: TranslationStrings = {
  ...en,
  navFeed: 'Inicio',
  navReels: 'Reels',
  navSearch: 'Buscar',
  navCreate: 'Crear',
  navMessages: 'Mensajes',
  navNotifications: 'Alertas',
  navProfile: 'Perfil',
  signIn: 'Iniciar sesión',
  signUp: 'Registrarse',
  signOut: 'Cerrar sesión',
  feedForYou: 'Para ti',
  feedFollowing: 'Siguiendo',
  follow: 'Seguir',
  following: 'Siguiendo',
  like: 'Me gusta',
  comment: 'Comentar',
  share: 'Compartir',
  save: 'Guardar',
  saved: 'Guardado',
  sponsored: 'Patrocinado',
  publish: 'Publicar',
  searchPlaceholder: 'Buscar personas, publicaciones o temas...',
  messagesTitle: 'Mensajes privados',
  notificationsTitle: 'Notificaciones',
  editProfile: 'Editar perfil',
  privacySettings: 'Privacidad',
  languageLabel: 'Idioma',
  cancel: 'Cancelar',
  saveChanges: 'Guardar',
};

const tr: TranslationStrings = {
  ...en,
  navFeed: 'Akış',
  navReels: 'Reels',
  navSearch: 'Ara',
  navCreate: 'Oluştur',
  navMessages: 'Mesajlar',
  navNotifications: 'Bildirimler',
  navProfile: 'Profil',
  signIn: 'Giriş yap',
  signUp: 'Kayıt ol',
  signOut: 'Çıkış yap',
  feedForYou: 'Senin için',
  feedFollowing: 'Takip edilen',
  follow: 'Takip et',
  following: 'Takip ediliyor',
  like: 'Beğen',
  comment: 'Yorum',
  share: 'Paylaş',
  save: 'Kaydet',
  saved: 'Kaydedildi',
  sponsored: 'Sponsorlu',
  publish: 'Yayınla',
  searchPlaceholder: 'Kişi, gönderi veya konu ara...',
  messagesTitle: 'Özel Mesajlar',
  notificationsTitle: 'Bildirimler',
  editProfile: 'Profili düzenle',
  privacySettings: 'Gizlilik',
  languageLabel: 'Dil',
  cancel: 'İptal',
  saveChanges: 'Kaydet',
};

const de: TranslationStrings = {
  ...en,
  navFeed: 'Feed',
  navReels: 'Reels',
  navSearch: 'Suche',
  navCreate: 'Erstellen',
  navMessages: 'Nachrichten',
  navNotifications: 'Hinweise',
  navProfile: 'Profil',
  signIn: 'Anmelden',
  signUp: 'Konto erstellen',
  signOut: 'Abmelden',
  feedForYou: 'Für dich',
  feedFollowing: 'Folge ich',
  follow: 'Folgen',
  following: 'Gefolgt',
  like: 'Gefällt mir',
  comment: 'Kommentieren',
  share: 'Teilen',
  save: 'Speichern',
  saved: 'Gespeichert',
  sponsored: 'Gesponsert',
  publish: 'Veröffentlichen',
  searchPlaceholder: 'Personen, Beiträge oder Themen suchen...',
  messagesTitle: 'Nachrichten',
  notificationsTitle: 'Benachrichtigungen',
  editProfile: 'Profil bearbeiten',
  privacySettings: 'Datenschutz',
  languageLabel: 'Sprache',
  cancel: 'Abbrechen',
  saveChanges: 'Speichern',
};

const ur: TranslationStrings = {
  ...en,
  navFeed: 'فیڈ',
  navReels: 'ریلز',
  navSearch: 'تلاش',
  navCreate: 'نئی پوسٹ',
  navMessages: 'پیغامات',
  navNotifications: 'اطلاعات',
  navProfile: 'پروفائل',
  signIn: 'سائن ان',
  signUp: 'اکاؤنٹ بنائیں',
  signOut: 'لاگ آؤٹ',
  feedForYou: 'آپ کے لیے',
  feedFollowing: 'فالو کردہ',
  follow: 'فالو کریں',
  following: 'فالو کر رہے ہیں',
  like: 'پسند',
  comment: 'تبصرہ',
  share: 'شیئر',
  save: 'محفوظ',
  saved: 'محفوظ شدہ',
  sponsored: 'اسپانسرڈ',
  publish: 'شائع کریں',
  searchPlaceholder: 'افراد، پوسٹس یا موضوعات تلاش کریں...',
  messagesTitle: 'نجی پیغامات',
  notificationsTitle: 'اطلاعات',
  editProfile: 'پروفائل میں ترمیم',
  privacySettings: 'پرائیویسی',
  languageLabel: 'زبان',
  cancel: 'منسوخ',
  saveChanges: 'محفوظ کریں',
};

const hi: TranslationStrings = {
  ...en,
  navFeed: 'फ़ीड',
  navReels: 'रील्स',
  navSearch: 'खोजें',
  navCreate: 'बनाएँ',
  navMessages: 'संदेश',
  navNotifications: 'सूचनाएँ',
  navProfile: 'प्रोफ़ाइल',
  signIn: 'साइन इन',
  signUp: 'खाता बनाएँ',
  signOut: 'साइन आउट',
  feedForYou: 'आपके लिए',
  feedFollowing: 'फ़ॉलोइंग',
  follow: 'फ़ॉलो करें',
  following: 'फ़ॉलो किया',
  like: 'पसंद',
  comment: 'टिप्पणी',
  share: 'शेयर',
  save: 'सहेजें',
  saved: 'सहेजा गया',
  sponsored: 'प्रायोजित',
  publish: 'प्रकाशित करें',
  searchPlaceholder: 'लोग, पोस्ट या विषय खोजें...',
  messagesTitle: 'निजी संदेश',
  notificationsTitle: 'सूचनाएँ',
  editProfile: 'प्रोफ़ाइल संपादित करें',
  privacySettings: 'गोपनीयता',
  languageLabel: 'भाषा',
  cancel: 'रद्द करें',
  saveChanges: 'सहेजें',
};

const zh: TranslationStrings = {
  ...en,
  navFeed: '动态',
  navReels: '短视频',
  navSearch: '搜索',
  navCreate: '发布',
  navMessages: '私信',
  navNotifications: '通知',
  navProfile: '主页',
  signIn: '登录',
  signUp: '注册',
  signOut: '退出',
  feedForYou: '推荐',
  feedFollowing: '关注',
  follow: '关注',
  following: '已关注',
  like: '点赞',
  comment: '评论',
  share: '分享',
  save: '收藏',
  saved: '已收藏',
  sponsored: '赞助内容',
  publish: '发布',
  searchPlaceholder: '搜索用户、帖子或话题...',
  messagesTitle: '私信',
  notificationsTitle: '通知',
  editProfile: '编辑主页',
  privacySettings: '隐私设置',
  languageLabel: '语言',
  cancel: '取消',
  saveChanges: '保存',
};

export const TRANSLATIONS: Record<LanguageCode, TranslationStrings> = {
  ar,
  en,
  fr,
  es,
  tr,
  de,
  ur,
  hi,
  zh,
};

export function getLanguageDir(code: LanguageCode): 'rtl' | 'ltr' {
  return LANGUAGES.find((l) => l.code === code)?.dir ?? 'rtl';
}

export function formatRelativeTime(timestamp: number, t: TranslationStrings): string {
  const diffSec = Math.max(1, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return t.justNow;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}${t.minutesAgo}`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}${t.hoursAgo}`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}${t.daysAgo}`;
}

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(num);
}
