'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Search, Edit2, Trash2, ChevronDown, GraduationCap } from 'lucide-react'

type Tab = 'lista' | 'nuevo'

const GRUPOS = ['G1','G2','G3','G4','G5','B1','B2','B3','A1','A2']

function getPctColor(pct: number) {
  if (pct >= 85) return '#10B981'
  if (pct >= 70) return '#F59E0B'
  return '#EF4444'
}

function getMatriculaBadge(est: any, matriculas: any[]) {
  const m = matriculas.find(m => m.estudiante_id === est.id)
  if (!m) return { label: 'Sin matrícula', cls: 'bg-slate-100 text-slate-500' }
  if (m.beca_porcentaje === 100) return { label: 'Beca 100%', cls: 'bg-blue-50 text-blue-700' }
  return { label: 'Al día', cls: 'bg-emerald-50 text-emerald-700' }
}

export default function EstudiantesClient({
  estudiantes: init, tutores, matriculas
}: { estudiantes: any[], tutores: any[], matriculas: any[] }) {
  const [estudiantes, setEstudiantes] = useState(init)
  const [tab, setTab] = useState<Tab>('lista')
  const [search, setSearch] = useState('')
  const [grupoFilter, setGrupoFilter] = useState('')
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<any>(null)
  const supabase = createClient()

  const [form, setForm] = useState({
    full_name: '', email: '', phone: '', rut: '',
    grupo: 'G1', tutor_id: '',
    fecha_nacimiento: '',
    nombre_apoderado: '', email_apoderado: '', telefono_apoderado: '',
    direccion: '',
  })

  const filtered = estudiantes.filter(e => {
    const q = search.toLowerCase()
    const match = e.profile?.full_name?.toLowerCase().includes(q) ||
      e.profile?.email?.toLowerCase().includes(q) ||
      e.rut?.includes(q)
    const grp = grupoFilter ? e.grupo === grupoFilter : true
    return match && grp
  })

  const mockPct = (id: string) => {
    const seed = id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
    return 55 + (seed % 45)
  }
  const mockNota = (id: string) => {
    const seed = id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
    return ((30 + (seed % 40)) / 10).toFixed(1)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data: profile, error: pe } = await supabase
        .from('profiles')
        .insert({ full_name: form.full_name, email: form.email, phone: form.phone, role: 'estudiante' })
        .select().single()
      if (pe) throw pe

      const { data: est, error: ee } = await supabase
        .from('estudiantes')
        .insert({
          profile_id: profile.id,
          tutor_id: form.tutor_id || null,
          grupo: form.grupo,
          rut: form.rut,
          fecha_nacimiento: form.fecha_nacimiento || null,
          nombre_apoderado: form.nombre_apoderado,
          email_apoderado: form.email_apoderado,
          telefono_apoderado: form.telefono_apoderado,
          direccion: form.direccion,
        })
        .select('*, profile:profiles(*), tutor:tutores(id, especialidad, profile:profiles(full_name))')
        .single()
      if (ee) throw ee

      setEstudiantes([est, ...estudiantes])
      setTab('lista')
    } catch (err: any) { alert(err.message) }
    finally { setLoading(false) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Desactivar este estudiante?')) return
    await supabase.from('estudiantes').update({ activo: false }).eq('id', id)
    setEstudiantes(estudiantes.filter(e => e.id !== id))
  }

  return (
    <div>
      <div className="flex gap-0 mb-5 border-b border-slate-200">
        {(['lista', 'nuevo'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-all ${tab === t ? 'text-blue-500 border-blue-500' : 'text-slate-400 border-transparent hover:text-slate-600'}`}>
            {t === 'lista' ? 'Lista de estudiantes' : 'Agregar estudiante'}
          </button>
        ))}
      </div>

      {tab === 'lista' && (
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between p-4 border-b border-slate-100 gap-3">
            <span className="text-sm font-semibold text-slate-700">{filtered.length} estudiantes</span>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className="pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-300 w-44"
                  placeholder="Buscar..." value={search} onChange={e => setSearch(e.target.value)}
                />
              </div>
              <select className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none bg-white"
                value={grupoFilter} onChange={e => setGrupoFilter(e.target.value)}>
                <option value="">Todos los grupos</option>
                {GRUPOS.map(g => <option key={g}>{g}</option>)}
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  {['Estudiante','Grupo','Tutor asignado','Asistencia','Promedio','Matrícula',''].map(h => (
                    <th key={h} className="py-3 px-4 text-left text-xs text-slate-400 font-medium uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="py-12 text-center text-slate-400 text-sm">
                    <GraduationCap size={32} className="mx-auto mb-2 opacity-20" />
                    No se encontraron estudiantes
                  </td></tr>
                ) : filtered.map(est => {
                  const pct = mockPct(est.id)
                  const nota = mockNota(est.id)
                  const initials = est.profile?.full_name?.split(' ').map((n: string) => n[0]).join('').substring(0,2).toUpperCase()
                  const mat = getMatriculaBadge(est, matriculas)
                  const notaNum = parseFloat(nota)
                  return (
                    <tr key={est.id} className="border-b border-slate-100 hover:bg-slate-50 last:border-0">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">{initials}</div>
                          <div>
                            <div className="font-medium text-slate-800">{est.profile?.full_name}</div>
                            <div className="text-xs text-slate-400">{est.profile?.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md font-medium">{est.grupo}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 text-xs">{est.tutor?.profile?.full_name || '—'}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-14 bg-slate-100 rounded-full">
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: getPctColor(pct) }} />
                          </div>
                          <span className="text-xs text-slate-500">{pct}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`font-bold text-sm ${notaNum >= 6 ? 'text-emerald-600' : notaNum >= 4 ? 'text-amber-600' : 'text-red-500'}`}>{nota}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${mat.cls}`}>{mat.label}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1.5">
                          <button onClick={() => { setSelected(est); setTab('nuevo') }} className="text-slate-400 hover:text-blue-500 p-1"><Edit2 size={13} /></button>
                          <button onClick={() => handleDelete(est.id)} className="text-slate-400 hover:text-red-500 p-1"><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'nuevo' && (
        <div className="max-w-2xl">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="font-bold text-base mb-5 text-[#0A1628]" style={{ fontFamily: 'Syne, sans-serif' }}>
              Agregar nuevo estudiante
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3 pb-2 border-b border-slate-100">Datos del estudiante</p>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Nombre completo', key: 'full_name', type: 'text', placeholder: 'Nombre completo', req: true },
                    { label: 'Email', key: 'email', type: 'email', placeholder: 'correo@email.com', req: true },
                    { label: 'RUT', key: 'rut', type: 'text', placeholder: '12.345.678-9' },
                    { label: 'Fecha de nacimiento', key: 'fecha_nacimiento', type: 'date' },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="text-xs font-medium text-slate-600 block mb-1.5">{f.label}</label>
                      <input type={f.type} placeholder={f.placeholder} required={f.req}
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                        value={(form as any)[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
                    </div>
                  ))}
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Grupo</label>
                    <select className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-white"
                      value={form.grupo} onChange={e => setForm({ ...form, grupo: e.target.value })}>
                      {GRUPOS.map(g => <option key={g}>{g}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Tutor asignado</label>
                    <select className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-white"
                      value={form.tutor_id} onChange={e => setForm({ ...form, tutor_id: e.target.value })}>
                      <option value="">Sin asignar</option>
                      {tutores.map((t: any) => <option key={t.id} value={t.id}>{t.profile?.full_name} — {t.especialidad}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3 pb-2 border-b border-slate-100">Datos del apoderado</p>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Nombre apoderado', key: 'nombre_apoderado', placeholder: 'Nombre completo' },
                    { label: 'Email apoderado', key: 'email_apoderado', placeholder: 'correo@email.com' },
                    { label: 'Teléfono', key: 'telefono_apoderado', placeholder: '+56 9 xxxx xxxx' },
                    { label: 'Dirección', key: 'direccion', placeholder: 'Av. Principal 123, Ciudad' },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="text-xs font-medium text-slate-600 block mb-1.5">{f.label}</label>
                      <input type="text" placeholder={f.placeholder}
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                        value={(form as any)[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={loading}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-all disabled:opacity-50">
                  {loading ? 'Guardando...' : 'Guardar estudiante'}
                </button>
                <button type="button" onClick={() => setTab('lista')}
                  className="border border-slate-200 text-slate-600 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
