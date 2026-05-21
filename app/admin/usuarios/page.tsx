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
import { Plus, Pencil, Trash2, Eye, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import type { User, UserRole, ContractType, UserStatus } from '@/lib/types';

export default function UsuariosPage() {
  const { users, addUser, updateUser, deleteUser } = useStore();
  
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    nombres: '',
    apellidos: '',
    documento: '',
    correo: '',
    telefono: '',
    rol: '' as UserRole | '',
    tipoContrato: '' as ContractType | '',
    estado: 'ACTIVO' as UserStatus,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const resetForm = () => {
    setFormData({
      nombres: '',
      apellidos: '',
      documento: '',
      correo: '',
      telefono: '',
      rol: '',
      tipoContrato: '',
      estado: 'ACTIVO',
    });
    setErrors({});
    setSelectedUser(null);
    setIsEditing(false);
  };
  
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.nombres.trim()) newErrors.nombres = 'Los nombres son obligatorios.';
    else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(formData.nombres)) newErrors.nombres = 'Solo se permiten letras.';
    
    if (!formData.apellidos.trim()) newErrors.apellidos = 'Los apellidos son obligatorios.';
    else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(formData.apellidos)) newErrors.apellidos = 'Solo se permiten letras.';
    
    if (!formData.documento) newErrors.documento = 'El documento es obligatorio.';
    else if (!/^\d{8,10}$/.test(formData.documento)) newErrors.documento = 'El documento debe tener entre 8 y 10 dígitos.';
    
    if (!formData.correo.trim()) newErrors.correo = 'El correo es obligatorio.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.correo)) newErrors.correo = 'Correo inválido.';
    
    if (!formData.telefono) newErrors.telefono = 'El teléfono es obligatorio.';
    else if (!/^\d{10}$/.test(formData.telefono)) newErrors.telefono = 'El teléfono debe tener 10 dígitos.';
    
    if (!formData.rol) newErrors.rol = 'El rol es obligatorio.';
    if (!formData.tipoContrato) newErrors.tipoContrato = 'El tipo de contrato es obligatorio.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = () => {
    if (!validateForm()) return;
    
    if (isEditing && selectedUser) {
      // Check for duplicates (excluding current user)
      const otherUsers = users.filter(u => u.id !== selectedUser.id);
      if (otherUsers.some(u => u.documento === formData.documento)) {
        setErrors(prev => ({ ...prev, documento: 'El documento ya está registrado.' }));
        return;
      }
      if (otherUsers.some(u => u.correo === formData.correo)) {
        setErrors(prev => ({ ...prev, correo: 'El correo ya está registrado.' }));
        return;
      }
      
      updateUser(selectedUser.id, formData as Omit<User, 'id' | 'password' | 'failedAttempts' | 'lockedUntil'>);
      toast.success('Usuario actualizado exitosamente.');
    } else {
      const result = addUser(formData as Omit<User, 'id' | 'password' | 'failedAttempts' | 'lockedUntil'>);
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
    }
    
    setModalOpen(false);
    resetForm();
  };
  
  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setFormData({
      nombres: user.nombres,
      apellidos: user.apellidos,
      documento: user.documento,
      correo: user.correo,
      telefono: user.telefono,
      rol: user.rol,
      tipoContrato: user.tipoContrato,
      estado: user.estado,
    });
    setIsEditing(true);
    setModalOpen(true);
  };
  
  const handleDelete = () => {
    if (selectedUser) {
      deleteUser(selectedUser.id);
      toast.success('Usuario eliminado exitosamente.');
      setDeleteDialogOpen(false);
      setSelectedUser(null);
    }
  };
  
  const getStatusBadge = (estado: UserStatus) => {
    const variants: Record<UserStatus, string> = {
      ACTIVO: 'bg-success/20 text-success border-success/30',
      INACTIVO: 'bg-muted text-muted-foreground border-muted',
      BLOQUEADO: 'bg-destructive/20 text-destructive border-destructive/30',
    };
    return <Badge variant="outline" className={variants[estado]}>{estado}</Badge>;
  };
  
  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'nombres', label: 'Nombres', sortable: true },
    { key: 'apellidos', label: 'Apellidos', sortable: true },
    { key: 'documento', label: 'Documento', sortable: true },
    { key: 'correo', label: 'Correo' },
    { key: 'telefono', label: 'Teléfono' },
    { key: 'rol', label: 'Rol', sortable: true },
    { key: 'tipoContrato', label: 'Contrato' },
    {
      key: 'estado',
      label: 'Estado',
      render: (user: User) => getStatusBadge(user.estado),
    },
  ];
  
  const filters = [
    {
      key: 'rol',
      label: 'Rol',
      options: [
        { value: 'Administrador', label: 'Administrador' },
        { value: 'Guarda', label: 'Guarda' },
        { value: 'Funcionario', label: 'Funcionario' },
      ],
    },
    {
      key: 'estado',
      label: 'Estado',
      options: [
        { value: 'ACTIVO', label: 'Activo' },
        { value: 'INACTIVO', label: 'Inactivo' },
        { value: 'BLOQUEADO', label: 'Bloqueado' },
      ],
    },
  ];
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestión de Usuarios</h1>
          <p className="text-muted-foreground">Administra los usuarios del sistema</p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setModalOpen(true);
          }}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Usuario
        </Button>
      </div>
      
      {/* Data Table */}
      <DataTable
        data={users}
        columns={columns}
        filters={filters}
        searchPlaceholder="Buscar por nombre, documento o correo..."
        searchKeys={['nombres', 'apellidos', 'documento', 'correo']}
        actions={(user: User) => (
          <div className="flex items-center gap-2 justify-end">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedUser(user);
                setDetailModalOpen(true);
              }}
              className="text-muted-foreground hover:text-foreground"
            >
              <Eye className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleEdit(user)}
              className="text-muted-foreground hover:text-primary"
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedUser(user);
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
              {isEditing ? 'Editar Usuario' : 'Nuevo Usuario'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-foreground">Nombres</Label>
                <Input
                  value={formData.nombres}
                  onChange={(e) => setFormData(prev => ({ ...prev, nombres: e.target.value }))}
                  className={`bg-input border-border text-foreground ${errors.nombres ? 'border-destructive' : ''}`}
                />
                {errors.nombres && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.nombres}
                  </p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label className="text-foreground">Apellidos</Label>
                <Input
                  value={formData.apellidos}
                  onChange={(e) => setFormData(prev => ({ ...prev, apellidos: e.target.value }))}
                  className={`bg-input border-border text-foreground ${errors.apellidos ? 'border-destructive' : ''}`}
                />
                {errors.apellidos && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.apellidos}
                  </p>
                )}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-foreground">Documento</Label>
              <Input
                value={formData.documento}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                  setFormData(prev => ({ ...prev, documento: value }));
                }}
                className={`bg-input border-border text-foreground ${errors.documento ? 'border-destructive' : ''}`}
              />
              {errors.documento && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.documento}
                </p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label className="text-foreground">Correo</Label>
              <Input
                type="email"
                value={formData.correo}
                onChange={(e) => setFormData(prev => ({ ...prev, correo: e.target.value }))}
                className={`bg-input border-border text-foreground ${errors.correo ? 'border-destructive' : ''}`}
              />
              {errors.correo && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.correo}
                </p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label className="text-foreground">Teléfono</Label>
              <Input
                value={formData.telefono}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                  setFormData(prev => ({ ...prev, telefono: value }));
                }}
                className={`bg-input border-border text-foreground ${errors.telefono ? 'border-destructive' : ''}`}
              />
              {errors.telefono && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.telefono}
                </p>
              )}
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-foreground">Rol</Label>
                <Select
                  value={formData.rol}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, rol: value as UserRole }))}
                >
                  <SelectTrigger className={`bg-input border-border text-foreground ${errors.rol ? 'border-destructive' : ''}`}>
                    <SelectValue placeholder="Seleccionar rol" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    <SelectItem value="Administrador">Administrador</SelectItem>
                    <SelectItem value="Guarda">Guarda</SelectItem>
                    <SelectItem value="Funcionario">Funcionario</SelectItem>
                  </SelectContent>
                </Select>
                {errors.rol && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.rol}
                  </p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label className="text-foreground">Tipo de Contrato</Label>
                <Select
                  value={formData.tipoContrato}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, tipoContrato: value as ContractType }))}
                >
                  <SelectTrigger className={`bg-input border-border text-foreground ${errors.tipoContrato ? 'border-destructive' : ''}`}>
                    <SelectValue placeholder="Seleccionar tipo" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    <SelectItem value="Planta">Planta</SelectItem>
                    <SelectItem value="Contratista">Contratista</SelectItem>
                  </SelectContent>
                </Select>
                {errors.tipoContrato && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.tipoContrato}
                  </p>
                )}
              </div>
            </div>
            
            {isEditing && (
              <div className="space-y-2">
                <Label className="text-foreground">Estado</Label>
                <Select
                  value={formData.estado}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, estado: value as UserStatus }))}
                >
                  <SelectTrigger className="bg-input border-border text-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    <SelectItem value="ACTIVO">Activo</SelectItem>
                    <SelectItem value="INACTIVO">Inactivo</SelectItem>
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
      
      {/* Detail Modal */}
      <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle className="text-foreground">Detalle del Usuario</DialogTitle>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">ID</p>
                  <p className="text-sm font-medium text-foreground">{selectedUser.id}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Estado</p>
                  {getStatusBadge(selectedUser.estado)}
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Nombres</p>
                  <p className="text-sm font-medium text-foreground">{selectedUser.nombres}</p>
                </div>
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Apellidos</p>
                  <p className="text-sm font-medium text-foreground">{selectedUser.apellidos}</p>
                </div>
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Documento</p>
                  <p className="text-sm font-medium text-foreground">{selectedUser.documento}</p>
                </div>
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Correo</p>
                  <p className="text-sm font-medium text-foreground">{selectedUser.correo}</p>
                </div>
                <div className="p-3 bg-secondary/50 rounded-lg">
                  <p className="text-xs text-muted-foreground">Teléfono</p>
                  <p className="text-sm font-medium text-foreground">{selectedUser.telefono}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-secondary/50 rounded-lg">
                    <p className="text-xs text-muted-foreground">Rol</p>
                    <p className="text-sm font-medium text-foreground">{selectedUser.rol}</p>
                  </div>
                  <div className="p-3 bg-secondary/50 rounded-lg">
                    <p className="text-xs text-muted-foreground">Contrato</p>
                    <p className="text-sm font-medium text-foreground">{selectedUser.tipoContrato}</p>
                  </div>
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
            <AlertDialogTitle className="text-foreground">¿Eliminar usuario?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Esta acción no se puede deshacer. El usuario {selectedUser?.nombres} {selectedUser?.apellidos} será eliminado permanentemente.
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
