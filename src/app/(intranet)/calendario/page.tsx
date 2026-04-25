import { createClient } from '@/lib/supabase/server'
import Topbar from '@/components/layout/Topbar'
import CalendarioClient from '@/components/calendario/CalendarioClient'

export default async function CalendarioPage() {
  const supabase = await createClient()

  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0]

  const { data: sesiones } = await supabase
    .from('sesiones')
    .select(`
      id, fecha, hora_inicio, hora_fin, estado,
      clase:clases(nombre, grupo, modalidad, materia:materias(nombre, color))
    `)
    .gte('fecha', startOfMonth)
    .lte('fecha', endOfMonth)
    .order('fecha')
    .order('hora_inicio')

  return (
    <>
      <Topbar title="Calendario" actionLabel="Nueva sesión" />
      <div className="p-6 animate-fade-in">
        <CalendarioClient sesiones={sesiones || []} />
      </div>
    </>
  )
}
