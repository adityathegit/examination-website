type Variant = "neutral" | "success" | "warning" | "danger" | "info";

type Props = {
  children: React.ReactNode;
  variant?: Variant;
};

const styles: Record<Variant, string> = {
  neutral: "border-slate-300 bg-slate-100 text-slate-700",
  success: "border-emerald-300 bg-emerald-50 text-emerald-800",
  warning: "border-amber-300 bg-amber-50 text-amber-800",
  danger: "border-red-300 bg-red-50 text-red-800",
  info: "border-blue-300 bg-blue-50 text-blue-800",
};

export function Badge({ children, variant = "neutral" }: Props) {
  return (
    <span className={`inline-block rounded-sm border px-2 py-0.5 text-xs font-medium ${styles[variant]}`}>
      {children}
    </span>
  );
}
