'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { User, Mail, Phone, FileText, Briefcase, Shield } from 'lucide-react';
import type { User as UserType } from '@/lib/types';

interface ProfileModalProps {
  user: UserType;
  open: boolean;
  onClose: () => void;
}

export function ProfileModal({ user, open, onClose }: ProfileModalProps) {
  const getInitials = (nombres: string, apellidos: string) => {
    return `${nombres.charAt(0)}${apellidos.charAt(0)}`.toUpperCase();
  };
  
  const getStatusColor = (estado: string) => {
    switch (estado) {
      case 'ACTIVO':
        return 'bg-success/20 text-success border-success/30';
      case 'INACTIVO':
        return 'bg-muted text-muted-foreground border-muted';
      case 'BLOQUEADO':
        return 'bg-destructive/20 text-destructive border-destructive/30';
      default:
        return 'bg-muted text-muted-foreground border-muted';
    }
  };
  
  const getRoleBadgeColor = (rol: string) => {
    switch (rol) {
      case 'Administrador':
        return 'bg-primary/20 text-primary border-primary/30';
      case 'Guarda':
        return 'bg-chart-2/20 text-chart-2 border-chart-2/30';
      case 'Funcionario':
        return 'bg-chart-3/20 text-chart-3 border-chart-3/30';
      default:
        return 'bg-muted text-muted-foreground border-muted';
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground">Mi Perfil</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Avatar and Name */}
          <div className="flex flex-col items-center text-center">
            <Avatar className="w-20 h-20 mb-4">
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                {getInitials(user.nombres, user.apellidos)}
              </AvatarFallback>
            </Avatar>
            <h3 className="text-lg font-semibold text-foreground">
              {user.nombres} {user.apellidos}
            </h3>
            <div className="flex gap-2 mt-2">
              <Badge variant="outline" className={getRoleBadgeColor(user.rol)}>
                {user.rol}
              </Badge>
              <Badge variant="outline" className={getStatusColor(user.estado)}>
                {user.estado}
              </Badge>
            </div>
          </div>
          
          {/* Info Grid */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
              <FileText className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Documento</p>
                <p className="text-sm font-medium text-foreground">{user.documento}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
              <Mail className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Correo</p>
                <p className="text-sm font-medium text-foreground">{user.correo}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
              <Phone className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Teléfono</p>
                <p className="text-sm font-medium text-foreground">{user.telefono}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
              <Briefcase className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Tipo de Contrato</p>
                <p className="text-sm font-medium text-foreground">{user.tipoContrato}</p>
              </div>
            </div>
          </div>
          
          <Button
            onClick={onClose}
            className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/80"
          >
            Cerrar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
