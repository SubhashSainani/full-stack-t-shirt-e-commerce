import { NavLink } from 'react-router-dom';
import { BarChart3, PackageSearch, ReceiptText, TicketPercent } from 'lucide-react';
import clsx from 'clsx';

const links = [
  { to: '/admin', label: 'Dashboard', icon: BarChart3 },
  { to: '/admin/products', label: 'Products', icon: PackageSearch },
  { to: '/admin/orders', label: 'Orders', icon: ReceiptText },
  { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent }
];

export const AdminNav = () => (
  <nav className="mb-6 flex gap-2 overflow-x-auto">
    {links.map((link) => (
      <NavLink
        key={link.to}
        to={link.to}
        end={link.to === '/admin'}
        className={({ isActive }) =>
          clsx(
            'inline-flex h-10 flex-none items-center gap-2 rounded-md border px-3 text-sm font-bold',
            isActive ? 'border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink' : 'bg-white dark:bg-slate-900'
          )
        }
      >
        <link.icon className="h-4 w-4" />
        {link.label}
      </NavLink>
    ))}
  </nav>
);

