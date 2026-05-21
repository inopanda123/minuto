'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, FileText, AlertCircle, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useStore } from '@/lib/store';

export default function LoginPage() {
  const router = useRouter();
  const login = useStore((state) => state.login);
  
  const [documento, setDocumento] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ documento?: string; password?: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  
  // Recovery modal state
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [recoveryDocumento, setRecoveryDocumento] = useState('');
  const [recoveryError, setRecoveryError] = useState('');
  
  const validateDocumento = (value: string) => {
    if (!value) return 'El documento es obligatorio.';
    if (!/^\d+$/.test(value)) return 'El documento solo debe contener números.';
    if (value.length < 8 || value.length > 10) return 'El documento debe tener entre 8 y 10 dígitos.';
    return '';
  };
  
  const validatePassword = (value: string) => {
    if (!value) return 'La contraseña es obligatoria.';
    if (value.length < 8 || value.length > 20) return 'La contraseña debe tener entre 8 y 20 caracteres.';
    return '';
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const documentoError = validateDocumento(documento);
    const passwordError = validatePassword(password);
    
    if (documentoError || passwordError) {
      setErrors({ documento: documentoError, password: passwordError });
      return;
    }
    
    setErrors({});
    setIsLoading(true);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const result = login(documento, password);
    
    setIsLoading(false);
    
    if (result.success) {
      toast.success('Inicio de sesión exitoso');
      const user = useStore.getState().currentUser;
      if (user) {
        switch (user.rol) {
          case 'Administrador':
            router.push('/admin');
            break;
          case 'Guarda':
            router.push('/guarda');
            break;
          case 'Funcionario':
            router.push('/funcionario');
            break;
        }
      }
    } else {
      toast.error(result.message);
      if (result.remainingAttempts !== undefined && result.remainingAttempts > 0) {
        toast.warning(`Intentos restantes: ${result.remainingAttempts}`);
      }
    }
  };
  
  const handleRecovery = () => {
    const error = validateDocumento(recoveryDocumento);
    if (error) {
      setRecoveryError(error);
      return;
    }
    
    const users = useStore.getState().users;
    const user = users.find(u => u.documento === recoveryDocumento);
    
    if (user) {
      toast.success('Se ha enviado un enlace de recuperación a su correo electrónico.');
      setRecoveryOpen(false);
      setRecoveryDocumento('');
      setRecoveryError('');
    } else {
      setRecoveryError('El documento no se encuentra registrado.');
    }
  };
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-chart-2/5 rounded-full blur-3xl" />
      </div>
      
      <Card className="w-full max-w-md relative z-10 border-border/50 bg-card/80 backdrop-blur-sm">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center">
            <FileText className="w-8 h-8 text-primary" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold text-foreground">DigiMinuta</CardTitle>
            <CardDescription className="text-muted-foreground">
              Sistema de Gestión Institucional
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="documento" className="text-foreground">Documento</Label>
              <div className="relative">
                <Input
                  id="documento"
                  type="text"
                  placeholder="Ingrese su documento"
                  value={documento}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setDocumento(value);
                    if (errors.documento) setErrors(prev => ({ ...prev, documento: '' }));
                  }}
                  className={`bg-input border-border text-foreground placeholder:text-muted-foreground ${errors.documento ? 'border-destructive' : ''}`}
                />
              </div>
              {errors.documento && (
                <p className="text-sm text-destructive flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.documento}
                </p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground">Contraseña</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Ingrese su contraseña"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors(prev => ({ ...prev, password: '' }));
                  }}
                  className={`bg-input border-border text-foreground placeholder:text-muted-foreground pr-10 ${errors.password ? 'border-destructive' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-destructive flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.password}
                </p>
              )}
            </div>
            
            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Ingresando...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Ingresar
                </span>
              )}
            </Button>
            
            <Dialog open={recoveryOpen} onOpenChange={setRecoveryOpen}>
              <DialogTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full text-muted-foreground hover:text-foreground"
                >
                  Olvidé mi contraseña
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border">
                <DialogHeader>
                  <DialogTitle className="text-foreground">Recuperar Contraseña</DialogTitle>
                  <DialogDescription className="text-muted-foreground">
                    Ingrese su documento para recibir un enlace de recuperación.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="recovery-documento" className="text-foreground">Documento</Label>
                    <Input
                      id="recovery-documento"
                      type="text"
                      placeholder="Ingrese su documento"
                      value={recoveryDocumento}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                        setRecoveryDocumento(value);
                        setRecoveryError('');
                      }}
                      className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                    />
                    {recoveryError && (
                      <p className="text-sm text-destructive flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" />
                        {recoveryError}
                      </p>
                    )}
                  </div>
                  <Button
                    type="button"
                    onClick={handleRecovery}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Enviar enlace de recuperación
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </form>
          
          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-xs text-center text-muted-foreground">
              Usuarios de prueba:
            </p>
            <div className="mt-2 text-xs text-muted-foreground space-y-1">
              <p><span className="text-foreground">Administrador:</span> 0987654321</p>
              <p><span className="text-foreground">Guarda:</span> 1234567890</p>
              <p><span className="text-foreground">Funcionario:</span> 1122334455</p>
              <p className="text-primary">Contraseña: Digiminuta2026*</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
