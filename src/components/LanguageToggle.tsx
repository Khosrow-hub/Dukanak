import { useTranslation } from 'react-i18next'

export default function LanguageToggle() {
  const { i18n } = useTranslation()

  const change = (lng: string) => {
    i18n.changeLanguage(lng)
  }

  const base = 'px-2 py-1 rounded text-xs'
  const active = 'bg-lime-soft text-ink-dark'
  const inactive = 'bg-slate-mid/40 text-lime-pale'

  return (
    <div className="flex gap-1">
      <button
        onClick={() => change('en')}
        className={`${base} ${i18n.language === 'en' ? active : inactive}`}
      >
        EN
      </button>
      <button
        onClick={() => change('fa')}
        className={`${base} ${i18n.language === 'fa' ? active : inactive}`}
      >
        دری
      </button>
      <button
        onClick={() => change('ps')}
        className={`${base} ${i18n.language === 'ps' ? active : inactive}`}
      >
        پښتو
      </button>
    </div>
  )
}