import { InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, className = '', ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1 w-full">
        <label className="text-xs font-medium opacity-70">{label}</label>
        <input
          ref={ref}
          className={`w-full px-3 py-2 rounded-xl border border-slate-mid/20 bg-lime-pale/40 dark:bg-slate-mid/30 focus:outline-none focus:ring-2 focus:ring-lime-soft text-slate-mid dark:text-lime-pale placeholder:opacity-40 ${className}`}
          {...props}
        />
      </div>
    )
  }
)
Input.displayName = 'Input'