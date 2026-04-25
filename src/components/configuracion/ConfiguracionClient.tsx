'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { User, Lock, Bell, Globe, Save, CheckCircle } from 'lucide-react'

type Section = 'perfil' | 'seguridad' | 'notificaciones' | 'sistema'

export default function ConfiguracionClient({ profile }: { profile: any }) {
  const [section, setSection] = useState<Section>('perfil')
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const [perfil, setPerfil] = useState({
    full_name: profile?.full_name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
  })

  const [passwords, setPasswords] = useState({ current: '', nuevo: '', confirm: '' })
  const [notif, setNotif] = useState({
    asistencia: true, pagos: true, comunicados: true, planificacion: false, email: true,
  })

  const handleSavePerfil = async () => {
    setLoading(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: perfil.full_name, phone: perfil.phone })
        .eq('id', profile.id)
      if (error) throw error
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (err: any) { alert(err.message) }
    finally { setLoading(false) }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passwords.nuevo !== passwords.confirm) return alert('Las contraseñas no coinciden')
    setLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: passwords.nuevo })
      if (error) throw error
      alert('Contraseña actualizada correctamente')
      setPasswords({ current: '', nuevo: '', confirm: '' })
    } catch (err: any) { alert(err.message) }
    finally { setLoading(false) }
  }

  const sections = [
    { id: 'perfil', label: 'Mi perfil', icon: User },
    { id: 'seguridad', label: 'Seguridad', icon: Lock },
    { id: 'notificaciones', label: 'Notificaciones', icon: Bell },
    { id: 'sistema', label: 'Sistema', icon: Globe },
  ] as const

  return (
    <div className="flex gap-6 max-w-4xl">
      {/* Sidebar */}
      <div className="w-52 flex-shrink-0">
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {sections.map(s => {
            const Icon = s.icon
            return (
              <button key={s.id} onClick={() => setSection(s.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-left border-b border-slate-100 last:border-0 transition-colors ${
                  section === s.id ? 'bg-blue-50 text-blue-600 font-medium' : 'text-slate-600 hover:bg-slate-50'
                }`}>
                <Icon size={15} className={section === s.id ? 'text-blue-500' : 'text-slate-400'} />
                {s.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1">
        {/* PERFIL */}
        {section === 'perfil' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-base text-[#0A1628]" style={{ fontFamily: 'Syne,sans-serif' }}>Mi perfil</h2>
              {saved && (
                <div className="flex items-center gap-1.5 text-emerald-600 text-sm">
                  <CheckCircle size={15} /> Guardado
                </div>
              )}
            </div>

            {/* Avatar */}
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
              <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center text-white text-xl font-bold">
                {perfil.full_name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="font-semibold text-slate-800">{perfil.full_name}</div>
                <div className="text-sm text-slate-400 capitalize">{profile?.role}</div>
                <button className="text-xs text-blue-500 hover:underline mt-1">Cambiar foto</button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1.5">Nombre completo</label>
                <input className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                  value={perfil.full_name} onChange={e => setPerfil({ ...perfil, full_name: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1.5">Email</label>
                <input className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-400 cursor-not-allowed"
                  value={perfil.email} disabled />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1.5">Teléfono</label>
                <input className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                  value={perfil.phone} onChange={e => setPerfil({ ...perfil, phone: e.target.value })} placeholder="+56 9 xxxx xxxx" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1.5">Rol</label>
                <input className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-400 cursor-not-allowed capitalize"
                  value={profile?.role} disabled />
              </div>
            </div>

            <div className="mt-5">
              <button onClick={handleSavePerfil} disabled={loading}
                className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 transition-all">
                <Save size={14} />{loading ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </div>
          </div>
        )}

        {/* SEGURIDAD */}
        {section === 'seguridad' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="font-bold text-base text-[#0A1628] mb-5" style={{ fontFamily: 'Syne,sans-serif' }}>Cambiar contraseña</h2>
            <form onSubmit={handleChangePassword} className="max-w-sm space-y-4">
              {[
                { label: 'Contraseña actual', key: 'current' },
                { label: 'Nueva contraseña', key: 'nuevo' },
                { label: 'Confirmar nueva contraseña', key: 'confirm' },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-xs font-medium text-slate-600 block mb-1.5">{f.label}</label>
                  <input type="password"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                    value={(passwords as any)[f.key]}
                    onChange={e => setPasswords({ ...passwords, [f.key]: e.target.value })} />
                </div>
              ))}
              <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-xs text-amber-800">
                Usa al menos 8 caracteres con letras, números y símbolos.
              </div>
              <button type="submit" disabled={loading}
                className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50">
                <Lock size={14} />{loading ? 'Actualizando...' : 'Actualizar contraseña'}
              </button>
            </form>
          </div>
        )}

        {/* NOTIFICACIONES */}
        {section === 'notificaciones' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="font-bold text-base text-[#0A1628] mb-5" style={{ fontFamily: 'Syne,sans-serif' }}>Notificaciones</h2>
            <div className="space-y-4">
              {[
                { key: 'asistencia', label: 'Alertas de asistencia', desc: 'Cuando un estudiante tiene asistencia bajo 70%' },
                { key: 'pagos', label: 'Pagos vencidos', desc: 'Cuando hay pagos pendientes de cobro' },
                { key: 'comunicados', label: 'Nuevos comunicados', desc: 'Al recibir un comunicado nuevo' },
                { key: 'planificacion', label: 'Planificaciones pendientes', desc: 'Recordatorio de planificaciones por revisar' },
                { key: 'email', label: 'Notificaciones por email', desc: 'Recibe resúmenes diarios en tu correo' },
              ].map(n => (
                <div key={n.key} className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
                  <div>
                    <div className="text-sm font-medium text-slate-800">{n.label}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{n.desc}</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer"
                      checked={(notif as any)[n.key]}
                      onChange={e => setNotif({ ...notif, [n.key]: e.target.checked })} />
                    <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-5 peer-checked:bg-blue-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                  </label>
                </div>
              ))}
            </div>
            <div className="mt-5">
              <button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000) }}
                className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-all">
                <Save size={14} />{saved ? '¡Guardado!' : 'Guardar preferencias'}
              </button>
            </div>
          </div>
        )}

        {/* SISTEMA */}
        {section === 'sistema' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="font-bold text-base text-[#0A1628] mb-5" style={{ fontFamily: 'Syne,sans-serif' }}>Información del sistema</h2>
            <div className="space-y-3">
              {[
                { label: 'Nombre del sistema', value: 'AR School Global — Intranet' },
                { label: 'Versión', value: '1.0.0' },
                { label: 'Entorno', value: process.env.NODE_ENV === 'production' ? 'Producción' : 'Desarrollo' },
                { label: 'Base de datos', value: 'Supabase PostgreSQL' },
                { label: 'Hosting', value: 'Vercel' },
                { label: 'Repositorio', value: 'GitHub' },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between py-2.5 border-b border-slate-100 last:border-0">
                  <span className="text-sm text-slate-500">{item.label}</span>
                  <span className="text-sm font-medium text-slate-800">{item.value}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 bg-slate-50 rounded-lg p-4 text-xs text-slate-400">
              AR School Global · arschoolglobal.com · © {new Date().getFullYear()}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
