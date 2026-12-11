"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

type NavItem = {
  label: string;
  href: string;
};

type Props = {
  title: string;
  items: NavItem[];
  userName?: string;
};

export function Navbar({ title, items, userName }: Props) {
    const router = useRouter();

    const handleLogout = async () => {
        const res = await fetch("/api/auth/logout", {
            method: "POST",
        })
        const data = await res.json();
        if(!data.ok) return;
        router.push("/");
        router.refresh();
    }

  const pathname = usePathname();

  return (
    <header className="border-b border-slate-300 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-base font-bold tracking-tight text-slate-900">
            {title}
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {items.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {userName && <span className="text-xs font-medium text-slate-600">{userName}</span>}
            <Button onClick={handleLogout} variant="ghost" size="sm">
              Logout
            </Button>
        </div>
      </div>
    </header>
  );
}
