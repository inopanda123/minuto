// User States
export type UserStatus = 'ACTIVO' | 'INACTIVO' | 'BLOQUEADO';

// Environment States
export type EnvironmentStatus = 'DISPONIBLE' | 'PENDIENTE_APERTURA' | 'ABIERTO' | 'PENDIENTE_CIERRE' | 'EN_MANTENIMIENTO';

// Resource States
export type ResourceStatus = 'DISPONIBLE' | 'ASIGNADO' | 'EN_MANTENIMIENTO' | 'DADO_DE_BAJA';

// Request States
export type RequestStatus = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | 'FINALIZADA' | 'CANCELADA';

// User Roles
export type UserRole = 'Administrador' | 'Guarda' | 'Funcionario';

// Contract Types
export type ContractType = 'Planta' | 'Contratista';

// Event Types
export type EventType = 'Formación' | 'Evento' | 'Reunión' | 'Actividad';

// Request Types
export type RequestType = 'APERTURA' | 'CIERRE';

// Resource Categories
export type ResourceCategory = 'Mobiliario' | 'Hardware';

// Resource Types
export type ResourceType = 'Portátil' | 'Computador' | 'Mouse' | 'Pad Mouse' | 'Mesa' | 'Silla' | 'Video Beam' | 'Televisor' | 'Tablero';

// Coordination Types
export type CoordinationType = 'Académica' | 'Administrativa' | 'Bienestar' | 'Investigación';

// User Interface
export interface User {
  id: string;
  nombres: string;
  apellidos: string;
  documento: string;
  correo: string;
  telefono: string;
  rol: UserRole;
  tipoContrato: ContractType;
  estado: UserStatus;
  password: string;
  failedAttempts: number;
  lockedUntil: Date | null;
  avatar?: string;
}

// Environment Interface
export interface Environment {
  id: string;
  piso: number;
  numeroAmbiente: string;
  capacidad: number;
  estado: EnvironmentStatus;
  tipoCoordinacion: CoordinationType;
  responsableId: string | null;
}

// Resource Interface
export interface Resource {
  id: string;
  categoria: ResourceCategory;
  tipoRecurso: ResourceType;
  marca: string;
  serial: string;
  modelo: string;
  fechaIngreso: Date;
  estado: ResourceStatus;
  encargadoId: string | null;
  ambienteId: string | null;
}

// Request Interface
export interface Request {
  id: string;
  funcionarioId: string;
  ambienteId: string;
  tipoSolicitud: RequestType;
  tipoEvento?: EventType;
  estado: RequestStatus;
  fechaApertura: Date;
  fechaCierre?: Date;
  novedades?: string;
  observacionesGuarda?: string;
  guardaId?: string;
  recursosChecklist?: { resourceId: string; checked: boolean }[];
}

// Floor options
export const PISOS = [2, 3, 7, 8, 9, 10, 11, 12, 14] as const;
