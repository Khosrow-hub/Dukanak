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
    'page.checkout': 'تکمیل سفارش'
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
    'page.checkout': 'د سفارش بشپړول'
  }
}

export const defaultLang = 'dr'

export function t(key, lang = defaultLang) {
  const dict = translations[lang] || translations[defaultLang]
  return dict[key] || key
}