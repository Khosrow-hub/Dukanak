import { InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, className = '', ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1 w-full">
        <label className="text-xs font-medium opacity-80">{label}</label>
        <input
          ref={ref}
          className={`w-full px-3 py-2.5 rounded-xl border-2 border-slate-mid/25 bg-white dark:bg-slate-mid text-slate-mid dark:text-lime-pale placeholder:opacity-40 focus:outline-none focus:border-lime-soft focus:ring-2 focus:ring-lime-soft/40 ${className}`}
          {...props}
        />
      </div>
    )
  }
)
Input.displayName = 'Input'