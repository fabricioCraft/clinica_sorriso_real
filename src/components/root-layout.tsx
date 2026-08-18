import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/components/auth-provider';

const navItems = [
  { label: 'Visão Geral', href: '/', adminOnly: true },
  { label: 'Agenda', href: '/agenda' },
  { label: 'Leads', href: '/leads' },
  { label: 'Faturamento', href: '/faturamento', adminOnly: true },
];

export function RootLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const role = (user?.user_metadata?.role as string) ?? 'recepcao';

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    navigate('/login');
  }

  const visibleNav = navItems.filter((item) => !item.adminOnly || role === 'admin');

  if (!user) {
    return <Outlet />;
  }

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r bg-white p-4">
        <h2 className="mb-6 text-xl font-bold">Sorriso Real</h2>
        <nav className="space-y-2">
          {visibleNav.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={`block rounded px-3 py-2 ${
                location.pathname === item.href ? 'bg-slate-100 font-medium' : 'text-slate-600'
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
      <main className="flex-1 bg-slate-50 p-6">
        <Outlet />
      </main>
    </div>
  );
}
