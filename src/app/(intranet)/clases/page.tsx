import { createClient } from '@/lib/supabase/server'
import Topbar from '@/components/layout/Topbar'
import ClasesClient from '@/components/clases/ClasesClient'

export default async function ClasesPage() {
  const supabase = await createClient()

  const [{ data: clases }, { data: tutores }, { data: materias }] = await Promise.all([
    supabase
      .from('clases')
      .select(`*, materia:materias(id,nombre,color), tutor:tutores(id, profile:profiles(full_name))`)
      .eq('activa', true)
      .order('created_at', { ascending: false }),
    supabase.from('tutores').select('id, especialidad, profile:profiles(full_name)').eq('activo', true),
    supabase.from('materias').select('id, nombre, color').eq('activa', true),
  ])

  return (
    <>
      <Topbar title="Clases & Cursos" actionLabel="Nueva clase" />
      <div className="p-6 animate-fade-in">
        <ClasesClient clases={clases || []} tutores={tutores || []} materias={materias || []} />
      </div>
    </>
  )
}
