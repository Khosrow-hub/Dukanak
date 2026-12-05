import { useShop } from '../context/ShopContext'
import { t } from '../i18n'

export default function LanguageToggle() {
  const { lang, setLang } = useShop()
  return (
    <button
      onClick={() => setLang(lang === 'dr' ? 'ps' : 'dr')}
      className="px-3 py-1 text-xs font-bold rounded-full bg-slate/10 dark:bg-mint/10 text-slate dark:text-mint transition-colors"
    >
      {lang === 'dr' ? t('lang.ps') : t('lang.dr')}
    </button>
  )
}