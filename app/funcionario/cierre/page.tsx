'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { DoorClosed, Building2, Calendar, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function CierrePage() {
  const router = useRouter();
  const { currentUser, environments, requests, createRequest } = useStore();
  
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [novedades, setNovedades] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  if (!currentUser) return null;
  
  // Get approved apertura requests with ABIERTO environments
  const openEnvironments = requests.filter(r => {
    const env = environments.find(e => e.id === r.ambienteId);
    return r.funcionarioId === currentUser.id &&
           r.tipoSolicitud === 'APERTURA' &&
           r.estado === 'APROBADA' &&
           env?.estado === 'ABIERTO';
  });
  
  const handleOpenModal = (requestId: string) => {
    setSelectedRequestId(requestId);
    setNovedades('');
    setError('');
    setModalOpen(true);
  };
  
  const handleSubmit = async () => {
    if (!novedades.trim()) {
      setError('Las novedades son obligatorias.');
      return;
    }
    
    const originalRequest = requests.find(r => r.id === selectedRequestId);
    if (!originalRequest) return;
    
    setIsSubmitting(true);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const result = createRequest({
      funcionarioId: currentUser.id,
      ambienteId: originalRequest.ambienteId,
      tipoSolicitud: 'CIERRE',
      estado: 'PENDIENTE',
      fechaApertura: new Date(),
      novedades: novedades.trim(),
    });
    
    setIsSubmitting(false);
    
    if (result.success) {
      toast.success('Solicitud de cierre creada exitosamente.');
      setModalOpen(false);
      router.push('/funcionario');
    } else {
      toast.error(result.message);
    }
  };
  
  const selectedRequest = requests.find(r => r.id === selectedRequestId);
  const selectedEnv = selectedRequest ? environments.find(e => e.id === selectedRequest.ambienteId) : null;
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Solicitud de Cierre</h1>
        <p className="text-muted-foreground">Solicitar cierre de un ambiente abierto</p>
      </div>
      
      {openEnvironments.length === 0 ? (
        <Card className="bg-card border-border max-w-lg">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Sin Ambientes Abiertos
            </h3>
            <p className="text-muted-foreground mb-4">
              No tiene ambientes abiertos actualmente. Solicite la apertura de un ambiente primero.
            </p>
            <Button
              onClick={() => router.push('/funcionario/apertura')}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Solicitar Apertura
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <DoorClosed className="w-5 h-5 text-chart-2" />
              Ambientes Disponibles para Cierre
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {openEnvironments.map(request => {
                const env = environments.find(e => e.id === request.ambienteId);
                return (
                  <div 
                    key={request.id} 
                    className="p-4 bg-secondary/30 rounded-lg border border-border"
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">
                            Piso {env?.piso} - {env?.numeroAmbiente}
                          </span>
                          <Badge variant="outline" className="bg-chart-2/20 text-chart-2 border-chart-2/30">
                            Abierto
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          Apertura: {format(new Date(request.fechaApertura), "dd/MM/yyyy HH:mm", { locale: es })}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Evento: {request.tipoEvento}
                        </p>
                      </div>
                      <Button
                        onClick={() => handleOpenModal(request.id)}
                        className="bg-primary text-primary-foreground hover:bg-primary/90"
                      >
                        Solicitar Cierre
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Cierre Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle className="text-foreground">Solicitud de Cierre</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 pt-4">
            {selectedEnv && (
              <div className="p-3 bg-secondary/50 rounded-lg">
                <p className="text-sm text-muted-foreground">Ambiente</p>
                <p className="font-medium text-foreground">
                  Piso {selectedEnv.piso} - {selectedEnv.numeroAmbiente}
                </p>
              </div>
            )}
            
            <div className="space-y-2">
              <Label className="text-foreground">Novedades *</Label>
              <Textarea
                value={novedades}
                onChange={(e) => {
                  setNovedades(e.target.value);
                  setError('');
                }}
                placeholder="Describa las novedades o incidentes ocurridos durante el uso del ambiente..."
                className={`bg-input border-border text-foreground min-h-[120px] ${error ? 'border-destructive' : ''}`}
              />
              {error && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {error}
                </p>
              )}
            </div>
            
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setModalOpen(false)}
                className="flex-1 border-border text-foreground"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Enviando...
                  </span>
                ) : (
                  'Enviar Solicitud'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
