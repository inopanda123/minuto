'use client';

import { User, Building2, Package, BarChart3 } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard-layout';

const navItems = [
  { label: 'Perfil', href: '/admin', icon: <User className="w-5 h-5" /> },
  { label: 'Usuarios', href: '/admin/usuarios', icon: <User className="w-5 h-5" /> },
  { label: 'Ambientes', href: '/admin/ambientes', icon: <Building2 className="w-5 h-5" /> },
  { label: 'Recursos', href: '/admin/recursos', icon: <Package className="w-5 h-5" /> },
  { label: 'Reportes', href: '/admin/reportes', icon: <BarChart3 className="w-5 h-5" /> },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout navItems={navItems}>{children}</DashboardLayout>;
}
