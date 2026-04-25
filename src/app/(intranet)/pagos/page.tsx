import { createClient } from '@/lib/supabase/server'
import Topbar from '@/components/layout/Topbar'
import PagosClient from '@/components/pagos/PagosClient'

export default async function PagosPage() {
  const supabase = await createClient()

  const [{ data: matriculas }, { data: pagos }, { data: estudiantes }] = await Promise.all([
    supabase
      .from('matriculas')
      .select(`*, estudiante:estudiantes(id, grupo, profile:profiles(full_name, email))`)
      .eq('activa', true)
      .order('created_at', { ascending: false }),
    supabase
      .from('pagos')
      .select('*, matricula:matriculas(id, plan, estudiante:estudiantes(profile:profiles(full_name)))')
      .order('fecha_vencimiento', { ascending: false })
      .limit(50),
    supabase
      .from('estudiantes')
      .select('id, grupo, profile:profiles(full_name, email)')
      .eq('activo', true),
  ])

  const recaudado = pagos?.filter(p => p.estado === 'pagado').reduce((a, p) => a + p.monto, 0) || 0
  const pendiente = pagos?.filter(p => p.estado === 'pendiente').reduce((a, p) => a + p.monto, 0) || 0
  const vencido   = pagos?.filter(p => p.estado === 'vencido').reduce((a, p) => a + p.monto, 0) || 0
  const becas     = matriculas?.filter(m => m.beca_porcentaje === 100).length || 0

  return (
    <>
      <Topbar title="Pagos & Matrículas" actionLabel="Nueva matrícula" />
      <div className="p-6 animate-fade-in">
        <PagosClient
          matriculas={matriculas || []}
          pagos={pagos || []}
          estudiantes={estudiantes || []}
          stats={{ recaudado, pendiente, vencido, becas, totalMatriculas: matriculas?.length || 0 }}
        />
      </div>
    </>
  )
}
