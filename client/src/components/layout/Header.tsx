import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Moon, Search, ShoppingBag, Sun, User, X } from 'lucide-react';
import { useState } from 'react';
import clsx from 'clsx';
import { useAuthStore } from '../../stores/authStore';
import { useCartStore } from '../../stores/cartStore';
import { useUiStore } from '../../stores/uiStore';

const navLinks = [
  { to: '/shop', label: 'Shop' },
  { to: '/account', label: 'Account' },
  { to: '/admin', label: 'Admin' }
];

export const Header = () => {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const count = useCartStore((state) => state.optimisticCount);
  const openCart = useUiStore((state) => state.openCart);
  const darkMode = useUiStore((state) => state.darkMode);
  const toggleDarkMode = useUiStore((state) => state.toggleDarkMode);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur dark:bg-slate-950/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 text-lg font-black tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-ink text-sm text-white dark:bg-white dark:text-ink">
            TL
          </span>
          ThreadLab
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks
            .filter((link) => link.to !== '/admin' || user?.role === 'ADMIN')
            .map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  clsx(
                    'rounded-md px-3 py-2 text-sm font-semibold transition',
                    isActive ? 'bg-slate-100 text-ink dark:bg-slate-900 dark:text-white' : 'text-slate-600 hover:text-ink dark:text-slate-300'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/shop" className="btn-muted hidden h-10 w-10 px-0 sm:inline-flex" aria-label="Search products">
            <Search className="h-4 w-4" />
          </Link>
          <button className="btn-muted h-10 w-10 px-0" onClick={toggleDarkMode} aria-label="Toggle dark mode">
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button className="btn-muted relative h-10 w-10 px-0" onClick={openCart} aria-label="Open cart">
            <ShoppingBag className="h-4 w-4" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </button>
          {user ? (
            <button className="btn-muted hidden sm:inline-flex" onClick={handleLogout}>
              <User className="h-4 w-4" />
              Sign out
            </button>
          ) : (
            <Link to="/login" className="btn-primary hidden sm:inline-flex">
              Sign in
            </Link>
          )}
          <button className="btn-muted h-10 w-10 px-0 md:hidden" onClick={() => setMobileOpen((open) => !open)} aria-label="Open menu">
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div className="border-t bg-white px-4 py-3 dark:bg-slate-950 md:hidden">
          <div className="grid gap-2">
            {navLinks
              .filter((link) => link.to !== '/admin' || user?.role === 'ADMIN')
              .map((link) => (
                <Link key={link.to} to={link.to} className="rounded-md px-3 py-2 text-sm font-semibold" onClick={() => setMobileOpen(false)}>
                  {link.label}
                </Link>
              ))}
            {user ? (
              <button className="btn-muted justify-start" onClick={handleLogout}>
                Sign out
              </button>
            ) : (
              <Link to="/login" className="btn-primary" onClick={() => setMobileOpen(false)}>
                Sign in
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

