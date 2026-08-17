'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';

const navItems = [
  { label: 'Visão Geral', href: '/dashboard', adminOnly: true },
  { label: 'Agenda', href: '/agenda' },
  { label: 'Leads', href: '/leads' },
  { label: 'Faturamento', href: '/faturamento', adminOnly: true },
];

export function AppShell({ children, role }: { children: React.ReactNode; role: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  }

  const visibleNav = navItems.filter((item) => !item.adminOnly || role === 'admin');

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r bg-white p-4">
        <h2 className="mb-6 text-xl font-bold">Sorriso Real</h2>
        <nav className="space-y-2">
          {visibleNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded px-3 py-2 ${
                pathname === item.href ? 'bg-slate-100 font-medium' : 'text-slate-600'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-8">
          <Button variant="outline" onClick={handleLogout} className="w-full">
            Sair
          </Button>
        </div>
      </aside>
      <main className="flex-1 bg-slate-50 p-6">{children}</main>
    </div>
  );
}
