'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { ProfileModal } from '@/components/profile-modal';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Building2, Package, FileText, TrendingUp, Activity } from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
  const { currentUser, users, environments, resources, requests } = useStore();
  const [profileOpen, setProfileOpen] = useState(false);
  
  if (!currentUser) return null;
  
  const stats = [
    {
      title: 'Total Usuarios',
      value: users.length,
      icon: Users,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      href: '/admin/usuarios',
    },
    {
      title: 'Total Ambientes',
      value: environments.length,
      icon: Building2,
      color: 'text-chart-2',
      bgColor: 'bg-chart-2/10',
      href: '/admin/ambientes',
    },
    {
      title: 'Total Recursos',
      value: resources.length,
      icon: Package,
      color: 'text-chart-3',
      bgColor: 'bg-chart-3/10',
      href: '/admin/recursos',
    },
    {
      title: 'Solicitudes del Mes',
      value: requests.filter(r => {
        const date = new Date(r.fechaApertura);
        const now = new Date();
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      }).length,
      icon: FileText,
      color: 'text-chart-4',
      bgColor: 'bg-chart-4/10',
      href: '/admin/reportes',
    },
  ];
  
  const activeEnvironments = environments.filter(e => e.estado === 'ABIERTO').length;
  const availableResources = resources.filter(r => r.estado === 'DISPONIBLE').length;
  
  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Bienvenido, {currentUser.nombres}
          </h1>
          <p className="text-muted-foreground">
            Panel de Administración - DigiMinuta
          </p>
        </div>
        <Button
          onClick={() => setProfileOpen(true)}
          variant="outline"
          className="border-border text-foreground"
        >
          Ver mi perfil
        </Button>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Link key={stat.title} href={stat.href}>
            <Card className="bg-card border-border hover:border-primary/50 transition-colors cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      
      {/* Quick Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Estado del Sistema
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-secondary/50 rounded-lg">
              <span className="text-muted-foreground">Ambientes Activos</span>
              <span className="text-foreground font-semibold">{activeEnvironments}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-secondary/50 rounded-lg">
              <span className="text-muted-foreground">Recursos Disponibles</span>
              <span className="text-foreground font-semibold">{availableResources}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-secondary/50 rounded-lg">
              <span className="text-muted-foreground">Usuarios Activos</span>
              <span className="text-foreground font-semibold">
                {users.filter(u => u.estado === 'ACTIVO').length}
              </span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-chart-2" />
              Acciones Rápidas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/admin/usuarios">
              <Button variant="outline" className="w-full justify-start border-border text-foreground">
                <Users className="w-4 h-4 mr-2" />
                Gestionar Usuarios
              </Button>
            </Link>
            <Link href="/admin/ambientes">
              <Button variant="outline" className="w-full justify-start border-border text-foreground">
                <Building2 className="w-4 h-4 mr-2" />
                Gestionar Ambientes
              </Button>
            </Link>
            <Link href="/admin/recursos">
              <Button variant="outline" className="w-full justify-start border-border text-foreground">
                <Package className="w-4 h-4 mr-2" />
                Gestionar Recursos
              </Button>
            </Link>
            <Link href="/admin/reportes">
              <Button variant="outline" className="w-full justify-start border-border text-foreground">
                <FileText className="w-4 h-4 mr-2" />
                Ver Reportes
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
      
      {/* Profile Modal */}
      <ProfileModal
        user={currentUser}
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
      />
    </div>
  );
}
