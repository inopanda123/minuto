'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { DataTable } from '@/components/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Eye, Calendar, Building2, User, FileText, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { Request, RequestStatus } from '@/lib/types';

export default function HistorialGuardaPage() {
  const { currentUser, requests, environments, users } = useStore();
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  
  if (!currentUser) return null;
  
  // Get finalized or rejected requests processed by this guard
  const processedRequests = requests.filter(
    r => r.guardaId === currentUser.id && (r.estado === 'APROBADA' || r.estado === 'RECHAZADA' || r.estado === 'FINALIZADA')
  );
  
  const getStatusBadge = (estado: RequestStatus) => {
    const variants: Record<RequestStatus, string> = {
      PENDIENTE: 'bg-warning/20 text-warning border-warning/30',
      APROBADA: 'bg-success/20 text-success border-success/30',
      RECHAZADA: 'bg-destructive/20 text-destructive border-destructive/30',
      FINALIZADA: 'bg-chart-2/20 text-chart-2 border-chart-2/30',
      CANCELADA: 'bg-muted text-muted-foreground border-muted',
    };
    const labels: Record<RequestStatus, string> = {
      PENDIENTE: 'Pendiente',
      APROBADA: 'Aprobada',
      RECHAZADA: 'Rechazada',
      FINALIZADA: 'Finalizada',
      CANCELADA: 'Cancelada',
    };
    return <Badge variant="outline" className={variants[estado]}>{labels[estado]}</Badge>;
  };
  
  const getResultBadge = (estado: RequestStatus) => {
    if (estado === 'RECHAZADA') {
      return (
        <div className="flex items-center gap-1 text-destructive">
          <XCircle className="w-4 h-4" />
          <span>Rechazada</span>
        </div>
      );
    }
    return (
      <div className="flex items-center gap-1 text-success">
        <CheckCircle className="w-4 h-4" />
        <span>{estado === 'FINALIZADA' ? 'Finalizada' : 'Aprobada'}</span>
      </div>
    );
  };
  
  const getFuncionarioName = (funcionarioId: string) => {
    const user = users.find(u => u.id === funcionarioId);
    return user ? `${user.nombres} ${user.apellidos}` : 'N/A';
  };
  
  const getEnvironmentInfo = (ambienteId: string) => {
    const env = environments.find(e => e.id === ambienteId);
    return env ? `Piso ${env.piso} - ${env.numeroAmbiente}` : 'N/A';
  };
  
  const selectedEnv = selectedRequest ? environments.find(e => e.id === selectedRequest.ambienteId) : null;
  const selectedFuncionario = selectedRequest ? users.find(u => u.id === selectedRequest.funcionarioId) : null;
  
  const columns = [
    {
      key: 'fechaApertura',
      label: 'Fecha',
      sortable: true,
      render: (r: Request) => format(new Date(r.fechaApertura), 'dd/MM/yyyy HH:mm', { locale: es }),
    },
    {
      key: 'funcionarioId',
      label: 'Funcionario',
      render: (r: Request) => getFuncionarioName(r.funcionarioId),
    },
    {
      key: 'tipoSolicitud',
      label: 'Tipo',
      render: (r: Request) => (
        <span className={r.tipoSolicitud === 'APERTURA' ? 'text-primary font-medium' : 'text-chart-2 font-medium'}>
          {r.tipoSolicitud}
        </span>
      ),
    },
    {
      key: 'ambienteId',
      label: 'Ambiente',
      render: (r: Request) => getEnvironmentInfo(r.ambienteId),
    },
    {
      key: 'estado',
      label: 'Resultado',
      render: (r: Request) => getResultBadge(r.estado),
    },
  ];
  
  const filters = [
    {
      key: 'tipoSolicitud',
      label: 'Tipo',
      options: [
        { value: 'APERTURA', label: 'Apertura' },
        { value: 'CIERRE', label: 'Cierre' },
      ],
    },
    {
      key: 'estado',
      label: 'Resultado',
      options: [
        { value: 'APROBADA', label: 'Aprobada' },
        { value: 'RECHAZADA', label: 'Rechazada' },
        { value: 'FINALIZADA', label: 'Finalizada' },
      ],
    },
  ];
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Historial de Gestiones</h1>
        <p className="text-muted-foreground">Solicitudes procesadas por usted</p>
      </div>
      
      <DataTable
        data={processedRequests}
        columns={columns}
        filters={filters}
        searchPlaceholder="Buscar por funcionario..."
        searchKeys={[]}
        actions={(request: Request) => (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setSelectedRequest(request);
              setDetailModalOpen(true);
            }}
            className="text-muted-foreground hover:text-foreground"
          >
            <Eye className="w-4 h-4" />
          </Button>
        )}
      />
      
      {/* Detail Modal */}
      <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
        <DialogContent className="bg-card border-border max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-foreground">Detalle de Gestión</DialogTitle>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <span className={`font-semibold text-lg ${selectedRequest.tipoSolicitud === 'APERTURA' ? 'text-primary' : 'text-chart-2'}`}>
                  Solicitud de {selectedRequest.tipoSolicitud}
                </span>
                {getStatusBadge(selectedRequest.estado)}
              </div>
              
              <div className="space-y-3">
                <div className="p-3 bg-secondary/50 rounded-lg flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Fecha de Solicitud</p>
                    <p className="text-sm font-medium text-foreground">
                      {format(new Date(selectedRequest.fechaApertura), "dd 'de' MMMM 'de' yyyy, HH:mm", { locale: es })}
                    </p>
                  </div>
                </div>
                
                {selectedRequest.fechaCierre && (
                  <div className="p-3 bg-secondary/50 rounded-lg flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground">Fecha de Cierre</p>
                      <p className="text-sm font-medium text-foreground">
                        {format(new Date(selectedRequest.fechaCierre), "dd 'de' MMMM 'de' yyyy, HH:mm", { locale: es })}
                      </p>
                    </div>
                  </div>
                )}
                
                <div className="p-3 bg-secondary/50 rounded-lg flex items-start gap-3">
                  <User className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Funcionario</p>
                    <p className="text-sm font-medium text-foreground">
                      {selectedFuncionario?.nombres} {selectedFuncionario?.apellidos}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Doc: {selectedFuncionario?.documento}
                    </p>
                  </div>
                </div>
                
                <div className="p-3 bg-secondary/50 rounded-lg flex items-start gap-3">
                  <Building2 className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Ambiente</p>
                    <p className="text-sm font-medium text-foreground">
                      Piso {selectedEnv?.piso} - {selectedEnv?.numeroAmbiente}
                    </p>
                  </div>
                </div>
                
                {selectedRequest.tipoEvento && (
                  <div className="p-3 bg-secondary/50 rounded-lg flex items-start gap-3">
                    <FileText className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground">Tipo de Evento</p>
                      <p className="text-sm font-medium text-foreground">
                        {selectedRequest.tipoEvento}
                      </p>
                    </div>
                  </div>
                )}
                
                {selectedRequest.novedades && (
                  <div className="p-3 bg-secondary/50 rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Novedades del Funcionario</p>
                    <p className="text-sm text-foreground">{selectedRequest.novedades}</p>
                  </div>
                )}
                
                {selectedRequest.observacionesGuarda && (
                  <div className="p-3 bg-secondary/50 rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Sus Observaciones</p>
                    <p className="text-sm text-foreground">{selectedRequest.observacionesGuarda}</p>
                  </div>
                )}
                
                {/* Result */}
                <div className={`p-3 rounded-lg flex items-center justify-center gap-2 ${
                  selectedRequest.estado === 'RECHAZADA' 
                    ? 'bg-destructive/10' 
                    : 'bg-success/10'
                }`}>
                  {selectedRequest.estado === 'RECHAZADA' ? (
                    <>
                      <XCircle className="w-5 h-5 text-destructive" />
                      <span className="font-medium text-destructive">Solicitud Rechazada</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5 text-success" />
                      <span className="font-medium text-success">
                        Solicitud {selectedRequest.estado === 'FINALIZADA' ? 'Finalizada' : 'Aprobada'}
                      </span>
                    </>
                  )}
                </div>
              </div>
              
              <Button
                onClick={() => setDetailModalOpen(false)}
                className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/80"
              >
                Cerrar
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
