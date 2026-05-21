'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { ProfileModal } from '@/components/profile-modal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ClipboardList, History, Clock, CheckCircle, XCircle, Building2 } from 'lucide-react';
import Link from 'next/link';

export default function GuardaDashboard() {
  const { currentUser, requests, environments, users } = useStore();
  const [profileOpen, setProfileOpen] = useState(false);
  
  if (!currentUser) return null;
  
  const pendingRequests = requests.filter(r => r.estado === 'PENDIENTE');
  const approvedByMe = requests.filter(r => r.guardaId === currentUser.id && (r.estado === 'APROBADA' || r.estado === 'FINALIZADA'));
  const rejectedByMe = requests.filter(r => r.guardaId === currentUser.id && r.estado === 'RECHAZADA');
  
  const stats = [
    {
      title: 'Solicitudes Pendientes',
      value: pendingRequests.length,
      icon: Clock,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
    {
      title: 'Aprobadas',
      value: approvedByMe.length,
      icon: CheckCircle,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      title: 'Rechazadas',
      value: rejectedByMe.length,
      icon: XCircle,
      color: 'text-destructive',
      bgColor: 'bg-destructive/10',
    },
  ];
  
  const quickActions = [
    {
      title: 'Gestionar Solicitudes',
      description: `${pendingRequests.length} solicitudes pendientes`,
      icon: ClipboardList,
      href: '/guarda/solicitudes',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Ver Historial',
      description: 'Solicitudes procesadas',
      icon: History,
      href: '/guarda/historial',
      color: 'text-chart-2',
      bgColor: 'bg-chart-2/10',
    },
  ];
  
  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Bienvenido, {currentUser.nombres}
          </h1>
          <p className="text-muted-foreground">
            Panel de Guarda - DigiMinuta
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
      
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="bg-card border-border">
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
        ))}
      </div>
      
      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {quickActions.map((action) => (
          <Link key={action.title} href={action.href}>
            <Card className="bg-card border-border h-full transition-all hover:border-primary/50 cursor-pointer hover:shadow-lg">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className={`w-16 h-16 rounded-2xl ${action.bgColor} flex items-center justify-center mb-4`}>
                  <action.icon className={`w-8 h-8 ${action.color}`} />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{action.title}</h3>
                <p className="text-sm text-muted-foreground">{action.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      
      {/* Recent Pending Requests */}
      {pendingRequests.length > 0 && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Clock className="w-5 h-5 text-warning" />
              Solicitudes Pendientes Recientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingRequests.slice(0, 5).map(request => {
                const env = environments.find(e => e.id === request.ambienteId);
                const funcionario = users.find(u => u.id === request.funcionarioId);
                return (
                  <div key={request.id} className="p-4 bg-secondary/30 rounded-lg border border-border">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${request.tipoSolicitud === 'APERTURA' ? 'text-primary' : 'text-chart-2'}`}>
                            {request.tipoSolicitud}
                          </span>
                          <span className="text-muted-foreground">-</span>
                          <span className="text-foreground">
                            Piso {env?.piso} - {env?.numeroAmbiente}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {funcionario?.nombres} {funcionario?.apellidos}
                        </p>
                      </div>
                      <Link href="/guarda/solicitudes">
                        <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                          Gestionar
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
              {pendingRequests.length > 5 && (
                <Link href="/guarda/solicitudes">
                  <p className="text-center text-primary hover:underline text-sm">
                    Ver todas las solicitudes ({pendingRequests.length})
                  </p>
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Profile Modal */}
      <ProfileModal
        user={currentUser}
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
      />
    </div>
  );
}
