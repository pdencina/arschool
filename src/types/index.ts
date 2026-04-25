export type UserRole = 'admin' | 'tutor' | 'estudiante' | 'padre'
export type Modalidad = 'presencial' | 'online' | 'hibrida'
export type EstadoAsistencia = 'presente' | 'ausente' | 'tardanza' | 'justificado'
export type EstadoPago = 'pendiente' | 'pagado' | 'vencido' | 'anulado'
export type EstadoPlanificacion = 'borrador' | 'revision' | 'aprobado' | 'rechazado'
export type EstadoSesion = 'programada' | 'en_curso' | 'completada' | 'cancelada'

export interface Profile {
  id: string
  full_name: string
  email: string
  role: UserRole
  phone?: string
  avatar_url?: string
  active: boolean
  created_at: string
  updated_at: string
}

export interface Tutor {
  id: string
  profile_id: string
  especialidad: string
  modalidad: Modalidad
  max_clases_semana: number
  disponibilidad: Record<string, boolean>
  honorario_hora?: number
  activo: boolean
  created_at: string
  profile?: Profile
}

export interface Estudiante {
  id: string
  profile_id: string
  tutor_id?: string
  grupo: string
  fecha_nacimiento?: string
  rut?: string
  direccion?: string
  nombre_apoderado?: string
  email_apoderado?: string
  telefono_apoderado?: string
  activo: boolean
  created_at: string
  profile?: Profile
  tutor?: Tutor
}

export interface Materia {
  id: string
  nombre: string
  descripcion?: string
  color: string
  activa: boolean
  created_at: string
}

export interface Clase {
  id: string
  nombre: string
  materia_id: string
  tutor_id: string
  grupo: string
  modalidad: Modalidad
  sala_url?: string
  cupo_maximo: number
  horario: HorarioItem[]
  activa: boolean
  created_at: string
  materia?: Materia
  tutor?: Tutor & { profile?: Profile }
  _count?: { inscripciones: number }
}

export interface HorarioItem {
  dia: string
  hora_inicio: string
  hora_fin: string
}

export interface Inscripcion {
  id: string
  estudiante_id: string
  clase_id: string
  fecha_inscripcion: string
  activa: boolean
  estudiante?: Estudiante
  clase?: Clase
}

export interface Sesion {
  id: string
  clase_id: string
  fecha: string
  hora_inicio: string
  hora_fin: string
  estado: EstadoSesion
  observaciones?: string
  created_at: string
  clase?: Clase
}

export interface Asistencia {
  id: string
  sesion_id: string
  estudiante_id: string
  estado: EstadoAsistencia
  hora_llegada?: string
  observacion?: string
  registrado_por?: string
  created_at: string
  estudiante?: Estudiante
  sesion?: Sesion
}

export interface Planificacion {
  id: string
  clase_id: string
  tutor_id: string
  titulo: string
  descripcion?: string
  unidad?: string
  semana_inicio?: number
  semana_fin?: number
  recursos: RecursoPlanificacion[]
  estado: EstadoPlanificacion
  fecha_creacion: string
  aprobado_por?: string
  created_at: string
  clase?: Clase
  tutor?: Tutor & { profile?: Profile }
}

export interface RecursoPlanificacion {
  tipo: string
  nombre: string
  url?: string
}

export interface Matricula {
  id: string
  estudiante_id: string
  plan: string
  monto_mensual: number
  beca_porcentaje: number
  fecha_inicio: string
  fecha_fin?: string
  activa: boolean
  created_at: string
  estudiante?: Estudiante
  pagos?: Pago[]
}

export interface Pago {
  id: string
  matricula_id: string
  monto: number
  fecha_pago?: string
  fecha_vencimiento: string
  metodo_pago?: string
  estado: EstadoPago
  comprobante_url?: string
  observacion?: string
  created_at: string
  matricula?: Matricula
}

export interface Comunicado {
  id: string
  asunto: string
  mensaje: string
  destinatarios: string
  grupo_especifico?: string
  enviado_por?: string
  fecha_envio: string
  total_destinatarios: number
  created_at: string
  emisor?: Profile
}

export interface Evaluacion {
  id: string
  clase_id: string
  titulo: string
  tipo: string
  fecha?: string
  ponderacion: number
  created_at: string
  clase?: Clase
}

export interface Nota {
  id: string
  evaluacion_id: string
  estudiante_id: string
  nota?: number
  observacion?: string
  created_at: string
  evaluacion?: Evaluacion
  estudiante?: Estudiante
}

// Dashboard stats
export interface DashboardStats {
  totalEstudiantes: number
  totalTutores: number
  clasesHoy: number
  asistenciaMensual: number
  recaudadoMes: number
  pendienteCobro: number
  clasesActivas: number
  becasActivas: number
}
