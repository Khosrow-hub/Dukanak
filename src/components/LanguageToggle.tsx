
import { useTranslation } from 'react-i18next'

export default function LanguageToggle() {
  const { i18n } = useTranslation()

  const change = (lng: string) => {
    i18n.changeLanguage(lng)
  }

  return (
    <div className="flex gap-1 text-xs">
      <button
        onClick={() => change('fa')}
        className={`px-2 py-1 rounded ${i18n.language === 'fa' ? 'bg-lime-soft text-ink-dark' : 'bg-slate-mid text-lime-pale'}`}
      >
        دری
      </button>
      <button
        onClick={() => change('ps')}
        className={`px-2 py-1 rounded ${i18n.language === 'ps' ? 'bg-lime-soft text-ink-dark' : 'bg-slate-mid text-lime-pale'}`}
      >
        پښتو
      </button>
    </div>
  )
}