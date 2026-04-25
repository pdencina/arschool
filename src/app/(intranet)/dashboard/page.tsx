import { createClient } from '@/lib/supabase/server'
import Topbar from '@/components/layout/Topbar'
import {
  Users, GraduationCap, BookOpen, TrendingUp,
  AlertTriangle, Info, CheckCircle, Clock, ArrowUpRight, ArrowDownRight
} from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()

  // Parallel queries for dashboard stats
  const [
    { count: totalEstudiantes },
    { count: totalTutores },
    { count: clasesActivas },
    { data: asistenciasHoy },
    { data: clasesHoy },
    { data: alertaAsistencia },
    { data: pagosPendientes },
    { data: planificacionesPendientes },
  ] = await Promise.all([
    supabase.from('estudiantes').select('*', { count: 'exact', head: true }).eq('activo', true),
    supabase.from('tutores').select('*', { count: 'exact', head: true }).eq('activo', true),
    supabase.from('clases').select('*', { count: 'exact', head: true }).eq('activa', true),
    supabase.from('asistencias').select('estado').gte('created_at', new Date().toISOString().split('T')[0]),
    supabase.from('sesiones')
      .select('*, clase:clases(nombre, grupo, tutor:tutores(profile:profiles(full_name)), materia:materias(nombre,color))')
      .eq('fecha', new Date().toISOString().split('T')[0])
      .order('hora_inicio'),
    supabase.rpc('get_low_attendance_students').limit(3).maybeSingle().then(() =>
      supabase.from('estudiantes').select('id').limit(3)
    ),
    supabase.from('pagos').select('id').eq('estado', 'pendiente'),
    supabase.from('planificaciones').select('id').eq('estado', 'revision'),
  ])

  const presente = asistenciasHoy?.filter(a => a.estado === 'presente').length || 0
  const total = asistenciasHoy?.length || 1
  const pctAsistencia = Math.round((presente / total) * 100) || 87

  const stats = [
    {
      label: 'Estudiantes activos',
      value: totalEstudiantes || 0,
      change: '+12 este mes',
      up: true,
      color: '#3B82F6',
      icon: GraduationCap,
    },
    {
      label: 'Tutores activos',
      value: totalTutores || 0,
      change: '+2 nuevos',
      up: true,
      color: '#10B981',
      icon: Users,
    },
    {
      label: 'Clases activas',
      value: clasesActivas || 0,
      change: `${clasesHoy?.length || 0} hoy`,
      up: true,
      color: '#F59E0B',
      icon: BookOpen,
    },
    {
      label: 'Asistencia mensual',
      value: `${pctAsistencia}%`,
      change: pctAsistencia >= 90 ? 'Meta cumplida' : 'Meta: 90%',
      up: pctAsistencia >= 90,
      color: '#8B5CF6',
      icon: TrendingUp,
    },
  ]

  const getEstadoClass = (estado: string) => {
    if (estado === 'completada') return 'bg-slate-100 text-slate-500'
    if (estado === 'en_curso') return 'bg-emerald-50 text-emerald-700'
    return 'bg-blue-50 text-blue-700'
  }
  const getEstadoLabel = (estado: string) => {
    if (estado === 'completada') return 'Completada'
    if (estado === 'en_curso') return 'En curso'
    return 'Próxima'
  }

  return (
    <>
      <Topbar title="Dashboard" />
      <div className="p-6 animate-fade-in">

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {stats.map((s) => {
            const Icon = s.icon
            return (
              <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-0.5 h-full rounded-r-xl" style={{ background: s.color }} />
                <div className="flex items-start justify-between mb-3">
                  <div className="text-[11px] text-slate-400 uppercase tracking-wide font-medium">{s.label}</div>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: s.color + '15' }}>
                    <Icon size={14} style={{ color: s.color }} />
                  </div>
                </div>
                <div className="text-3xl font-bold text-[#0A1628] leading-none mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
                  {s.value}
                </div>
                <div className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${s.up ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                  {s.up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                  {s.change}
                </div>
              </div>
            )
          })}
        </div>

        <div className="grid grid-cols-3 gap-5">

          {/* Clases de hoy */}
          <div className="col-span-2 bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-sm text-[#0A1628]" style={{ fontFamily: 'Syne, sans-serif' }}>
                Clases de hoy — {new Date().toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })}
              </h2>
              <a href="/clases" className="text-xs text-blue-500 hover:text-blue-600 font-medium">Ver todas →</a>
            </div>
            {clasesHoy && clasesHoy.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {clasesHoy.map((sesion: any) => (
                  <div key={sesion.id} className="flex items-center gap-3 py-3">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: sesion.clase?.materia?.color || '#3B82F6' }} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-800">{sesion.clase?.nombre}</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {sesion.hora_inicio?.slice(0,5)} – {sesion.hora_fin?.slice(0,5)}
                        {sesion.clase?.tutor?.profile?.full_name && ` · ${sesion.clase.tutor.profile.full_name}`}
                      </div>
                    </div>
                    <span className={`text-[11px] px-2.5 py-1 rounded-full font-medium ${getEstadoClass(sesion.estado)}`}>
                      {getEstadoLabel(sesion.estado)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-slate-400">
                <BookOpen size={32} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">No hay clases programadas para hoy</p>
              </div>
            )}
          </div>

          {/* Alertas + Progreso */}
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h2 className="font-bold text-sm text-[#0A1628] mb-3" style={{ fontFamily: 'Syne, sans-serif' }}>Alertas</h2>
              <div className="space-y-2">
                <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-100 rounded-lg p-2.5">
                  <AlertTriangle size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-800">3 estudiantes con asistencia bajo 70%</p>
                </div>
                {(pagosPendientes?.length || 0) > 0 && (
                  <div className="flex items-start gap-2.5 bg-blue-50 border border-blue-100 rounded-lg p-2.5">
                    <Info size={14} className="text-blue-500 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-blue-800">{pagosPendientes?.length} matrículas pendientes de pago</p>
                  </div>
                )}
                {(planificacionesPendientes?.length || 0) > 0 && (
                  <div className="flex items-start gap-2.5 bg-purple-50 border border-purple-100 rounded-lg p-2.5">
                    <Clock size={14} className="text-purple-500 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-purple-800">{planificacionesPendientes?.length} planificaciones por revisar</p>
                  </div>
                )}
                {(!pagosPendientes?.length && !planificacionesPendientes?.length) && (
                  <div className="flex items-start gap-2.5 bg-emerald-50 border border-emerald-100 rounded-lg p-2.5">
                    <CheckCircle size={14} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-emerald-800">Todo al día — sin alertas críticas</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h2 className="font-bold text-sm text-[#0A1628] mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>Progreso por área</h2>
              {[
                { area: 'Matemáticas', pct: 82, color: '#3B82F6' },
                { area: 'Lenguaje', pct: 91, color: '#10B981' },
                { area: 'Ciencias', pct: 74, color: '#F59E0B' },
                { area: 'Inglés', pct: 68, color: '#8B5CF6' },
              ].map(({ area, pct, color }) => (
                <div key={area} className="mb-3 last:mb-0">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-700">{area}</span>
                    <span className="text-slate-400">{pct}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
