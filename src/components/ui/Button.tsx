import { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "warning";
type Size = "sm" | "md" | "lg";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

const variantStyles: Record<Variant, string> = {
  primary:
    "bg-blue-600 text-white border-transparent hover:bg-blue-700 active:bg-blue-800 focus-visible:ring-blue-600",
  secondary:
    "bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200 active:bg-slate-300 focus-visible:ring-slate-500",
  ghost:
    "bg-transparent text-slate-700 border-slate-300 hover:bg-slate-100 active:bg-slate-200 focus-visible:ring-slate-500",
  danger:
    "bg-red-600 text-white border-transparent hover:bg-red-700 active:bg-red-800 focus-visible:ring-red-600",
  warning:
    "bg-amber-500 text-slate-950 border-transparent hover:bg-amber-600 active:bg-amber-700 focus-visible:ring-amber-500",
};

const sizeStyles: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-2.5 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...rest
}: Props) {
  return (
    <button
      className={`
        inline-flex items-center justify-center gap-2
        rounded-sm border font-medium shadow-none
        transition-colors duration-150
        focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
        disabled:pointer-events-none disabled:opacity-50
        select-none cursor-pointer
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${className}
      `}
      {...rest}
    />
  );
}
