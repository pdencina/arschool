import { createClient } from '@/lib/supabase/server'
import Topbar from '@/components/layout/Topbar'
import AsistenciasClient from '@/components/asistencias/AsistenciasClient'

export default async function AsistenciasPage() {
  const supabase = await createClient()
  const today = new Date().toISOString().split('T')[0]

  const [{ data: sesiones }, { data: clases }, { data: asistenciasHoy }] = await Promise.all([
    supabase
      .from('sesiones')
      .select(`*, clase:clases(id, nombre, grupo, materia:materias(nombre,color), tutor:tutores(profile:profiles(full_name)))`)
      .gte('fecha', today)
      .lte('fecha', today)
      .order('hora_inicio'),
    supabase
      .from('clases')
      .select('id, nombre, grupo, materia:materias(nombre,color)')
      .eq('activa', true),
    supabase
      .from('asistencias')
      .select(`*, estudiante:estudiantes(id, grupo, profile:profiles(full_name)), sesion:sesiones(id, fecha, clase:clases(nombre))`)
      .gte('created_at', today),
  ])

  const stats = {
    presentes: asistenciasHoy?.filter(a => a.estado === 'presente').length || 0,
    ausentes: asistenciasHoy?.filter(a => a.estado === 'ausente').length || 0,
    tardanzas: asistenciasHoy?.filter(a => a.estado === 'tardanza').length || 0,
    justificados: asistenciasHoy?.filter(a => a.estado === 'justificado').length || 0,
  }

  return (
    <>
      <Topbar title="Asistencias" actionLabel="Registrar asistencia" />
      <div className="p-6 animate-fade-in">
        <AsistenciasClient
          sesionesHoy={sesiones || []}
          clases={clases || []}
          asistenciasHoy={asistenciasHoy || []}
          stats={stats}
        />
      </div>
    </>
  )
}
