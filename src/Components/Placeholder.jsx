import { t } from '../i18n'

export default function Placeholder({ titleKey }) {
  return (
    <div className="mt-10 mx-auto max-w-sm rounded-2xl bg-white dark:bg-slate shadow-sm border border-slate/10 dark:border-mint/10 p-6 text-center">
      <h2 className="text-lg font-bold">{t(titleKey)}</h2>
      <p className="mt-2 text-sm text-slate/60 dark:text-mint/60">{t('common.comingSoon')}</p>
    </div>
  )
}