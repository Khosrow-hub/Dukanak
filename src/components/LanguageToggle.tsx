import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

const languages = [
  { code: 'en', label: 'ENGLISH (EN)' },
  { code: 'fa', label: 'دری (FA)' },
  { code: 'ps', label: 'پښتو (PS)' }
]

export default function LanguageToggle() {
  const { i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const current = languages.find((l) => l.code === i18n.language) || languages[0]
  const shortCode = current.code.toUpperCase()

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded hover:bg-white/10 transition-colors"
      >
        <span>{shortCode}</span>
        <span className={`text-[10px] transition-transform ${open ? 'rotate-180' : ''}`}>▼</span>
      </button>

      {open && (
        <div className="absolute mt-2 w-40 bg-ink-dark text-lime-pale rounded shadow-lg border border-slate-mid/40 z-50 overflow-hidden">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => {
                i18n.changeLanguage(lang.code)
                setOpen(false)
              }}
              className={`w-full text-left px-3 py-2 text-xs transition-colors hover:bg-lime-soft hover:text-ink-dark ${
                i18n.language === lang.code ? 'bg-lime-soft text-ink-dark font-bold' : ''
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}