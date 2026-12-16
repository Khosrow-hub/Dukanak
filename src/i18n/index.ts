
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import fa from './fa.json'
import ps from './ps.json'

const setDirection = (lng: string) => {
  const dir = lng === 'en' ? 'ltr' : 'rtl'
  document.documentElement.setAttribute('dir', dir)
  document.documentElement.setAttribute('lang', lng)
}

i18n.on('languageChanged', setDirection)

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: {
          welcome: 'Welcome to Dukanak'
        }
      },
      fa: { translation: fa },
      ps: { translation: ps }
    },
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  })

setDirection(i18n.language)

export default i18n