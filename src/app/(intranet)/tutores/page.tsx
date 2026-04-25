import { createClient } from '@/lib/supabase/server'
import Topbar from '@/components/layout/Topbar'
import TutoresClient from '@/components/tutores/TutoresClient'

export default async function TutoresPage() {
  const supabase = await createClient()

  const { data: tutores } = await supabase
    .from('tutores')
    .select(`
      *,
      profile:profiles(id, full_name, email, phone, avatar_url)
    `)
    .eq('activo', true)
    .order('created_at', { ascending: false })

  return (
    <>
      <Topbar title="Tutores" actionLabel="Nuevo tutor" />
      <div className="p-6 animate-fade-in">
        <TutoresClient tutores={tutores || []} />
      </div>
    </>
  )
}
