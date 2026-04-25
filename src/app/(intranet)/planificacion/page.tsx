import { createClient } from '@/lib/supabase/server'
import Topbar from '@/components/layout/Topbar'
import PlanificacionClient from '@/components/planificacion/PlanificacionClient'

export default async function PlanificacionPage() {
  const supabase = await createClient()

  const [{ data: planificaciones }, { data: clases }, { data: tutores }] = await Promise.all([
    supabase
      .from('planificaciones')
      .select(`*, clase:clases(id,nombre,grupo,materia:materias(nombre,color)), tutor:tutores(id,profile:profiles(full_name))`)
      .order('created_at', { ascending: false }),
    supabase.from('clases').select('id,nombre,grupo,materia:materias(nombre)').eq('activa',true),
    supabase.from('tutores').select('id,profile:profiles(full_name)').eq('activo',true),
  ])

  return (
    <>
      <Topbar title="Planificación" actionLabel="Nueva planificación" />
      <div className="p-6 animate-fade-in">
        <PlanificacionClient planificaciones={planificaciones || []} clases={clases || []} tutores={tutores || []} />
      </div>
    </>
  )
}
