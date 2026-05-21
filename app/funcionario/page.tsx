'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { ProfileModal } from '@/components/profile-modal';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DoorOpen, DoorClosed, History, Clock, Building2, FileText } from 'lucide-react';
import Link from 'next/link';

export default function FuncionarioDashboard() {
  const { currentUser, requests, environments } = useStore();
  const [profileOpen, setProfileOpen] = useState(false);
  
  if (!currentUser) return null;
  
  const myRequests = requests.filter(r => r.funcionarioId === currentUser.id);
  const pendingRequests = myRequests.filter(r => r.estado === 'PENDIENTE');
  const approvedRequests = myRequests.filter(r => r.estado === 'APROBADA');
  const hasActiveAperturaRequest = myRequests.some(
    r => r.tipoSolicitud === 'APERTURA' && (r.estado === 'PENDIENTE' || r.estado === 'APROBADA')
  );
  
  // Get approved apertura requests with ABIERTO environments for cierre
  const openEnvironmentsForCierre = approvedRequests.filter(r => {
    const env = environments.find(e => e.id === r.ambienteId);
    return r.tipoSolicitud === 'APERTURA' && env?.estado === 'ABIERTO';
  });
  
  const quickActions = [
    {
      title: 'Solicitud de Apertura',
      description: hasActiveAperturaRequest 
        ? 'Ya tiene una solicitud activa' 
        : 'Solicitar apertura de un ambiente',
      icon: DoorOpen,
      href: '/funcionario/apertura',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      disabled: hasActiveAperturaRequest,
    },
    {
      title: 'Solicitud de Cierre',
      description: openEnvironmentsForCierre.length > 0
        ? `${openEnvironmentsForCierre.length} ambiente(s) para cerrar`
        : 'No hay ambientes abiertos',
      icon: DoorClosed,
      href: '/funcionario/cierre',
      color: 'text-chart-2',
      bgColor: 'bg-chart-2/10',
      disabled: openEnvironmentsForCierre.length === 0,
    },
    {
      title: 'Historial',
      description: `${myRequests.length} solicitudes realizadas`,
      icon: History,
      href: '/funcionario/historial',
      color: 'text-chart-3',
      bgColor: 'bg-chart-3/10',
      disabled: false,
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
            Panel de Funcionario - DigiMinuta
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
      
      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {quickActions.map((action) => (
          <Link 
            key={action.title} 
            href={action.disabled ? '#' : action.href}
            className={action.disabled ? 'pointer-events-none' : ''}
          >
            <Card className={`bg-card border-border h-full transition-all ${
              action.disabled 
                ? 'opacity-50 cursor-not-allowed' 
                : 'hover:border-primary/50 cursor-pointer hover:shadow-lg'
            }`}>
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
      
      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Clock className="w-5 h-5 text-warning" />
              Solicitudes Pendientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingRequests.length === 0 ? (
              <p className="text-muted-foreground">No tiene solicitudes pendientes.</p>
            ) : (
              <div className="space-y-3">
                {pendingRequests.map(request => {
                  const env = environments.find(e => e.id === request.ambienteId);
                  return (
                    <div key={request.id} className="p-3 bg-secondary/50 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-foreground">
                            {request.tipoSolicitud === 'APERTURA' ? 'Apertura' : 'Cierre'}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Piso {env?.piso} - {env?.numeroAmbiente}
                          </p>
                        </div>
                        <span className="text-xs bg-warning/20 text-warning px-2 py-1 rounded">
                          Pendiente
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Building2 className="w-5 h-5 text-chart-2" />
              Ambientes Abiertos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {openEnvironmentsForCierre.length === 0 ? (
              <p className="text-muted-foreground">No tiene ambientes abiertos actualmente.</p>
            ) : (
              <div className="space-y-3">
                {openEnvironmentsForCierre.map(request => {
                  const env = environments.find(e => e.id === request.ambienteId);
                  return (
                    <div key={request.id} className="p-3 bg-secondary/50 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-foreground">
                            Piso {env?.piso} - {env?.numeroAmbiente}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {request.tipoEvento}
                          </p>
                        </div>
                        <Link href="/funcionario/cierre">
                          <Button size="sm" variant="outline" className="border-border text-foreground">
                            Cerrar
                          </Button>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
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
