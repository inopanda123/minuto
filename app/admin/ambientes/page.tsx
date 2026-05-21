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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Pencil, Trash2, Eye, UserPlus, AlertCircle, Package } from 'lucide-react';
import { toast } from 'sonner';
import type { Environment, EnvironmentStatus, CoordinationType } from '@/lib/types';
import { PISOS } from '@/lib/types';

export default function AmbientesPage() {
  const { environments, resources, users, addEnvironment, updateEnvironment, deleteEnvironment } = useStore();
  
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedEnvironment, setSelectedEnvironment] = useState<Environment | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    piso: 0,
    numeroAmbiente: '',
    capacidad: 0,
    estado: 'DISPONIBLE' as EnvironmentStatus,
    tipoCoordinacion: '' as CoordinationType | '',
    responsableId: null as string | null,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const funcionarios = users.filter(u => u.rol === 'Funcionario' && u.estado === 'ACTIVO');
  
  const resetForm = () => {
    setFormData({
      piso: 0,
      numeroAmbiente: '',
      capacidad: 0,
      estado: 'DISPONIBLE',
      tipoCoordinacion: '',
      responsableId: null,
    });
    setErrors({});
    setSelectedEnvironment(null);
    setIsEditing(false);
  };
  
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.piso) newErrors.piso = 'El piso es obligatorio.';
    if (!formData.numeroAmbiente.trim()) newErrors.numeroAmbiente = 'El número de ambiente es obligatorio.';
    if (!formData.capacidad || formData.capacidad <= 0) newErrors.capacidad = 'La capacidad debe ser mayor a 0.';
    if (!formData.tipoCoordinacion) newErrors.tipoCoordinacion = 'El tipo de coordinación es obligatorio.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = () => {
    if (!validateForm()) return;
    
    if (isEditing && selectedEnvironment) {
      updateEnvironment(selectedEnvironment.id, formData as Omit<Environment, 'id'>);
      toast.success('Ambiente actualizado exitosamente.');
    } else {
      addEnvironment(formData as Omit<Environment, 'id'>);
      toast.success('Ambiente creado exitosamente.');
    }
    
    setModalOpen(false);
    resetForm();
  };
  
  const handleEdit = (env: Environment) => {
    setSelectedEnvironment(env);
    setFormData({
      piso: env.piso,
      numeroAmbiente: env.numeroAmbiente,
      capacidad: env.capacidad,
      estado: env.estado,
      tipoCoordinacion: env.tipoCoordinacion,
      responsableId: env.responsableId,
    });
    setIsEditing(true);
    setModalOpen(true);
  };
  
  const handleAssignResponsable = (responsableId: string | null) => {
    if (selectedEnvironment) {
      updateEnvironment(selectedEnvironment.id, { responsableId });
      toast.success('Responsable asignado exitosamente.');
      setAssignModalOpen(false);
    }
  };
  
  const handleDelete = () => {
    if (selectedEnvironment) {
      deleteEnvironment(selectedEnvironment.id);
      toast.success('Ambiente eliminado exitosamente.');
      setDeleteDialogOpen(false);
      setSelectedEnvironment(null);
    }
  };
  
  const getStatusBadge = (estado: EnvironmentStatus) => {
    const variants: Record<EnvironmentStatus, string> = {
      DISPONIBLE: 'bg-success/20 text-success border-success/30',
      PENDIENTE_APERTURA: 'bg-warning/20 text-warning border-warning/30',
      ABIERTO: 'bg-chart-2/20 text-chart-2 border-chart-2/30',
      PENDIENTE_CIERRE: 'bg-warning/20 text-warning border-warning/30',
      EN_MANTENIMIENTO: 'bg-destructive/20 text-destructive border-destructive/30',
    };
    const labels: Record<EnvironmentStatus, string> = {
      DISPONIBLE: 'Disponible',
      PENDIENTE_APERTURA: 'Pendiente Apertura',
      ABIERTO: 'Abierto',
      PENDIENTE_CIERRE: 'Pendiente Cierre',
      EN_MANTENIMIENTO: 'En Mantenimiento',
    };
    return <Badge variant="outline" className={variants[estado]}>{labels[estado]}</Badge>;
  };
  
  const getResponsableName = (responsableId: string | null) => {
    if (!responsableId) return 'Sin asignar';
    const user = users.find(u => u.id === responsableId);
    return user ? `${user.nombres} ${user.apellidos}` : 'Sin asignar';
  };
  
  const getEnvironmentResources = (ambienteId: string) => {
    return resources.filter(r => r.ambienteId === ambienteId);
  };
  
  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'piso', label: 'Piso', sortable: true },
    { key: 'numeroAmbiente', label: 'N° Ambiente', sortable: true },
    { key: 'capacidad', label: 'Capacidad', sortable: true },
    {
      key: 'estado',
      label: 'Estado',
      render: (env: Environment) => getStatusBadge(env.estado),
    },
    { key: 'tipoCoordinacion', label: 'Coordinación' },
    {
      key: 'responsableId',
      label: 'Responsable',
      render: (env: Environment) => (
        <span className={env.responsableId ? 'text-foreground' : 'text-muted-foreground'}>
          {getResponsableName(env.responsableId)}
        </span>
      ),
    },
  ];
  
  const filters = [
    {
      key: 'piso',
      label: 'Piso',
      options: PISOS.map(p => ({ value: String(p), label: `Piso ${p}` })),
    },
    {
      key: 'estado',
      label: 'Estado',
      options: [
        { value: 'DISPONIBLE', label: 'Disponible' },
        { value: 'ABIERTO', label: 'Abierto' },
        { value: 'EN_MANTENIMIENTO', label: 'En Mantenimiento' },
      ],
    },
  ];
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestión de Ambientes</h1>
          <p className="text-muted-foreground">Administra los ambientes del edificio</p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setModalOpen(true);
          }}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Ambiente
        </Button>
      </div>
      
      {/* Data Table */}
      <DataTable
        data={environments}
        columns={columns}
        filters={filters}
        searchPlaceholder="Buscar por número de ambiente..."
        searchKeys={['numeroAmbiente']}
        actions={(env: Environment) => (
          <div className="flex items-center gap-2 justify-end">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedEnvironment(env);
                setDetailModalOpen(true);
              }}
              className="text-muted-foreground hover:text-foreground"
            >
              <Eye className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedEnvironment(env);
                setAssignModalOpen(true);
              }}
              className="text-muted-foreground hover:text-chart-2"
            >
              <UserPlus className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleEdit(env)}
              className="text-muted-foreground hover:text-primary"
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedEnvironment(env);
                setDeleteDialogOpen(true);
              }}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )}
      />
      
      {/* Create/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={(open) => {
        if (!open) resetForm();
        setModalOpen(open);
      }}>
        <DialogContent className="bg-card border-border max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {isEditing ? 'Editar Ambiente' : 'Nuevo Ambiente'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-foreground">Piso</Label>
                <Select
                  value={formData.piso ? String(formData.piso) : ''}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, piso: Number(value) }))}
                >
                  <SelectTrigger className={`bg-input border-border text-foreground ${errors.piso ? 'border-destructive' : ''}`}>
                    <SelectValue placeholder="Seleccionar piso" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    {PISOS.map(piso => (
                      <SelectItem key={piso} value={String(piso)}>Piso {piso}</SelectItem>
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
                <Label className="text-foreground">N° Ambiente</Label>
                <Input
                  value={formData.numeroAmbiente}
                  onChange={(e) => setFormData(prev => ({ ...prev, numeroAmbiente: e.target.value }))}
                  className={`bg-input border-border text-foreground ${errors.numeroAmbiente ? 'border-destructive' : ''}`}
                />
                {errors.numeroAmbiente && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.numeroAmbiente}
                  </p>
                )}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-foreground">Capacidad</Label>
              <Input
                type="number"
                value={formData.capacidad || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, capacidad: Number(e.target.value) }))}
                className={`bg-input border-border text-foreground ${errors.capacidad ? 'border-destructive' : ''}`}
              />
              {errors.capacidad && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.capacidad}
                </p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label className="text-foreground">Tipo de Coordinación</Label>
              <Select
                value={formData.tipoCoordinacion}
                onValueChange={(value) => setFormData(prev => ({ ...prev, tipoCoordinacion: value as CoordinationType }))}
              >
                <SelectTrigger className={`bg-input border-border text-foreground ${errors.tipoCoordinacion ? 'border-destructive' : ''}`}>
                  <SelectValue placeholder="Seleccionar coordinación" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="Académica">Académica</SelectItem>
                  <SelectItem value="Administrativa">Administrativa</SelectItem>
                  <SelectItem value="Bienestar">Bienestar</SelectItem>
                  <SelectItem value="Investigación">Investigación</SelectItem>
                </SelectContent>
              </Select>
              {errors.tipoCoordinacion && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.tipoCoordinacion}
                </p>
              )}
            </div>
            
            {isEditing && (
              <div className="space-y-2">
                <Label className="text-foreground">Estado</Label>
                <Select
                  value={formData.estado}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, estado: value as EnvironmentStatus }))}
                >
                  <SelectTrigger className="bg-input border-border text-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    <SelectItem value="DISPONIBLE">Disponible</SelectItem>
                    <SelectItem value="ABIERTO">Abierto</SelectItem>
                    <SelectItem value="EN_MANTENIMIENTO">En Mantenimiento</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setModalOpen(false);
                  resetForm();
                }}
                className="flex-1 border-border text-foreground"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSubmit}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {isEditing ? 'Actualizar' : 'Crear'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Assign Responsable Modal */}
      <Dialog open={assignModalOpen} onOpenChange={setAssignModalOpen}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle className="text-foreground">Asignar Responsable</DialogTitle>
          </DialogHeader>
          
          {selectedEnvironment && (
            <div className="space-y-4 pt-4">
              <p className="text-muted-foreground">
                Ambiente: <span className="text-foreground font-medium">{selectedEnvironment.numeroAmbiente}</span>
              </p>
              
              <div className="space-y-2">
                <Label className="text-foreground">Seleccionar Funcionario</Label>
                <Select
                  value={selectedEnvironment.responsableId || 'none'}
                  onValueChange={(value) => handleAssignResponsable(value === 'none' ? null : value)}
                >
                  <SelectTrigger className="bg-input border-border text-foreground">
                    <SelectValue placeholder="Seleccionar funcionario" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    <SelectItem value="none">Sin asignar</SelectItem>
                    {funcionarios.map(f => (
                      <SelectItem key={f.id} value={f.id}>
                        {f.nombres} {f.apellidos}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <Button
                onClick={() => setAssignModalOpen(false)}
                className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/80"
              >
                Cerrar
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Detail Modal */}
      <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
        <DialogContent className="bg-card border-border max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-foreground">Detalle del Ambiente</DialogTitle>
          </DialogHeader>
          
          {selectedEnvironment && (
            <div className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Piso</p>
                  <p className="text-sm font-medium text-foreground">{selectedEnvironment.piso}</p>
                </div>
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">N° Ambiente</p>
                  <p className="text-sm font-medium text-foreground">{selectedEnvironment.numeroAmbiente}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Capacidad</p>
                  <p className="text-sm font-medium text-foreground">{selectedEnvironment.capacidad} personas</p>
                </div>
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Estado</p>
                  {getStatusBadge(selectedEnvironment.estado)}
                </div>
              </div>
              
              <div className="p-3 bg-secondary/50 rounded-lg">
                <p className="text-xs text-muted-foreground">Tipo de Coordinación</p>
                <p className="text-sm font-medium text-foreground">{selectedEnvironment.tipoCoordinacion}</p>
              </div>
              
              <div className="p-3 bg-secondary/50 rounded-lg">
                <p className="text-xs text-muted-foreground">Responsable</p>
                <p className="text-sm font-medium text-foreground">
                  {getResponsableName(selectedEnvironment.responsableId)}
                </p>
              </div>
              
              {/* Resources assigned */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  Recursos Asignados
                </p>
                <div className="space-y-2">
                  {getEnvironmentResources(selectedEnvironment.id).length === 0 ? (
                    <p className="text-sm text-muted-foreground p-3 bg-secondary/50 rounded-lg">
                      No hay recursos asignados
                    </p>
                  ) : (
                    getEnvironmentResources(selectedEnvironment.id).map(resource => (
                      <div key={resource.id} className="p-3 bg-secondary/50 rounded-lg flex justify-between items-center">
                        <div>
                          <p className="text-sm font-medium text-foreground">{resource.tipoRecurso}</p>
                          <p className="text-xs text-muted-foreground">{resource.marca} - {resource.modelo}</p>
                        </div>
                        <Badge variant="outline" className="bg-chart-2/20 text-chart-2 border-chart-2/30">
                          {resource.serial}
                        </Badge>
                      </div>
                    ))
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
      
      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">¿Eliminar ambiente?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Esta acción no se puede deshacer. El ambiente {selectedEnvironment?.numeroAmbiente} será eliminado permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-secondary text-secondary-foreground hover:bg-secondary/80">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
