'use client';

import { useState, useMemo } from 'react';
import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Users, Building2, Package, FileText, Download } from 'lucide-react';
import { PISOS } from '@/lib/types';
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { toast } from 'sonner';

const COLORS = ['#3ecf8e', '#4c6fff', '#f5a623', '#e53935', '#9c27b0'];

export default function ReportesPage() {
  const { users, environments, resources, requests } = useStore();
  
  const [dateFrom, setDateFrom] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
  const [dateTo, setDateTo] = useState(format(endOfMonth(new Date()), 'yyyy-MM-dd'));
  const [filterPiso, setFilterPiso] = useState<string>('all');
  const [filterCoordinacion, setFilterCoordinacion] = useState<string>('all');
  const [filterEstado, setFilterEstado] = useState<string>('all');
  const [filterTipoRecurso, setFilterTipoRecurso] = useState<string>('all');
  
  // Filter requests by date
  const filteredRequests = useMemo(() => {
    return requests.filter(r => {
      const requestDate = new Date(r.fechaApertura);
      return isWithinInterval(requestDate, {
        start: new Date(dateFrom),
        end: new Date(dateTo),
      });
    });
  }, [requests, dateFrom, dateTo]);
  
  // Stats cards
  const stats = [
    { title: 'Total Usuarios', value: users.length, icon: Users, color: 'text-primary', bgColor: 'bg-primary/10' },
    { title: 'Total Ambientes', value: environments.length, icon: Building2, color: 'text-chart-2', bgColor: 'bg-chart-2/10' },
    { title: 'Total Recursos', value: resources.length, icon: Package, color: 'text-chart-3', bgColor: 'bg-chart-3/10' },
    { title: 'Solicitudes del Período', value: filteredRequests.length, icon: FileText, color: 'text-chart-4', bgColor: 'bg-chart-4/10' },
  ];
  
  // Resources by status
  const resourcesByStatus = useMemo(() => {
    const counts: Record<string, number> = {};
    resources.forEach(r => {
      counts[r.estado] = (counts[r.estado] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [resources]);
  
  // Resources by environment
  const resourcesByEnvironment = useMemo(() => {
    const counts: Record<string, number> = {};
    resources.forEach(r => {
      if (r.ambienteId) {
        const env = environments.find(e => e.id === r.ambienteId);
        const name = env ? `${env.numeroAmbiente}` : 'Sin asignar';
        counts[name] = (counts[name] || 0) + 1;
      } else {
        counts['Sin asignar'] = (counts['Sin asignar'] || 0) + 1;
      }
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [resources, environments]);
  
  // Environments by status
  const environmentsByStatus = useMemo(() => {
    const counts: Record<string, number> = {};
    environments.forEach(e => {
      const labels: Record<string, string> = {
        DISPONIBLE: 'Disponible',
        ABIERTO: 'Abierto',
        EN_MANTENIMIENTO: 'En Mant.',
        PENDIENTE_APERTURA: 'Pend. Apertura',
        PENDIENTE_CIERRE: 'Pend. Cierre',
      };
      const label = labels[e.estado] || e.estado;
      counts[label] = (counts[label] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [environments]);
  
  // Users by role
  const usersByRole = useMemo(() => {
    const counts: Record<string, number> = {};
    users.forEach(u => {
      counts[u.rol] = (counts[u.rol] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [users]);
  
  const handleExport = (type: 'pdf' | 'excel') => {
    toast.success(`Exportando reporte en formato ${type.toUpperCase()}...`);
    // In a real app, this would generate and download the file
    setTimeout(() => {
      toast.success(`Reporte ${type.toUpperCase()} generado exitosamente.`);
    }, 1000);
  };
  
  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover border border-border rounded-lg p-3 shadow-lg">
          <p className="text-foreground font-medium">{label}</p>
          <p className="text-primary">{payload[0].value}</p>
        </div>
      );
    }
    return null;
  };
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reportes</h1>
          <p className="text-muted-foreground">Dashboard estadístico del sistema</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => handleExport('pdf')}
            className="border-border text-foreground"
          >
            <Download className="w-4 h-4 mr-2" />
            PDF
          </Button>
          <Button
            variant="outline"
            onClick={() => handleExport('excel')}
            className="border-border text-foreground"
          >
            <Download className="w-4 h-4 mr-2" />
            Excel
          </Button>
        </div>
      </div>
      
      {/* Filters */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground text-lg">Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <div className="space-y-2">
              <Label className="text-foreground text-sm">Fecha Desde</Label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="bg-input border-border text-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground text-sm">Fecha Hasta</Label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="bg-input border-border text-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground text-sm">Piso</Label>
              <Select value={filterPiso} onValueChange={setFilterPiso}>
                <SelectTrigger className="bg-input border-border text-foreground">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="all">Todos</SelectItem>
                  {PISOS.map(p => (
                    <SelectItem key={p} value={String(p)}>Piso {p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-foreground text-sm">Coordinación</Label>
              <Select value={filterCoordinacion} onValueChange={setFilterCoordinacion}>
                <SelectTrigger className="bg-input border-border text-foreground">
                  <SelectValue placeholder="Todas" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="Académica">Académica</SelectItem>
                  <SelectItem value="Administrativa">Administrativa</SelectItem>
                  <SelectItem value="Bienestar">Bienestar</SelectItem>
                  <SelectItem value="Investigación">Investigación</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-foreground text-sm">Estado</Label>
              <Select value={filterEstado} onValueChange={setFilterEstado}>
                <SelectTrigger className="bg-input border-border text-foreground">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="DISPONIBLE">Disponible</SelectItem>
                  <SelectItem value="ASIGNADO">Asignado</SelectItem>
                  <SelectItem value="EN_MANTENIMIENTO">En Mantenimiento</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-foreground text-sm">Tipo Recurso</Label>
              <Select value={filterTipoRecurso} onValueChange={setFilterTipoRecurso}>
                <SelectTrigger className="bg-input border-border text-foreground">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="Hardware">Hardware</SelectItem>
                  <SelectItem value="Mobiliario">Mobiliario</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Resources by Status */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Recursos por Estado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={resourcesByStatus}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {resourcesByStatus.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        {/* Resources by Environment */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Recursos por Ambiente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resourcesByEnvironment} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" />
                  <YAxis dataKey="name" type="category" width={80} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        {/* Environments by Status */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Ambientes por Estado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={environmentsByStatus}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        {/* Users by Role */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Usuarios por Rol</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={usersByRole}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {usersByRole.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
