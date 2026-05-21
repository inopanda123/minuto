import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Environment, Resource, Request, UserRole } from './types';

// Initial test users
const initialUsers: User[] = [
  {
    id: '1',
    nombres: 'Nicole Daniela',
    apellidos: 'Gonzalez Rodriguez',
    documento: '1234567890',
    correo: 'nicole.gonzalez@digiminuta.com',
    telefono: '3001234567',
    rol: 'Guarda',
    tipoContrato: 'Planta',
    estado: 'ACTIVO',
    password: 'Digiminuta2026*',
    failedAttempts: 0,
    lockedUntil: null,
  },
  {
    id: '2',
    nombres: 'Alex Alfredo',
    apellidos: 'Quemba Lopez',
    documento: '0987654321',
    correo: 'alex.quemba@digiminuta.com',
    telefono: '3109876543',
    rol: 'Administrador',
    tipoContrato: 'Planta',
    estado: 'ACTIVO',
    password: 'Digiminuta2026*',
    failedAttempts: 0,
    lockedUntil: null,
  },
  {
    id: '3',
    nombres: 'Valerie Nicolle',
    apellidos: 'Castro Bernal',
    documento: '1122334455',
    correo: 'valerie.castro@digiminuta.com',
    telefono: '3201122334',
    rol: 'Funcionario',
    tipoContrato: 'Contratista',
    estado: 'ACTIVO',
    password: 'Digiminuta2026*',
    failedAttempts: 0,
    lockedUntil: null,
  },
];

// Initial environments
const initialEnvironments: Environment[] = [
  { id: '1', piso: 2, numeroAmbiente: '201', capacidad: 30, estado: 'DISPONIBLE', tipoCoordinacion: 'Académica', responsableId: '3' },
  { id: '2', piso: 2, numeroAmbiente: '202', capacidad: 25, estado: 'DISPONIBLE', tipoCoordinacion: 'Académica', responsableId: null },
  { id: '3', piso: 3, numeroAmbiente: '301', capacidad: 40, estado: 'ABIERTO', tipoCoordinacion: 'Administrativa', responsableId: '3' },
  { id: '4', piso: 3, numeroAmbiente: '302', capacidad: 20, estado: 'EN_MANTENIMIENTO', tipoCoordinacion: 'Bienestar', responsableId: null },
  { id: '5', piso: 7, numeroAmbiente: '701', capacidad: 50, estado: 'DISPONIBLE', tipoCoordinacion: 'Investigación', responsableId: null },
  { id: '6', piso: 8, numeroAmbiente: '801', capacidad: 35, estado: 'DISPONIBLE', tipoCoordinacion: 'Académica', responsableId: '3' },
  { id: '7', piso: 9, numeroAmbiente: '901', capacidad: 45, estado: 'DISPONIBLE', tipoCoordinacion: 'Administrativa', responsableId: null },
  { id: '8', piso: 10, numeroAmbiente: '1001', capacidad: 30, estado: 'DISPONIBLE', tipoCoordinacion: 'Bienestar', responsableId: null },
];

// Initial resources
const initialResources: Resource[] = [
  { id: '1', categoria: 'Hardware', tipoRecurso: 'Portátil', marca: 'Dell', serial: 'DL001', modelo: 'Latitude 5520', fechaIngreso: new Date('2024-01-15'), estado: 'ASIGNADO', encargadoId: '3', ambienteId: '1' },
  { id: '2', categoria: 'Hardware', tipoRecurso: 'Computador', marca: 'HP', serial: 'HP002', modelo: 'ProDesk 400', fechaIngreso: new Date('2024-02-20'), estado: 'DISPONIBLE', encargadoId: null, ambienteId: null },
  { id: '3', categoria: 'Hardware', tipoRecurso: 'Video Beam', marca: 'Epson', serial: 'EP003', modelo: 'PowerLite', fechaIngreso: new Date('2024-03-10'), estado: 'ASIGNADO', encargadoId: null, ambienteId: '1' },
  { id: '4', categoria: 'Mobiliario', tipoRecurso: 'Mesa', marca: 'Muebles SA', serial: 'MS004', modelo: 'Escritorio Ejecutivo', fechaIngreso: new Date('2024-01-05'), estado: 'ASIGNADO', encargadoId: null, ambienteId: '1' },
  { id: '5', categoria: 'Mobiliario', tipoRecurso: 'Silla', marca: 'Ergon', serial: 'ER005', modelo: 'Silla Ergonómica', fechaIngreso: new Date('2024-01-05'), estado: 'ASIGNADO', encargadoId: null, ambienteId: '1' },
  { id: '6', categoria: 'Hardware', tipoRecurso: 'Televisor', marca: 'Samsung', serial: 'SM006', modelo: 'Smart TV 55', fechaIngreso: new Date('2024-04-01'), estado: 'DISPONIBLE', encargadoId: null, ambienteId: null },
  { id: '7', categoria: 'Hardware', tipoRecurso: 'Mouse', marca: 'Logitech', serial: 'LG007', modelo: 'MX Master', fechaIngreso: new Date('2024-02-15'), estado: 'ASIGNADO', encargadoId: '3', ambienteId: '1' },
  { id: '8', categoria: 'Mobiliario', tipoRecurso: 'Tablero', marca: 'Tableros SA', serial: 'TB008', modelo: 'Tablero Acrílico', fechaIngreso: new Date('2024-01-20'), estado: 'ASIGNADO', encargadoId: null, ambienteId: '3' },
  { id: '9', categoria: 'Hardware', tipoRecurso: 'Portátil', marca: 'Lenovo', serial: 'LN009', modelo: 'ThinkPad T14', fechaIngreso: new Date('2024-05-01'), estado: 'EN_MANTENIMIENTO', encargadoId: null, ambienteId: null },
  { id: '10', categoria: 'Mobiliario', tipoRecurso: 'Silla', marca: 'Ergon', serial: 'ER010', modelo: 'Silla Ejecutiva', fechaIngreso: new Date('2024-03-15'), estado: 'DADO_DE_BAJA', encargadoId: null, ambienteId: null },
];

// Initial requests
const initialRequests: Request[] = [
  {
    id: '1',
    funcionarioId: '3',
    ambienteId: '3',
    tipoSolicitud: 'APERTURA',
    tipoEvento: 'Formación',
    estado: 'APROBADA',
    fechaApertura: new Date('2024-05-15T08:00:00'),
    guardaId: '1',
    recursosChecklist: [
      { resourceId: '8', checked: true },
    ],
  },
];

interface AppState {
  // Auth
  currentUser: User | null;
  isAuthenticated: boolean;
  
  // Data
  users: User[];
  environments: Environment[];
  resources: Resource[];
  requests: Request[];
  
  // Auth actions
  login: (documento: string, password: string) => { success: boolean; message: string; remainingAttempts?: number };
  logout: () => void;
  
  // User actions
  addUser: (user: Omit<User, 'id' | 'failedAttempts' | 'lockedUntil' | 'password'>) => { success: boolean; message: string };
  updateUser: (id: string, data: Partial<User>) => void;
  deleteUser: (id: string) => void;
  
  // Environment actions
  addEnvironment: (env: Omit<Environment, 'id'>) => void;
  updateEnvironment: (id: string, data: Partial<Environment>) => void;
  deleteEnvironment: (id: string) => void;
  
  // Resource actions
  addResource: (resource: Omit<Resource, 'id'>) => { success: boolean; message: string };
  updateResource: (id: string, data: Partial<Resource>) => void;
  deleteResource: (id: string) => void;
  assignResourcesToEnvironment: (resourceIds: string[], ambienteId: string) => void;
  
  // Request actions
  createRequest: (request: Omit<Request, 'id'>) => { success: boolean; message: string };
  updateRequest: (id: string, data: Partial<Request>) => void;
  approveRequest: (requestId: string, guardaId: string, observaciones?: string, checklist?: { resourceId: string; checked: boolean }[]) => void;
  rejectRequest: (requestId: string, guardaId: string, justificacion: string) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      currentUser: null,
      isAuthenticated: false,
      users: initialUsers,
      environments: initialEnvironments,
      resources: initialResources,
      requests: initialRequests,
      
      // Auth actions
      login: (documento, password) => {
        const users = get().users;
        const user = users.find(u => u.documento === documento);
        
        if (!user) {
          return { success: false, message: 'Documento o contraseña incorrectos.' };
        }
        
        // Check if locked
        if (user.lockedUntil && new Date() < new Date(user.lockedUntil)) {
          const remainingMinutes = Math.ceil((new Date(user.lockedUntil).getTime() - Date.now()) / 60000);
          return { success: false, message: `Cuenta bloqueada. Intente nuevamente en ${remainingMinutes} minutos.` };
        }
        
        // Check if user is blocked
        if (user.estado === 'BLOQUEADO') {
          return { success: false, message: 'Su cuenta ha sido bloqueada. Contacte al administrador.' };
        }
        
        // Check if user is inactive
        if (user.estado === 'INACTIVO') {
          return { success: false, message: 'Su cuenta está inactiva. Contacte al administrador.' };
        }
        
        // Verify password
        if (user.password !== password) {
          const newAttempts = user.failedAttempts + 1;
          const remainingAttempts = 3 - newAttempts;
          
          if (newAttempts >= 3) {
            // Lock for 15 minutes
            const lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
            set({
              users: users.map(u => 
                u.id === user.id 
                  ? { ...u, failedAttempts: newAttempts, lockedUntil }
                  : u
              ),
            });
            return { success: false, message: 'Ha excedido el número máximo de intentos. Su cuenta ha sido bloqueada por 15 minutos.' };
          }
          
          set({
            users: users.map(u => 
              u.id === user.id 
                ? { ...u, failedAttempts: newAttempts }
                : u
            ),
          });
          return { success: false, message: 'Documento o contraseña incorrectos.', remainingAttempts };
        }
        
        // Successful login
        set({
          currentUser: { ...user, failedAttempts: 0, lockedUntil: null },
          isAuthenticated: true,
          users: users.map(u => 
            u.id === user.id 
              ? { ...u, failedAttempts: 0, lockedUntil: null }
              : u
          ),
        });
        
        return { success: true, message: 'Inicio de sesión exitoso.' };
      },
      
      logout: () => {
        set({ currentUser: null, isAuthenticated: false });
      },
      
      // User actions
      addUser: (userData) => {
        const users = get().users;
        
        // Check for duplicate documento
        if (users.some(u => u.documento === userData.documento)) {
          return { success: false, message: 'El documento ya está registrado.' };
        }
        
        // Check for duplicate correo
        if (users.some(u => u.correo === userData.correo)) {
          return { success: false, message: 'El correo ya está registrado.' };
        }
        
        const newUser: User = {
          ...userData,
          id: String(Date.now()),
          password: 'Digiminuta2026*',
          failedAttempts: 0,
          lockedUntil: null,
        };
        
        set({ users: [...users, newUser] });
        return { success: true, message: 'Usuario creado exitosamente.' };
      },
      
      updateUser: (id, data) => {
        set({
          users: get().users.map(u => (u.id === id ? { ...u, ...data } : u)),
        });
      },
      
      deleteUser: (id) => {
        set({ users: get().users.filter(u => u.id !== id) });
      },
      
      // Environment actions
      addEnvironment: (envData) => {
        const newEnv: Environment = {
          ...envData,
          id: String(Date.now()),
        };
        set({ environments: [...get().environments, newEnv] });
      },
      
      updateEnvironment: (id, data) => {
        set({
          environments: get().environments.map(e => (e.id === id ? { ...e, ...data } : e)),
        });
      },
      
      deleteEnvironment: (id) => {
        set({ environments: get().environments.filter(e => e.id !== id) });
      },
      
      // Resource actions
      addResource: (resourceData) => {
        const resources = get().resources;
        
        // Check for duplicate serial
        if (resources.some(r => r.serial === resourceData.serial)) {
          return { success: false, message: 'El serial ya está registrado.' };
        }
        
        const newResource: Resource = {
          ...resourceData,
          id: String(Date.now()),
        };
        
        set({ resources: [...resources, newResource] });
        return { success: true, message: 'Recurso creado exitosamente.' };
      },
      
      updateResource: (id, data) => {
        set({
          resources: get().resources.map(r => (r.id === id ? { ...r, ...data } : r)),
        });
      },
      
      deleteResource: (id) => {
        set({ resources: get().resources.filter(r => r.id !== id) });
      },
      
      assignResourcesToEnvironment: (resourceIds, ambienteId) => {
        set({
          resources: get().resources.map(r => 
            resourceIds.includes(r.id) 
              ? { ...r, ambienteId, estado: 'ASIGNADO' as const }
              : r
          ),
        });
      },
      
      // Request actions
      createRequest: (requestData) => {
        const requests = get().requests;
        const environments = get().environments;
        
        // Check if funcionario has an active request
        const hasActiveRequest = requests.some(
          r => r.funcionarioId === requestData.funcionarioId && 
               (r.estado === 'PENDIENTE' || r.estado === 'APROBADA')
        );
        
        if (hasActiveRequest && requestData.tipoSolicitud === 'APERTURA') {
          return { success: false, message: 'Ya tiene una solicitud activa en proceso.' };
        }
        
        const newRequest: Request = {
          ...requestData,
          id: String(Date.now()),
        };
        
        // Update environment status
        const newStatus = requestData.tipoSolicitud === 'APERTURA' ? 'PENDIENTE_APERTURA' : 'PENDIENTE_CIERRE';
        
        set({ 
          requests: [...requests, newRequest],
          environments: environments.map(e => 
            e.id === requestData.ambienteId 
              ? { ...e, estado: newStatus }
              : e
          ),
        });
        
        return { success: true, message: 'Solicitud creada exitosamente.' };
      },
      
      updateRequest: (id, data) => {
        set({
          requests: get().requests.map(r => (r.id === id ? { ...r, ...data } : r)),
        });
      },
      
      approveRequest: (requestId, guardaId, observaciones, checklist) => {
        const requests = get().requests;
        const environments = get().environments;
        const request = requests.find(r => r.id === requestId);
        
        if (!request) return;
        
        const newRequestStatus = request.tipoSolicitud === 'APERTURA' ? 'APROBADA' : 'FINALIZADA';
        const newEnvStatus = request.tipoSolicitud === 'APERTURA' ? 'ABIERTO' : 'DISPONIBLE';
        
        set({
          requests: requests.map(r => 
            r.id === requestId 
              ? { 
                  ...r, 
                  estado: newRequestStatus, 
                  guardaId, 
                  observacionesGuarda: observaciones,
                  recursosChecklist: checklist,
                  ...(request.tipoSolicitud === 'CIERRE' ? { fechaCierre: new Date() } : {}),
                }
              : r
          ),
          environments: environments.map(e => 
            e.id === request.ambienteId 
              ? { ...e, estado: newEnvStatus }
              : e
          ),
        });
      },
      
      rejectRequest: (requestId, guardaId, justificacion) => {
        const requests = get().requests;
        const environments = get().environments;
        const request = requests.find(r => r.id === requestId);
        
        if (!request) return;
        
        // Restore environment status
        const previousStatus = request.tipoSolicitud === 'APERTURA' ? 'DISPONIBLE' : 'ABIERTO';
        
        set({
          requests: requests.map(r => 
            r.id === requestId 
              ? { ...r, estado: 'RECHAZADA', guardaId, observacionesGuarda: justificacion }
              : r
          ),
          environments: environments.map(e => 
            e.id === request.ambienteId 
              ? { ...e, estado: previousStatus }
              : e
          ),
        });
      },
    }),
    {
      name: 'digiminuta-storage',
    }
  )
);

// Selectors
export const selectUsersByRole = (role: UserRole) => (state: AppState) => 
  state.users.filter(u => u.rol === role);

export const selectEnvironmentsByPiso = (piso: number) => (state: AppState) => 
  state.environments.filter(e => e.piso === piso);

export const selectResourcesByEnvironment = (ambienteId: string) => (state: AppState) => 
  state.resources.filter(r => r.ambienteId === ambienteId);

export const selectPendingRequests = (state: AppState) => 
  state.requests.filter(r => r.estado === 'PENDIENTE');

export const selectRequestsByFuncionario = (funcionarioId: string) => (state: AppState) => 
  state.requests.filter(r => r.funcionarioId === funcionarioId);
