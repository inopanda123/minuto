'use client';

import { User, ClipboardList, History } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard-layout';

const navItems = [
  { label: 'Perfil', href: '/guarda', icon: <User className="w-5 h-5" /> },
  { label: 'Solicitudes', href: '/guarda/solicitudes', icon: <ClipboardList className="w-5 h-5" /> },
  { label: 'Historial', href: '/guarda/historial', icon: <History className="w-5 h-5" /> },
];

export default function GuardaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout navItems={navItems}>{children}</DashboardLayout>;
}
