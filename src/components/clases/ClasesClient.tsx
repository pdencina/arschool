'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Search, Plus, Trash2, Edit2, BookOpen, Monitor, MapPin } from 'lucide-react'

const DIAS_SEMANA = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado']
const GRUPOS = ['G1','G2','G3','G4','G5','B1','B2','B3','A1','A2']

type Tab = 'lista' | 'nuevo'

export default function ClasesClient({ clases: init, tutores, materias }: {
  clases: any[], tutores: any[], materias: any[]
}) {
  const [clases, setClases] = useState(init)
  const [tab, setTab] = useState<Tab>('lista')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const [form, setForm] = useState({
    nombre: '', materia_id: materias[0]?.id || '', tutor_id: '',
    grupo: 'G1', modalidad: 'presencial', sala_url: '', cupo_maximo: 25,
    horario: [{ dia: 'Lunes', hora_inicio: '09:00', hora_fin: '10:30' }]
  })

  const filtered = clases.filter(c =>
    c.nombre?.toLowerCase().includes(search.toLowerCase()) ||
    c.grupo?.toLowerCase().includes(search.toLowerCase()) ||
    c.materia?.nombre?.toLowerCase().includes(search.toLowerCase())
  )

  const addHorario = () => setForm({ ...form, horario: [...form.horario, { dia: 'Lunes', hora_inicio: '09:00', hora_fin: '10:30' }] })
  const removeHorario = (i: number) => setForm({ ...form, horario: form.horario.filter((_, idx) => idx !== i) })
  const updateHorario = (i: number, field: string, value: string) => {
    const h = [...form.horario]
    h[i] = { ...h[i], [field]: value }
    setForm({ ...form, horario: h })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('clases')
        .insert({ ...form, cupo_maximo: Number(form.cupo_maximo) })
        .select('*, materia:materias(id,nombre,color), tutor:tutores(id,profile:profiles(full_name))')
        .single()
      if (error) throw error
      setClases([data, ...clases])
      setTab('lista')
      setForm({ nombre: '', materia_id: materias[0]?.id || '', tutor_id: '', grupo: 'G1', modalidad: 'presencial', sala_url: '', cupo_maximo: 25, horario: [{ dia: 'Lunes', hora_inicio: '09:00', hora_fin: '10:30' }] })
    } catch (err: any) { alert(err.message) }
    finally { setLoading(false) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Archivar esta clase?')) return
    await supabase.from('clases').update({ activa: false }).eq('id', id)
    setClases(clases.filter(c => c.id !== id))
  }

  return (
    <div>
      <div className="flex gap-0 mb-5 border-b border-slate-200">
        {(['lista','nuevo'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-all ${tab === t ? 'text-blue-500 border-blue-500' : 'text-slate-400 border-transparent'}`}>
            {t === 'lista' ? 'Todas las clases' : 'Crear clase'}
          </button>
        ))}
      </div>

      {tab === 'lista' && (
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between p-4 border-b border-slate-100">
            <span className="text-sm font-semibold text-slate-700">{filtered.length} clases activas</span>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className="pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-300 w-44"
                placeholder="Buscar..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <BookOpen size={36} className="mx-auto mb-3 opacity-20" />
              <p className="text-sm">No hay clases registradas</p>
              <button onClick={() => setTab('nuevo')} className="mt-2 text-blue-500 text-sm hover:underline">Crear primera clase →</button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  {['Clase','Materia','Tutor','Grupo','Horario','Modalidad','Cupo',''].map(h => (
                    <th key={h} className="py-3 px-4 text-left text-xs text-slate-400 font-medium uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50 last:border-0">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: c.materia?.color || '#3B82F6' }} />
                        <span className="font-medium text-slate-800">{c.nombre}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{c.materia?.nombre}</td>
                    <td className="py-3 px-4 text-slate-600 text-xs">{c.tutor?.profile?.full_name || '—'}</td>
                    <td className="py-3 px-4">
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">{c.grupo}</span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500">
                      {Array.isArray(c.horario) ? c.horario.map((h: any) => `${h.dia} ${h.hora_inicio}`).join(', ') : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium ${
                        c.modalidad === 'online' ? 'bg-blue-50 text-blue-700' :
                        c.modalidad === 'hibrida' ? 'bg-purple-50 text-purple-700' :
                        'bg-slate-100 text-slate-600'}`}>
                        {c.modalidad === 'online' ? <Monitor size={10} /> : <MapPin size={10} />}
                        {c.modalidad}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{c.cupo_maximo}</td>
                    <td className="py-3 px-4">
                      <div className="flex gap-1.5">
                        <button className="text-slate-400 hover:text-blue-500 p-1"><Edit2 size={13} /></button>
                        <button onClick={() => handleDelete(c.id)} className="text-slate-400 hover:text-red-500 p-1"><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'nuevo' && (
        <div className="max-w-2xl">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="font-bold text-base mb-5" style={{ fontFamily: 'Syne,sans-serif' }}>Crear nueva clase</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3 pb-2 border-b border-slate-100">Información general</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Nombre de la clase</label>
                    <input required className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                      placeholder="Ej: Matemáticas Avanzadas G3" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Materia</label>
                    <select className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:border-blue-400"
                      value={form.materia_id} onChange={e => setForm({ ...form, materia_id: e.target.value })}>
                      {materias.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Tutor</label>
                    <select className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:border-blue-400"
                      value={form.tutor_id} onChange={e => setForm({ ...form, tutor_id: e.target.value })}>
                      <option value="">Sin asignar</option>
                      {tutores.map((t: any) => <option key={t.id} value={t.id}>{t.profile?.full_name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Grupo</label>
                    <select className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:border-blue-400"
                      value={form.grupo} onChange={e => setForm({ ...form, grupo: e.target.value })}>
                      {GRUPOS.map(g => <option key={g}>{g}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Modalidad</label>
                    <select className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:border-blue-400"
                      value={form.modalidad} onChange={e => setForm({ ...form, modalidad: e.target.value })}>
                      <option value="presencial">Presencial</option>
                      <option value="online">Online</option>
                      <option value="hibrida">Híbrida</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Sala / URL</label>
                    <input className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                      placeholder="Sala A / meet.google.com/..." value={form.sala_url} onChange={e => setForm({ ...form, sala_url: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Cupo máximo</label>
                    <input type="number" className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                      value={form.cupo_maximo} onChange={e => setForm({ ...form, cupo_maximo: Number(e.target.value) })} />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Horario semanal</p>
                  <button type="button" onClick={addHorario} className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-600">
                    <Plus size={12} /> Agregar día
                  </button>
                </div>
                <div className="space-y-2">
                  {form.horario.map((h, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <select className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none"
                        value={h.dia} onChange={e => updateHorario(i, 'dia', e.target.value)}>
                        {DIAS_SEMANA.map(d => <option key={d}>{d}</option>)}
                      </select>
                      <input type="time" className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none"
                        value={h.hora_inicio} onChange={e => updateHorario(i, 'hora_inicio', e.target.value)} />
                      <span className="text-slate-400 text-xs">a</span>
                      <input type="time" className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none"
                        value={h.hora_fin} onChange={e => updateHorario(i, 'hora_fin', e.target.value)} />
                      {form.horario.length > 1 && (
                        <button type="button" onClick={() => removeHorario(i)} className="text-slate-400 hover:text-red-500 p-1"><Trash2 size={13} /></button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button type="submit" disabled={loading}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 transition-all">
                  {loading ? 'Creando...' : 'Crear clase'}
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
