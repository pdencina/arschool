import { createClient } from '@/lib/supabase/server'
import Topbar from '@/components/layout/Topbar'
import EstudiantesClient from '@/components/estudiantes/EstudiantesClient'

export default async function EstudiantesPage() {
  const supabase = await createClient()

  const [{ data: estudiantes }, { data: tutores }, { data: matriculas }] = await Promise.all([
    supabase
      .from('estudiantes')
      .select(`*, profile:profiles(id, full_name, email, phone), tutor:tutores(id, especialidad, profile:profiles(full_name))`)
      .eq('activo', true)
      .order('created_at', { ascending: false }),
    supabase
      .from('tutores')
      .select('id, especialidad, profile:profiles(full_name)')
      .eq('activo', true),
    supabase
      .from('matriculas')
      .select('estudiante_id, plan, monto_mensual, beca_porcentaje, activa')
      .eq('activa', true),
  ])

  return (
    <>
      <Topbar title="Estudiantes" actionLabel="Nuevo estudiante" />
      <div className="p-6 animate-fade-in">
        <EstudiantesClient
          estudiantes={estudiantes || []}
          tutores={tutores || []}
          matriculas={matriculas || []}
        />
      </div>
    </>
  )
}
