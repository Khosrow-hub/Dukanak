export const translations = {
  dr: {
    'common.brand': 'Dukanak',
    'common.welcome': 'خوش آمدید',
    'common.comingSoon': 'به زودی',
    'nav.dashboard': 'داشبورد',
    'nav.products': 'محصولات',
    'nav.store': 'فروشگاه',
    'nav.settings': 'تنظیمات',
    'page.dashboard': 'داشبورد',
    'page.products': 'محصولات',
    'page.settings': 'تنظیمات فروشگاه',
    'page.login': 'وارد شوید',
    'page.register': 'ثبت نام',
    'page.storefront': 'صفحه فروشگاه',
    'page.checkout': 'تکمیل سفارش',
    'auth.email': 'ایمیل',
    'auth.password': 'رمز عبور',
    'auth.shopName': 'نام فروشگاه',
    'auth.login': 'وارد شوید',
    'auth.register': 'ثبت نام',
    'auth.logout': 'خروج',
    'auth.loading': 'در حال پردازش',
    'auth.noAccount': 'حساب کاربری ندارید؟',
    'auth.hasAccount': 'قبلا ثبت نام کرده اید؟',
    'auth.error': 'خطا در اتصال',
    'lang.dr': 'دری',
    'lang.ps': 'پښتو'
  },
  ps: {
    'common.brand': 'Dukanak',
    'common.welcome': 'ښه راغلاست',
    'common.comingSoon': 'ژر راځي',
    'nav.dashboard': 'ډشبورډ',
    'nav.products': 'اجناس',
    'nav.store': 'پلورنځی',
    'nav.settings': 'تنظیمات',
    'page.dashboard': 'ډشبورډ',
    'page.products': 'اجناس',
    'page.settings': 'د پلورنځي تنظیمات',
    'page.login': 'ننوتل',
    'page.register': 'نوم لیکنه',
    'page.storefront': 'د پلورنځي پاڼه',
    'page.checkout': 'د سفارش بشپړول',
    'auth.email': 'بریښنالیک',
    'auth.password': 'پټنوم',
    'auth.shopName': 'د پلورنځي نوم',
    'auth.login': 'ننوتل',
    'auth.register': 'نوم لیکنه',
    'auth.logout': 'وتل',
    'auth.loading': 'منتظر اوسئ',
    'auth.noAccount': 'حساب نلرئ؟',
    'auth.hasAccount': 'مخکې نوم لیکنه کړې؟',
    'auth.error': 'د نښلولو تېروتنه',
    'lang.dr': 'دری',
    'lang.ps': 'پښتو'
  }
}

export const defaultLang = 'dr'

export function t(key, lang = defaultLang) {
  const dict = translations[lang] || translations[defaultLang]
  return dict[key] || key
}