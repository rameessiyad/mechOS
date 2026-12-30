import * as React from "react"
import { cn } from "cn"

import { PickerInput, type PickerType } from "@/components/ui/picker-input"

const inputClasses = cn(
  "h-10 w-full min-w-0 rounded-lg border border-input bg-field px-3.5 py-1 text-base text-foreground transition-[border-color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground/80 hover:border-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground md:text-sm",
  "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25",
  "aria-invalid:border-destructive aria-invalid:ring-destructive/20"
)

const isPicker = (type: string | undefined): type is PickerType =>
  type === "date" || type === "time" || type === "datetime-local"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  if (isPicker(type)) {
    return (
      <PickerInput
        type={type}
        className={className}
        inputClassName={inputClasses}
        {...props}
      />
    )
  }
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(inputClasses, className)}
      {...props}
    />
  )
}

export { Input }
