export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md border border-slate-300 bg-white p-8">
        {children}
      </div>
    </div>
  );
}
