import { InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, className = '', ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1 w-full">
        <label className="text-sm font-medium">{label}</label>
        <input
          ref={ref}
          className={`w-full px-4 py-2 rounded-lg border border-slate-mid/20 focus:outline-none focus:ring-2 focus:ring-lime-soft bg-white dark:bg-ink-dark ${className}`}
          {...props}
        />
      </div>
    )
  }
)
Input.displayName = 'Input'