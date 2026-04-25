import { createClient } from '@/lib/supabase/server'
import Topbar from '@/components/layout/Topbar'
import ReportesClient from '@/components/reportes/ReportesClient'

export default async function ReportesPage() {
  const supabase = await createClient()

  const [
    { count: totalEst },
    { count: totalTut },
    { count: totalClases },
    { data: pagos },
    { data: asistencias },
    { data: planificaciones },
  ] = await Promise.all([
    supabase.from('estudiantes').select('*', { count: 'exact', head: true }).eq('activo', true),
    supabase.from('tutores').select('*', { count: 'exact', head: true }).eq('activo', true),
    supabase.from('clases').select('*', { count: 'exact', head: true }).eq('activa', true),
    supabase.from('pagos').select('estado, monto'),
    supabase.from('asistencias').select('estado'),
    supabase.from('planificaciones').select('estado'),
  ])

  const recaudado = pagos?.filter(p => p.estado === 'pagado').reduce((a, p) => a + p.monto, 0) || 0
  const pendientePago = pagos?.filter(p => p.estado === 'pendiente').reduce((a, p) => a + p.monto, 0) || 0

  const presentes = asistencias?.filter(a => a.estado === 'presente').length || 0
  const totalAsis = asistencias?.length || 1
  const pctAsistencia = Math.round((presentes / totalAsis) * 100)

  const aprobadas = planificaciones?.filter(p => p.estado === 'aprobado').length || 0
  const totalPlan = planificaciones?.length || 1
  const pctPlan = Math.round((aprobadas / totalPlan) * 100)

  return (
    <>
      <Topbar title="Reportes" />
      <div className="p-6 animate-fade-in">
        <ReportesClient
          stats={{
            totalEstudiantes: totalEst || 0,
            totalTutores: totalTut || 0,
            totalClases: totalClases || 0,
            recaudado, pendientePago,
            pctAsistencia: isNaN(pctAsistencia) ? 0 : pctAsistencia,
            pctPlanificaciones: isNaN(pctPlan) ? 0 : pctPlan,
          }}
        />
      </div>
    </>
  )
}
