'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Tutor } from '@/types'
import {
  Search, Mail, Phone, Edit2, Trash2, Plus,
  CheckCircle, XCircle, AlertTriangle, ChevronRight
} from 'lucide-react'

const DIAS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo']
const DIAS_LABEL = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

const ESPECIALIDADES = [
  'Matemáticas', 'Lenguaje', 'Inglés', 'Ciencias Naturales',
  'Historia', 'Arte', 'Música', 'Educación Física', 'Física', 'Química', 'Biología'
]

type Tab = 'lista' | 'nuevo' | 'horarios'

const getAsistenciaColor = (pct: number) => {
  if (pct >= 90) return '#10B981'
  if (pct >= 70) return '#F59E0B'
  return '#EF4444'
}

const getAsistenciaBadge = (pct: number) => {
  if (pct >= 90) return 'bg-emerald-50 text-emerald-700'
  if (pct >= 70) return 'bg-amber-50 text-amber-700'
  return 'bg-red-50 text-red-700'
}

export default function TutoresClient({ tutores: initialTutores }: { tutores: any[] }) {
  const [tutores, setTutores] = useState(initialTutores)
  const [tab, setTab] = useState<Tab>('lista')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [editingTutor, setEditingTutor] = useState<any>(null)
  const supabase = createClient()

  const [form, setForm] = useState({
    full_name: '', email: '', phone: '',
    especialidad: 'Matemáticas', modalidad: 'presencial',
    max_clases_semana: 12, honorario_hora: '',
    disponibilidad: { lunes: true, martes: true, miercoles: true, jueves: true, viernes: true, sabado: false, domingo: false }
  })

  const filtered = tutores.filter(t =>
    t.profile?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    t.especialidad?.toLowerCase().includes(search.toLowerCase())
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      // 1) Create auth user + profile
      const { data: userData, error: authError } = await supabase.auth.admin
        ? { data: null, error: null }
        : { data: null, error: null }

      // For demo: insert profile directly (in production use admin SDK or Edge Function)
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .insert({
          full_name: form.full_name,
          email: form.email,
          phone: form.phone,
          role: 'tutor',
        })
        .select()
        .single()

      if (profileError) throw profileError

      const { data: tutor, error: tutorError } = await supabase
        .from('tutores')
        .insert({
          profile_id: profile.id,
          especialidad: form.especialidad,
          modalidad: form.modalidad,
          max_clases_semana: Number(form.max_clases_semana),
          honorario_hora: form.honorario_hora ? Number(form.honorario_hora) : null,
          disponibilidad: form.disponibilidad,
        })
        .select('*, profile:profiles(*)')
        .single()

      if (tutorError) throw tutorError

      setTutores([tutor, ...tutores])
      setTab('lista')
      setForm({
        full_name: '', email: '', phone: '',
        especialidad: 'Matemáticas', modalidad: 'presencial',
        max_clases_semana: 12, honorario_hora: '',
        disponibilidad: { lunes: true, martes: true, miercoles: true, jueves: true, viernes: true, sabado: false, domingo: false }
      })
    } catch (err: any) {
      alert('Error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Desactivar este tutor?')) return
    await supabase.from('tutores').update({ activo: false }).eq('id', id)
    setTutores(tutores.filter(t => t.id !== id))
  }

  // Mock attendance percentages
  const mockPct = (id: string) => {
    const seed = id.charCodeAt(0) + id.charCodeAt(1)
    return 60 + (seed % 40)
  }

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-0 mb-5 border-b border-slate-200">
        {(['lista', 'nuevo', 'horarios'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-all ${
              tab === t ? 'text-blue-500 border-blue-500' : 'text-slate-400 border-transparent hover:text-slate-600'
            }`}
          >
            {t === 'lista' ? 'Lista de tutores' : t === 'nuevo' ? 'Agregar tutor' : 'Horarios'}
          </button>
        ))}
      </div>

      {/* LISTA */}
      {tab === 'lista' && (
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between p-4 border-b border-slate-100">
            <span className="text-sm font-semibold text-slate-700">{filtered.length} tutores activos</span>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className="pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-300 w-48"
                placeholder="Buscar tutor..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="py-3 px-4 text-left text-xs text-slate-400 font-medium uppercase tracking-wide">Tutor</th>
                  <th className="py-3 px-4 text-left text-xs text-slate-400 font-medium uppercase tracking-wide">Especialidad</th>
                  <th className="py-3 px-4 text-left text-xs text-slate-400 font-medium uppercase tracking-wide">Modalidad</th>
                  <th className="py-3 px-4 text-left text-xs text-slate-400 font-medium uppercase tracking-wide">Máx. clases</th>
                  <th className="py-3 px-4 text-left text-xs text-slate-400 font-medium uppercase tracking-wide">Asistencia</th>
                  <th className="py-3 px-4 text-left text-xs text-slate-400 font-medium uppercase tracking-wide">Estado</th>
                  <th className="py-3 px-4"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="py-12 text-center text-slate-400 text-sm">No se encontraron tutores</td></tr>
                ) : filtered.map((tutor) => {
                  const pct = mockPct(tutor.id)
                  const initials = tutor.profile?.full_name?.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()
                  return (
                    <tr key={tutor.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors last:border-0">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                            {initials}
                          </div>
                          <div>
                            <div className="font-medium text-slate-800">{tutor.profile?.full_name}</div>
                            <div className="text-xs text-slate-400 flex items-center gap-1">
                              <Mail size={10} />
                              {tutor.profile?.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{tutor.especialidad}</td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          tutor.modalidad === 'online' ? 'bg-blue-50 text-blue-700' :
                          tutor.modalidad === 'hibrida' ? 'bg-purple-50 text-purple-700' :
                          'bg-slate-100 text-slate-600'
                        }`}>
                          {tutor.modalidad}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{tutor.max_clases_semana}/sem</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 bg-slate-100 rounded-full">
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: getAsistenciaColor(pct) }} />
                          </div>
                          <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${getAsistenciaBadge(pct)}`}>{pct}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {pct >= 70 ? (
                          <div className="flex items-center gap-1 text-xs text-emerald-600"><CheckCircle size={12} /> Activo</div>
                        ) : (
                          <div className="flex items-center gap-1 text-xs text-red-600"><AlertTriangle size={12} /> Alerta</div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => { setEditingTutor(tutor); setTab('nuevo') }}
                            className="text-slate-400 hover:text-blue-500 transition-colors p-1"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(tutor.id)}
                            className="text-slate-400 hover:text-red-500 transition-colors p-1"
                          >
                            <Trash2 size={14} />
                          </button>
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

      {/* NUEVO TUTOR */}
      {tab === 'nuevo' && (
        <div className="max-w-2xl">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="font-bold text-base mb-5 text-[#0A1628]" style={{ fontFamily: 'Syne, sans-serif' }}>
              {editingTutor ? 'Editar tutor' : 'Agregar nuevo tutor'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3 pb-2 border-b border-slate-100">
                  Información personal
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Nombre completo</label>
                    <input className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" placeholder="Nombre completo" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} required />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Correo electrónico</label>
                    <input className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" type="email" placeholder="correo@arschool.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Teléfono</label>
                    <input className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" placeholder="+56 9 xxxx xxxx" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Honorario / hora (CLP)</label>
                    <input className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" type="number" placeholder="15000" value={form.honorario_hora} onChange={e => setForm({ ...form, honorario_hora: e.target.value })} />
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3 pb-2 border-b border-slate-100">
                  Datos académicos
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Especialidad</label>
                    <select className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-white" value={form.especialidad} onChange={e => setForm({ ...form, especialidad: e.target.value })}>
                      {ESPECIALIDADES.map(e => <option key={e}>{e}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Modalidad</label>
                    <select className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-white" value={form.modalidad} onChange={e => setForm({ ...form, modalidad: e.target.value })}>
                      <option value="presencial">Presencial</option>
                      <option value="online">Online</option>
                      <option value="hibrida">Híbrida</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Máx. clases/semana</label>
                    <input className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" type="number" min={1} max={30} value={form.max_clases_semana} onChange={e => setForm({ ...form, max_clases_semana: Number(e.target.value) })} />
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3 pb-2 border-b border-slate-100">
                  Disponibilidad semanal
                </h3>
                <div className="flex gap-3">
                  {DIAS.map((dia, i) => (
                    <label key={dia} className="flex flex-col items-center gap-1.5 cursor-pointer">
                      <span className="text-xs text-slate-500">{DIAS_LABEL[i]}</span>
                      <div
                        className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer ${
                          form.disponibilidad[dia as keyof typeof form.disponibilidad]
                            ? 'bg-blue-500 border-blue-500'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                        onClick={() => setForm({ ...form, disponibilidad: { ...form.disponibilidad, [dia]: !form.disponibilidad[dia as keyof typeof form.disponibilidad] } })}
                      >
                        {form.disponibilidad[dia as keyof typeof form.disponibilidad] && <CheckCircle size={14} className="text-white" />}
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button type="submit" disabled={loading} className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-all disabled:opacity-50 flex items-center gap-2">
                  {loading ? 'Guardando...' : editingTutor ? 'Actualizar tutor' : 'Guardar tutor'}
                </button>
                <button type="button" onClick={() => { setTab('lista'); setEditingTutor(null) }} className="border border-slate-200 text-slate-600 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50 transition-all">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* HORARIOS */}
      {tab === 'horarios' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-bold text-sm text-[#0A1628] mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>
            Horario semanal de tutores
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="py-2.5 px-3 text-left text-xs text-slate-400 font-medium">Tutor</th>
                  {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'].map(d => (
                    <th key={d} className="py-2.5 px-3 text-left text-xs text-slate-400 font-medium">{d}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((tutor) => (
                  <tr key={tutor.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 px-3 font-medium text-slate-700">{tutor.profile?.full_name}</td>
                    {['lunes', 'martes', 'miercoles', 'jueves', 'viernes'].map(dia => (
                      <td key={dia} className="py-3 px-3">
                        {tutor.disponibilidad?.[dia] ? (
                          <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-md">Disponible</span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
