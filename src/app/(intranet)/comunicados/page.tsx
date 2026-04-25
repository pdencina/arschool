import { createClient } from '@/lib/supabase/server'
import Topbar from '@/components/layout/Topbar'
import ComunicadosClient from '@/components/comunicados/ComunicadosClient'

export default async function ComunicadosPage() {
  const supabase = await createClient()

  const { data: comunicados } = await supabase
    .from('comunicados')
    .select('*, emisor:profiles(full_name)')
    .order('created_at', { ascending: false })
    .limit(30)

  return (
    <>
      <Topbar title="Comunicados" actionLabel="Nuevo comunicado" />
      <div className="p-6 animate-fade-in">
        <ComunicadosClient comunicados={comunicados || []} />
      </div>
    </>
  )
}
