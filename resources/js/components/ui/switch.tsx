import * as React from "react"
import { cn } from "@/lib/utils"

interface SwitchProps extends React.InputHTMLAttributes<HTMLInputElement> {
    checked?: boolean
    onCheckedChange?: (checked: boolean) => void
}

const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
    ({ className, checked, onCheckedChange, ...props }, ref) => {
        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            onCheckedChange?.(e.target.checked)
        }

        return (
            <label className="relative inline-flex items-center cursor-pointer">
                <input
                    ref={ref}
                    type="checkbox"
                    className="sr-only peer"
                    checked={checked}
                    onChange={handleChange}
                    {...props}
                />
                <div className={cn(
                    "w-9 h-5 bg-slate-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-slate-200 dark:peer-focus:ring-slate-700 rounded-full peer dark:bg-slate-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-slate-600",
                    "peer-checked:bg-emerald-500",
                    className
                )} />
            </label>
        )
    }
)
Switch.displayName = "Switch"

export { Switch }
