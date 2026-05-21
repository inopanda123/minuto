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
import { Plus, Pencil, Trash2, Eye, Building2, AlertCircle, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import type { Resource, ResourceStatus, ResourceCategory, ResourceType } from '@/lib/types';
import { PISOS } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const RESOURCE_TYPES: Record<ResourceCategory, ResourceType[]> = {
  Hardware: ['Portátil', 'Computador', 'Mouse', 'Pad Mouse', 'Video Beam', 'Televisor'],
  Mobiliario: ['Mesa', 'Silla', 'Tablero'],
};

export default function RecursosPage() {
  const { resources, environments, users, addResource, updateResource, deleteResource, assignResourcesToEnvironment } = useStore();
  
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Multi-select state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Assign modal state
  const [assignPiso, setAssignPiso] = useState<number | null>(null);
  const [assignAmbiente, setAssignAmbiente] = useState<string>('');
  
  // Form state
  const [formData, setFormData] = useState({
    categoria: '' as ResourceCategory | '',
    tipoRecurso: '' as ResourceType | '',
    marca: '',
    serial: '',
    modelo: '',
    fechaIngreso: new Date(),
    estado: 'DISPONIBLE' as ResourceStatus,
    encargadoId: null as string | null,
    ambienteId: null as string | null,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const funcionarios = users.filter(u => u.rol === 'Funcionario' && u.estado === 'ACTIVO');
  
  const resetForm = () => {
    setFormData({
      categoria: '',
      tipoRecurso: '',
      marca: '',
      serial: '',
      modelo: '',
      fechaIngreso: new Date(),
      estado: 'DISPONIBLE',
      encargadoId: null,
      ambienteId: null,
    });
    setErrors({});
    setSelectedResource(null);
    setIsEditing(false);
  };
  
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.categoria) newErrors.categoria = 'La categoría es obligatoria.';
    if (!formData.tipoRecurso) newErrors.tipoRecurso = 'El tipo de recurso es obligatorio.';
    if (!formData.marca.trim()) newErrors.marca = 'La marca es obligatoria.';
    if (!formData.serial.trim()) newErrors.serial = 'El serial es obligatorio.';
    if (!formData.modelo.trim()) newErrors.modelo = 'El modelo es obligatorio.';
    if (!formData.fechaIngreso) newErrors.fechaIngreso = 'La fecha de ingreso es obligatoria.';
    else if (new Date(formData.fechaIngreso) > new Date()) newErrors.fechaIngreso = 'La fecha no puede ser futura.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = () => {
    if (!validateForm()) return;
    
    if (isEditing && selectedResource) {
      // Check for duplicate serial (excluding current)
      const otherResources = resources.filter(r => r.id !== selectedResource.id);
      if (otherResources.some(r => r.serial === formData.serial)) {
        setErrors(prev => ({ ...prev, serial: 'El serial ya está registrado.' }));
        return;
      }
      
      updateResource(selectedResource.id, formData as Omit<Resource, 'id'>);
      toast.success('Recurso actualizado exitosamente.');
    } else {
      const result = addResource(formData as Omit<Resource, 'id'>);
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
    }
    
    setModalOpen(false);
    resetForm();
  };
  
  const handleEdit = (resource: Resource) => {
    setSelectedResource(resource);
    setFormData({
      categoria: resource.categoria,
      tipoRecurso: resource.tipoRecurso,
      marca: resource.marca,
      serial: resource.serial,
      modelo: resource.modelo,
      fechaIngreso: new Date(resource.fechaIngreso),
      estado: resource.estado,
      encargadoId: resource.encargadoId,
      ambienteId: resource.ambienteId,
    });
    setIsEditing(true);
    setModalOpen(true);
  };
  
  const handleDelete = () => {
    if (selectedResource) {
      deleteResource(selectedResource.id);
      toast.success('Recurso eliminado exitosamente.');
      setDeleteDialogOpen(false);
      setSelectedResource(null);
    }
  };
  
  const handleAssignResources = () => {
    if (!assignAmbiente || selectedIds.length === 0) {
      toast.error('Seleccione un ambiente y al menos un recurso.');
      return;
    }
    
    assignResourcesToEnvironment(selectedIds, assignAmbiente);
    toast.success(`${selectedIds.length} recurso(s) asignado(s) exitosamente.`);
    setAssignModalOpen(false);
    setSelectedIds([]);
    setAssignPiso(null);
    setAssignAmbiente('');
  };
  
  const getStatusBadge = (estado: ResourceStatus) => {
    const variants: Record<ResourceStatus, string> = {
      DISPONIBLE: 'bg-success/20 text-success border-success/30',
      ASIGNADO: 'bg-chart-2/20 text-chart-2 border-chart-2/30',
      EN_MANTENIMIENTO: 'bg-warning/20 text-warning border-warning/30',
      DADO_DE_BAJA: 'bg-destructive/20 text-destructive border-destructive/30',
    };
    const labels: Record<ResourceStatus, string> = {
      DISPONIBLE: 'Disponible',
      ASIGNADO: 'Asignado',
      EN_MANTENIMIENTO: 'En Mantenimiento',
      DADO_DE_BAJA: 'Dado de Baja',
    };
    return <Badge variant="outline" className={variants[estado]}>{labels[estado]}</Badge>;
  };
  
  const getEnvironmentName = (ambienteId: string | null) => {
    if (!ambienteId) return 'Sin asignar';
    const env = environments.find(e => e.id === ambienteId);
    return env ? `Piso ${env.piso} - ${env.numeroAmbiente}` : 'Sin asignar';
  };
  
  const getEncargadoName = (encargadoId: string | null) => {
    if (!encargadoId) return 'Sin asignar';
    const user = users.find(u => u.id === encargadoId);
    return user ? `${user.nombres} ${user.apellidos}` : 'Sin asignar';
  };
  
  const filteredEnvironments = assignPiso
    ? environments.filter(e => e.piso === assignPiso)
    : [];
  
  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'categoria', label: 'Categoría', sortable: true },
    { key: 'tipoRecurso', label: 'Tipo', sortable: true },
    { key: 'marca', label: 'Marca' },
    { key: 'serial', label: 'Serial' },
    { key: 'modelo', label: 'Modelo' },
    {
      key: 'fechaIngreso',
      label: 'F. Ingreso',
      render: (r: Resource) => format(new Date(r.fechaIngreso), 'dd/MM/yyyy', { locale: es }),
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (r: Resource) => getStatusBadge(r.estado),
    },
    {
      key: 'ambienteId',
      label: 'Ambiente',
      render: (r: Resource) => (
        <span className={r.ambienteId ? 'text-foreground' : 'text-muted-foreground'}>
          {getEnvironmentName(r.ambienteId)}
        </span>
      ),
    },
  ];
  
  const filters = [
    {
      key: 'categoria',
      label: 'Categoría',
      options: [
        { value: 'Hardware', label: 'Hardware' },
        { value: 'Mobiliario', label: 'Mobiliario' },
      ],
    },
    {
      key: 'estado',
      label: 'Estado',
      options: [
        { value: 'DISPONIBLE', label: 'Disponible' },
        { value: 'ASIGNADO', label: 'Asignado' },
        { value: 'EN_MANTENIMIENTO', label: 'En Mantenimiento' },
        { value: 'DADO_DE_BAJA', label: 'Dado de Baja' },
      ],
    },
  ];
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestión de Recursos</h1>
          <p className="text-muted-foreground">Administra los recursos físicos del edificio</p>
        </div>
        <div className="flex gap-2">
          {selectedIds.length > 0 && (
            <Button
              onClick={() => setAssignModalOpen(true)}
              variant="outline"
              className="border-chart-2 text-chart-2 hover:bg-chart-2/10"
            >
              <MapPin className="w-4 h-4 mr-2" />
              Asignar ({selectedIds.length})
            </Button>
          )}
          <Button
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Recurso
          </Button>
        </div>
      </div>
      
      {/* Data Table */}
      <DataTable
        data={resources}
        columns={columns}
        filters={filters}
        searchPlaceholder="Buscar por serial, marca o modelo..."
        searchKeys={['serial', 'marca', 'modelo', 'tipoRecurso']}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        actions={(resource: Resource) => (
          <div className="flex items-center gap-2 justify-end">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedResource(resource);
                setDetailModalOpen(true);
              }}
              className="text-muted-foreground hover:text-foreground"
            >
              <Eye className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleEdit(resource)}
              className="text-muted-foreground hover:text-primary"
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedResource(resource);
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
              {isEditing ? 'Editar Recurso' : 'Nuevo Recurso'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-foreground">Categoría</Label>
                <Select
                  value={formData.categoria}
                  onValueChange={(value) => setFormData(prev => ({
                    ...prev,
                    categoria: value as ResourceCategory,
                    tipoRecurso: '',
                  }))}
                >
                  <SelectTrigger className={`bg-input border-border text-foreground ${errors.categoria ? 'border-destructive' : ''}`}>
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    <SelectItem value="Hardware">Hardware</SelectItem>
                    <SelectItem value="Mobiliario">Mobiliario</SelectItem>
                  </SelectContent>
                </Select>
                {errors.categoria && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.categoria}
                  </p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label className="text-foreground">Tipo de Recurso</Label>
                <Select
                  value={formData.tipoRecurso}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, tipoRecurso: value as ResourceType }))}
                  disabled={!formData.categoria}
                >
                  <SelectTrigger className={`bg-input border-border text-foreground ${errors.tipoRecurso ? 'border-destructive' : ''}`}>
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    {formData.categoria && RESOURCE_TYPES[formData.categoria].map(type => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.tipoRecurso && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.tipoRecurso}
                  </p>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-foreground">Marca</Label>
                <Input
                  value={formData.marca}
                  onChange={(e) => setFormData(prev => ({ ...prev, marca: e.target.value }))}
                  className={`bg-input border-border text-foreground ${errors.marca ? 'border-destructive' : ''}`}
                />
                {errors.marca && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.marca}
                  </p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label className="text-foreground">Modelo</Label>
                <Input
                  value={formData.modelo}
                  onChange={(e) => setFormData(prev => ({ ...prev, modelo: e.target.value }))}
                  className={`bg-input border-border text-foreground ${errors.modelo ? 'border-destructive' : ''}`}
                />
                {errors.modelo && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.modelo}
                  </p>
                )}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-foreground">Serial</Label>
              <Input
                value={formData.serial}
                onChange={(e) => setFormData(prev => ({ ...prev, serial: e.target.value }))}
                className={`bg-input border-border text-foreground ${errors.serial ? 'border-destructive' : ''}`}
              />
              {errors.serial && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.serial}
                </p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label className="text-foreground">Fecha de Ingreso</Label>
              <Input
                type="date"
                value={format(formData.fechaIngreso, 'yyyy-MM-dd')}
                onChange={(e) => setFormData(prev => ({ ...prev, fechaIngreso: new Date(e.target.value) }))}
                max={format(new Date(), 'yyyy-MM-dd')}
                className={`bg-input border-border text-foreground ${errors.fechaIngreso ? 'border-destructive' : ''}`}
              />
              {errors.fechaIngreso && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.fechaIngreso}
                </p>
              )}
            </div>
            
            {isEditing && (
              <div className="space-y-2">
                <Label className="text-foreground">Estado</Label>
                <Select
                  value={formData.estado}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, estado: value as ResourceStatus }))}
                >
                  <SelectTrigger className="bg-input border-border text-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    <SelectItem value="DISPONIBLE">Disponible</SelectItem>
                    <SelectItem value="ASIGNADO">Asignado</SelectItem>
                    <SelectItem value="EN_MANTENIMIENTO">En Mantenimiento</SelectItem>
                    <SelectItem value="DADO_DE_BAJA">Dado de Baja</SelectItem>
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
      
      {/* Assign Modal */}
      <Dialog open={assignModalOpen} onOpenChange={(open) => {
        if (!open) {
          setAssignPiso(null);
          setAssignAmbiente('');
        }
        setAssignModalOpen(open);
      }}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle className="text-foreground">Asignar Recursos a Ambiente</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 pt-4">
            <p className="text-muted-foreground">
              Recursos seleccionados: <span className="text-foreground font-medium">{selectedIds.length}</span>
            </p>
            
            <div className="space-y-2">
              <Label className="text-foreground">Piso</Label>
              <Select
                value={assignPiso ? String(assignPiso) : ''}
                onValueChange={(value) => {
                  setAssignPiso(Number(value));
                  setAssignAmbiente('');
                }}
              >
                <SelectTrigger className="bg-input border-border text-foreground">
                  <SelectValue placeholder="Seleccionar piso" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {PISOS.map(piso => (
                    <SelectItem key={piso} value={String(piso)}>Piso {piso}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label className="text-foreground">Ambiente</Label>
              <Select
                value={assignAmbiente}
                onValueChange={setAssignAmbiente}
                disabled={!assignPiso}
              >
                <SelectTrigger className="bg-input border-border text-foreground">
                  <SelectValue placeholder="Seleccionar ambiente" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {filteredEnvironments.map(env => (
                    <SelectItem key={env.id} value={env.id}>
                      {env.numeroAmbiente} - {env.tipoCoordinacion}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setAssignModalOpen(false)}
                className="flex-1 border-border text-foreground"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleAssignResources}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Asignar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Detail Modal */}
      <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
        <DialogContent className="bg-card border-border max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-foreground">Detalle del Recurso</DialogTitle>
          </DialogHeader>
          
          {selectedResource && (
            <div className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Categoría</p>
                  <p className="text-sm font-medium text-foreground">{selectedResource.categoria}</p>
                </div>
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Tipo</p>
                  <p className="text-sm font-medium text-foreground">{selectedResource.tipoRecurso}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Marca</p>
                  <p className="text-sm font-medium text-foreground">{selectedResource.marca}</p>
                </div>
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Modelo</p>
                  <p className="text-sm font-medium text-foreground">{selectedResource.modelo}</p>
                </div>
              </div>
              
              <div className="p-3 bg-secondary/50 rounded-lg">
                <p className="text-xs text-muted-foreground">Serial</p>
                <p className="text-sm font-medium text-foreground">{selectedResource.serial}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Fecha de Ingreso</p>
                  <p className="text-sm font-medium text-foreground">
                    {format(new Date(selectedResource.fechaIngreso), 'dd/MM/yyyy', { locale: es })}
                  </p>
                </div>
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Estado</p>
                  {getStatusBadge(selectedResource.estado)}
                </div>
              </div>
              
              <div className="p-3 bg-secondary/50 rounded-lg">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Building2 className="w-3 h-3" />
                  Ambiente Asignado
                </p>
                <p className="text-sm font-medium text-foreground">
                  {getEnvironmentName(selectedResource.ambienteId)}
                </p>
              </div>
              
              <div className="p-3 bg-secondary/50 rounded-lg">
                <p className="text-xs text-muted-foreground">Encargado</p>
                <p className="text-sm font-medium text-foreground">
                  {getEncargadoName(selectedResource.encargadoId)}
                </p>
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
            <AlertDialogTitle className="text-foreground">¿Eliminar recurso?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Esta acción no se puede deshacer. El recurso con serial {selectedResource?.serial} será eliminado permanentemente.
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
