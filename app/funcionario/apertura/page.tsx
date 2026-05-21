'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { DoorOpen, Calendar, User, FileText, Building2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { EventType } from '@/lib/types';
import { PISOS } from '@/lib/types';

export default function AperturaPage() {
  const router = useRouter();
  const { currentUser, environments, requests, createRequest } = useStore();
  
  const [tipoEvento, setTipoEvento] = useState<EventType | ''>('');
  const [piso, setPiso] = useState<number | null>(null);
  const [ambienteId, setAmbienteId] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  if (!currentUser) return null;
  
  // Check if user has an active request
  const hasActiveRequest = requests.some(
    r => r.funcionarioId === currentUser.id && 
         r.tipoSolicitud === 'APERTURA' &&
         (r.estado === 'PENDIENTE' || r.estado === 'APROBADA')
  );
  
  // Get available environments for selected piso
  const availableEnvironments = useMemo(() => {
    if (!piso) return [];
    return environments.filter(e => e.piso === piso && e.estado === 'DISPONIBLE');
  }, [piso, environments]);
  
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!tipoEvento) newErrors.tipoEvento = 'El tipo de evento es obligatorio.';
    if (!piso) newErrors.piso = 'El piso es obligatorio.';
    if (!ambienteId) newErrors.ambienteId = 'El ambiente es obligatorio.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async () => {
    if (!validateForm()) return;
    if (hasActiveRequest) {
      toast.error('Ya tiene una solicitud activa en proceso.');
      return;
    }
    
    setIsSubmitting(true);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const result = createRequest({
      funcionarioId: currentUser.id,
      ambienteId: ambienteId,
      tipoSolicitud: 'APERTURA',
      tipoEvento: tipoEvento as EventType,
      estado: 'PENDIENTE',
      fechaApertura: new Date(),
    });
    
    setIsSubmitting(false);
    
    if (result.success) {
      toast.success('Solicitud de apertura creada exitosamente.');
      router.push('/funcionario');
    } else {
      toast.error(result.message);
    }
  };
  
  if (hasActiveRequest) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Solicitud de Apertura</h1>
          <p className="text-muted-foreground">Solicitar apertura de un ambiente</p>
        </div>
        
        <Card className="bg-card border-border max-w-lg">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-warning/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-warning" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Solicitud Activa
            </h3>
            <p className="text-muted-foreground mb-4">
              Ya tiene una solicitud de apertura activa en proceso. No puede crear otra hasta que la actual sea finalizada o rechazada.
            </p>
            <Button
              onClick={() => router.push('/funcionario')}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Volver al inicio
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Solicitud de Apertura</h1>
        <p className="text-muted-foreground">Solicitar apertura de un ambiente</p>
      </div>
      
      <Card className="bg-card border-border max-w-2xl">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            <DoorOpen className="w-5 h-5 text-primary" />
            Nueva Solicitud de Apertura
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Read-only info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-secondary/30 rounded-lg">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Fecha y Hora</p>
                <p className="text-sm font-medium text-foreground">
                  {format(new Date(), "dd 'de' MMMM 'de' yyyy, HH:mm", { locale: es })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Solicitante</p>
                <p className="text-sm font-medium text-foreground">
                  {currentUser.nombres} {currentUser.apellidos}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Documento</p>
                <p className="text-sm font-medium text-foreground">
                  {currentUser.documento}
                </p>
              </div>
            </div>
          </div>
          
          {/* Form fields */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-foreground">Tipo de Evento</Label>
              <Select
                value={tipoEvento}
                onValueChange={(value) => setTipoEvento(value as EventType)}
              >
                <SelectTrigger className={`bg-input border-border text-foreground ${errors.tipoEvento ? 'border-destructive' : ''}`}>
                  <SelectValue placeholder="Seleccionar tipo de evento" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="Formación">Formación</SelectItem>
                  <SelectItem value="Evento">Evento</SelectItem>
                  <SelectItem value="Reunión">Reunión</SelectItem>
                  <SelectItem value="Actividad">Actividad</SelectItem>
                </SelectContent>
              </Select>
              {errors.tipoEvento && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.tipoEvento}
                </p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label className="text-foreground">Piso</Label>
              <Select
                value={piso ? String(piso) : ''}
                onValueChange={(value) => {
                  setPiso(Number(value));
                  setAmbienteId('');
                }}
              >
                <SelectTrigger className={`bg-input border-border text-foreground ${errors.piso ? 'border-destructive' : ''}`}>
                  <SelectValue placeholder="Seleccionar piso" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {PISOS.map(p => (
                    <SelectItem key={p} value={String(p)}>Piso {p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.piso && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.piso}
                </p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label className="text-foreground">Ambiente</Label>
              <Select
                value={ambienteId}
                onValueChange={setAmbienteId}
                disabled={!piso}
              >
                <SelectTrigger className={`bg-input border-border text-foreground ${errors.ambienteId ? 'border-destructive' : ''}`}>
                  <SelectValue placeholder={piso ? 'Seleccionar ambiente' : 'Primero seleccione un piso'} />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {availableEnvironments.length === 0 ? (
                    <div className="p-2 text-sm text-muted-foreground text-center">
                      No hay ambientes disponibles en este piso
                    </div>
                  ) : (
                    availableEnvironments.map(env => (
                      <SelectItem key={env.id} value={env.id}>
                        {env.numeroAmbiente} - {env.tipoCoordinacion} (Cap. {env.capacidad})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {errors.ambienteId && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.ambienteId}
                </p>
              )}
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => router.push('/funcionario')}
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
        </CardContent>
      </Card>
    </div>
  );
}
