'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Trash2, CheckCircle, Clock, AlertTriangle, XCircle } from 'lucide-react'

const ESTADO_CFG = {
  borrador:  { label: 'Borrador',  cls: 'bg-slate-100 text-slate-600',   icon: Clock },
  revision:  { label: 'En revisión', cls: 'bg-amber-50 text-amber-700', icon: AlertTriangle },
  aprobado:  { label: 'Aprobado',  cls: 'bg-emerald-50 text-emerald-700', icon: CheckCircle },
  rechazado: { label: 'Rechazado', cls: 'bg-red-50 text-red-700',        icon: XCircle },
}

type Tab = 'lista' | 'nuevo'

export default function PlanificacionClient({ planificaciones: init, clases, tutores }: {
  planificaciones: any[], clases: any[], tutores: any[]
}) {
  const [planificaciones, setPlanificaciones] = useState(init)
  const [tab, setTab] = useState<Tab>('lista')
  const [loading, setLoading] = useState(false)
  const [estadoFilter, setEstadoFilter] = useState('')
  const supabase = createClient()

  const [form, setForm] = useState({
    clase_id: clases[0]?.id || '', tutor_id: tutores[0]?.id || '',
    titulo: '', descripcion: '', unidad: '',
    semana_inicio: 1, semana_fin: 4,
    estado: 'borrador',
    recursos: [] as {tipo: string, nombre: string, url: string}[]
  })

  const filtered = planificaciones.filter(p =>
    estadoFilter ? p.estado === estadoFilter : true
  )

  const addRecurso = () => setForm({ ...form, recursos: [...form.recursos, { tipo: 'PDF', nombre: '', url: '' }] })
  const removeRecurso = (i: number) => setForm({ ...form, recursos: form.recursos.filter((_, idx) => idx !== i) })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('planificaciones')
        .insert(form)
        .select('*, clase:clases(id,nombre,grupo,materia:materias(nombre,color)), tutor:tutores(id,profile:profiles(full_name))')
        .single()
      if (error) throw error
      setPlanificaciones([data, ...planificaciones])
      setTab('lista')
    } catch (err: any) { alert(err.message) }
    finally { setLoading(false) }
  }

  const handleEstado = async (id: string, nuevoEstado: string) => {
    await supabase.from('planificaciones').update({ estado: nuevoEstado }).eq('id', id)
    setPlanificaciones(planificaciones.map(p => p.id === id ? { ...p, estado: nuevoEstado } : p))
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar planificación?')) return
    await supabase.from('planificaciones').delete().eq('id', id)
    setPlanificaciones(planificaciones.filter(p => p.id !== id))
  }

  // Progress per materia
  const byMateria: Record<string, { total: number, aprobado: number, color: string }> = {}
  planificaciones.forEach(p => {
    const m = p.clase?.materia?.nombre || 'Sin materia'
    const c = p.clase?.materia?.color || '#94A3B8'
    if (!byMateria[m]) byMateria[m] = { total: 0, aprobado: 0, color: c }
    byMateria[m].total++
    if (p.estado === 'aprobado') byMateria[m].aprobado++
  })

  return (
    <div>
      <div className="flex gap-0 mb-5 border-b border-slate-200">
        {(['lista','nuevo'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-all ${tab===t?'text-blue-500 border-blue-500':'text-slate-400 border-transparent'}`}>
            {t==='lista'?'Planificaciones':'Nueva planificación'}
          </button>
        ))}
      </div>

      {tab === 'lista' && (
        <div className="grid grid-cols-3 gap-5">
          <div className="col-span-2">
            <div className="bg-white rounded-xl border border-slate-200">
              <div className="flex items-center justify-between p-4 border-b border-slate-100">
                <span className="text-sm font-semibold text-slate-700">{filtered.length} planificaciones</span>
                <select className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none"
                  value={estadoFilter} onChange={e => setEstadoFilter(e.target.value)}>
                  <option value="">Todos los estados</option>
                  {Object.entries(ESTADO_CFG).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
              {filtered.length === 0 ? (
                <div className="py-14 text-center text-slate-400 text-sm">No hay planificaciones</div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      {['Clase','Tutor','Unidad','Semanas','Estado','Acciones'].map(h => (
                        <th key={h} className="py-3 px-4 text-left text-xs text-slate-400 font-medium uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(p => {
                      const cfg = ESTADO_CFG[p.estado as keyof typeof ESTADO_CFG] || ESTADO_CFG.borrador
                      const Icon = cfg.icon
                      return (
                        <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50 last:border-0">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full" style={{ background: p.clase?.materia?.color || '#94A3B8' }} />
                              <div>
                                <div className="font-medium text-slate-800 text-xs">{p.clase?.nombre}</div>
                                <div className="text-slate-400 text-xs">{p.titulo}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-600 text-xs">{p.tutor?.profile?.full_name}</td>
                          <td className="py-3 px-4 text-slate-600 text-xs">{p.unidad || '—'}</td>
                          <td className="py-3 px-4 text-slate-500 text-xs">
                            {p.semana_inicio && p.semana_fin ? `Sem ${p.semana_inicio}–${p.semana_fin}` : '—'}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium ${cfg.cls}`}>
                              <Icon size={11} />{cfg.label}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1">
                              {p.estado === 'revision' && (
                                <button onClick={() => handleEstado(p.id, 'aprobado')}
                                  className="text-xs text-emerald-600 hover:bg-emerald-50 px-2 py-1 rounded-md transition-colors">
                                  Aprobar
                                </button>
                              )}
                              {p.estado === 'borrador' && (
                                <button onClick={() => handleEstado(p.id, 'revision')}
                                  className="text-xs text-amber-600 hover:bg-amber-50 px-2 py-1 rounded-md transition-colors">
                                  Enviar
                                </button>
                              )}
                              <button onClick={() => handleDelete(p.id)} className="text-slate-400 hover:text-red-500 p-1"><Trash2 size={13} /></button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Progress sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="font-bold text-sm mb-4" style={{ fontFamily: 'Syne,sans-serif' }}>Progreso curricular</h3>
              {Object.entries(byMateria).length === 0 ? (
                <p className="text-xs text-slate-400">Sin datos aún</p>
              ) : Object.entries(byMateria).map(([m, v]) => (
                <div key={m} className="mb-3 last:mb-0">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-700">{m}</span>
                    <span className="text-slate-400">{Math.round((v.aprobado/v.total)*100)}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full">
                    <div className="h-full rounded-full" style={{ width: `${(v.aprobado/v.total)*100}%`, background: v.color }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="font-bold text-sm mb-3" style={{ fontFamily: 'Syne,sans-serif' }}>Resumen</h3>
              {Object.entries(ESTADO_CFG).map(([key, cfg]) => {
                const count = planificaciones.filter(p => p.estado === key).length
                const Icon = cfg.icon
                return (
                  <div key={key} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${cfg.cls.split(' ')[1]}`}>
                      <Icon size={12} />{cfg.label}
                    </span>
                    <span className="text-sm font-bold text-slate-700">{count}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'nuevo' && (
        <div className="max-w-2xl">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="font-bold text-base mb-5" style={{ fontFamily: 'Syne,sans-serif' }}>Nueva planificación</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3 pb-2 border-b border-slate-100">Datos de la planificación</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Clase</label>
                    <select className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none"
                      value={form.clase_id} onChange={e => setForm({...form,clase_id:e.target.value})}>
                      {clases.map((c:any)=><option key={c.id} value={c.id}>{c.nombre} ({c.grupo})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Tutor</label>
                    <select className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none"
                      value={form.tutor_id} onChange={e => setForm({...form,tutor_id:e.target.value})}>
                      {tutores.map((t:any)=><option key={t.id} value={t.id}>{t.profile?.full_name}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Título</label>
                    <input required className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                      placeholder="Título de la planificación" value={form.titulo} onChange={e => setForm({...form,titulo:e.target.value})} />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Unidad temática</label>
                    <input className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                      placeholder="Ej: Álgebra" value={form.unidad} onChange={e => setForm({...form,unidad:e.target.value})} />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Estado inicial</label>
                    <select className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none"
                      value={form.estado} onChange={e => setForm({...form,estado:e.target.value})}>
                      <option value="borrador">Borrador</option>
                      <option value="revision">Enviar a revisión</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Semana inicio</label>
                    <input type="number" min={1} max={52} className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none"
                      value={form.semana_inicio} onChange={e => setForm({...form,semana_inicio:Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Semana fin</label>
                    <input type="number" min={1} max={52} className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none"
                      value={form.semana_fin} onChange={e => setForm({...form,semana_fin:Number(e.target.value)})} />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-medium text-slate-600 block mb-1.5">Descripción</label>
                    <textarea rows={3} className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                      placeholder="Descripción detallada de la planificación..." value={form.descripcion} onChange={e => setForm({...form,descripcion:e.target.value})} />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Recursos</p>
                  <button type="button" onClick={addRecurso} className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-600">
                    <Plus size={12} />Agregar recurso
                  </button>
                </div>
                {form.recursos.map((r,i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <select className="px-2 py-2 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none w-24"
                      value={r.tipo} onChange={e => { const rc=[...form.recursos]; rc[i]={...rc[i],tipo:e.target.value}; setForm({...form,recursos:rc}) }}>
                      {['PDF','Video','Quiz','Presentación','Material físico','Link'].map(t=><option key={t}>{t}</option>)}
                    </select>
                    <input className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none"
                      placeholder="Nombre del recurso" value={r.nombre}
                      onChange={e => { const rc=[...form.recursos]; rc[i]={...rc[i],nombre:e.target.value}; setForm({...form,recursos:rc}) }} />
                    <button type="button" onClick={() => removeRecurso(i)} className="text-slate-400 hover:text-red-500 p-1.5"><Trash2 size={13} /></button>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button type="submit" disabled={loading} className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50">
                  {loading ? 'Guardando...' : 'Guardar planificación'}
                </button>
                <button type="button" onClick={() => setTab('lista')} className="border border-slate-200 text-slate-600 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50">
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
