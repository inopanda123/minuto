'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { DataTable } from '@/components/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Settings2, Calendar, Building2, User, FileText, Package, AlertCircle, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { Request, RequestStatus } from '@/lib/types';

export default function SolicitudesPage() {
  const { currentUser, requests, environments, users, resources, approveRequest, rejectRequest } = useStore();
  
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [observaciones, setObservaciones] = useState('');
  const [checklist, setChecklist] = useState<{ resourceId: string; checked: boolean }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);
  
  if (!currentUser) return null;
  
  const pendingRequests = requests.filter(r => r.estado === 'PENDIENTE');
  
  const handleOpenModal = (request: Request) => {
    setSelectedRequest(request);
    setObservaciones('');
    setActionType(null);
    
    // Get resources for the environment
    const envResources = resources.filter(r => r.ambienteId === request.ambienteId);
    setChecklist(envResources.map(r => ({ resourceId: r.id, checked: true })));
    
    setModalOpen(true);
  };
  
  const handleApprove = async () => {
    if (!selectedRequest) return;
    
    // Check if any resource is unchecked
    const hasIncompleteResources = checklist.some(c => !c.checked);
    if (hasIncompleteResources && !observaciones.trim()) {
      toast.error('Las observaciones son obligatorias cuando hay recursos incompletos.');
      return;
    }
    
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    approveRequest(
      selectedRequest.id,
      currentUser.id,
      observaciones.trim() || undefined,
      checklist
    );
    
    setIsSubmitting(false);
    toast.success('Solicitud aprobada exitosamente.');
    setModalOpen(false);
  };
  
  const handleReject = async () => {
    if (!selectedRequest) return;
    
    if (!observaciones.trim()) {
      toast.error('La justificación es obligatoria para rechazar.');
      return;
    }
    
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    rejectRequest(selectedRequest.id, currentUser.id, observaciones.trim());
    
    setIsSubmitting(false);
    toast.success('Solicitud rechazada.');
    setModalOpen(false);
  };
  
  const getStatusBadge = (estado: RequestStatus) => {
    const variants: Record<RequestStatus, string> = {
      PENDIENTE: 'bg-warning/20 text-warning border-warning/30',
      APROBADA: 'bg-success/20 text-success border-success/30',
      RECHAZADA: 'bg-destructive/20 text-destructive border-destructive/30',
      FINALIZADA: 'bg-chart-2/20 text-chart-2 border-chart-2/30',
      CANCELADA: 'bg-muted text-muted-foreground border-muted',
    };
    return <Badge variant="outline" className={variants[estado]}>Pendiente</Badge>;
  };
  
  const getFuncionarioName = (funcionarioId: string) => {
    const user = users.find(u => u.id === funcionarioId);
    return user ? `${user.nombres} ${user.apellidos}` : 'N/A';
  };
  
  const getFuncionarioDocumento = (funcionarioId: string) => {
    const user = users.find(u => u.id === funcionarioId);
    return user ? user.documento : 'N/A';
  };
  
  const getEnvironmentInfo = (ambienteId: string) => {
    const env = environments.find(e => e.id === ambienteId);
    return env ? `Piso ${env.piso} - ${env.numeroAmbiente}` : 'N/A';
  };
  
  const getEnvironmentResources = (ambienteId: string) => {
    return resources.filter(r => r.ambienteId === ambienteId);
  };
  
  const selectedEnv = selectedRequest ? environments.find(e => e.id === selectedRequest.ambienteId) : null;
  const selectedFuncionario = selectedRequest ? users.find(u => u.id === selectedRequest.funcionarioId) : null;
  const envResources = selectedRequest ? getEnvironmentResources(selectedRequest.ambienteId) : [];
  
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
      key: 'documento',
      label: 'Documento',
      render: (r: Request) => getFuncionarioDocumento(r.funcionarioId),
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
      label: 'Estado',
      render: (r: Request) => getStatusBadge(r.estado),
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
  ];
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Gestión de Solicitudes</h1>
        <p className="text-muted-foreground">Gestione las solicitudes pendientes</p>
      </div>
      
      <DataTable
        data={pendingRequests}
        columns={columns}
        filters={filters}
        searchPlaceholder="Buscar por funcionario o documento..."
        searchKeys={[]}
        actions={(request: Request) => (
          <Button
            onClick={() => handleOpenModal(request)}
            size="sm"
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Settings2 className="w-4 h-4 mr-2" />
            Gestionar
          </Button>
        )}
      />
      
      {/* Manage Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-card border-border max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-foreground">Gestionar Solicitud</DialogTitle>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-4 pt-4">
              {/* Request Info */}
              <div className="flex items-center justify-between">
                <span className={`font-semibold text-lg ${selectedRequest.tipoSolicitud === 'APERTURA' ? 'text-primary' : 'text-chart-2'}`}>
                  Solicitud de {selectedRequest.tipoSolicitud}
                </span>
                <Badge variant="outline" className="bg-warning/20 text-warning border-warning/30">
                  Pendiente
                </Badge>
              </div>
              
              {/* Details */}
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
                    <p className="text-xs text-muted-foreground">
                      {selectedEnv?.tipoCoordinacion} - Capacidad: {selectedEnv?.capacidad}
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
              </div>
              
              {/* Resource Checklist */}
              {envResources.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-foreground flex items-center gap-2">
                    <Package className="w-4 h-4" />
                    Checklist de Recursos
                  </Label>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {envResources.map(resource => {
                      const checkItem = checklist.find(c => c.resourceId === resource.id);
                      return (
                        <div
                          key={resource.id}
                          className="flex items-center justify-between p-2 bg-secondary/30 rounded-lg"
                        >
                          <div className="flex items-center gap-2">
                            <Checkbox
                              id={`resource-${resource.id}`}
                              checked={checkItem?.checked ?? true}
                              onCheckedChange={(checked) => {
                                setChecklist(prev =>
                                  prev.map(c =>
                                    c.resourceId === resource.id
                                      ? { ...c, checked: !!checked }
                                      : c
                                  )
                                );
                              }}
                            />
                            <label
                              htmlFor={`resource-${resource.id}`}
                              className="text-sm text-foreground cursor-pointer"
                            >
                              {resource.tipoRecurso} - {resource.marca}
                            </label>
                          </div>
                          <span className="text-xs text-muted-foreground">{resource.serial}</span>
                        </div>
                      );
                    })}
                  </div>
                  {checklist.some(c => !c.checked) && (
                    <p className="text-xs text-warning flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Hay recursos incompletos. Las observaciones son obligatorias.
                    </p>
                  )}
                </div>
              )}
              
              {/* Observations */}
              <div className="space-y-2">
                <Label className="text-foreground">
                  Observaciones {(checklist.some(c => !c.checked) || actionType === 'reject') && '*'}
                </Label>
                <Textarea
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  placeholder={
                    actionType === 'reject'
                      ? 'Justifique el rechazo de la solicitud...'
                      : 'Agregue observaciones si es necesario...'
                  }
                  className="bg-input border-border text-foreground min-h-[100px]"
                />
              </div>
              
              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 border-border text-foreground"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={() => {
                    setActionType('reject');
                    if (observaciones.trim()) {
                      handleReject();
                    } else {
                      toast.error('Ingrese una justificación para rechazar.');
                    }
                  }}
                  disabled={isSubmitting}
                  variant="outline"
                  className="flex-1 border-destructive text-destructive hover:bg-destructive/10"
                >
                  <X className="w-4 h-4 mr-2" />
                  Rechazar
                </Button>
                <Button
                  onClick={handleApprove}
                  disabled={isSubmitting}
                  className="flex-1 bg-success text-success-foreground hover:bg-success/90"
                >
                  {isSubmitting ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Aprobar
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
