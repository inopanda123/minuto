'use client';

import { User, DoorOpen, DoorClosed, History } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard-layout';

const navItems = [
  { label: 'Perfil', href: '/funcionario', icon: <User className="w-5 h-5" /> },
  { label: 'Solicitud de Apertura', href: '/funcionario/apertura', icon: <DoorOpen className="w-5 h-5" /> },
  { label: 'Solicitud de Cierre', href: '/funcionario/cierre', icon: <DoorClosed className="w-5 h-5" /> },
  { label: 'Historial', href: '/funcionario/historial', icon: <History className="w-5 h-5" /> },
];

export default function FuncionarioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout navItems={navItems}>{children}</DashboardLayout>;
}
