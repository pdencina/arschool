import { createClient } from '@/lib/supabase/server'
import Topbar from '@/components/layout/Topbar'
import ConfiguracionClient from '@/components/configuracion/ConfiguracionClient'

export default async function ConfiguracionPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user!.id).single()

  return (
    <>
      <Topbar title="Configuración" />
      <div className="p-6 animate-fade-in">
        <ConfiguracionClient profile={profile} />
      </div>
    </>
  )
}
