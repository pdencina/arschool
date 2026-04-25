'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Send, Users, MessageSquare, Eye } from 'lucide-react'

const DESTINATARIOS = [
  { value: 'todos', label: 'Todos (padres, tutores, estudiantes)' },
  { value: 'padres', label: 'Solo padres/apoderados' },
  { value: 'tutores', label: 'Solo tutores' },
  { value: 'estudiantes', label: 'Solo estudiantes' },
  { value: 'grupo_especifico', label: 'Grupo específico' },
]

type Tab = 'lista' | 'nuevo'

export default function ComunicadosClient({ comunicados: init }: { comunicados: any[] }) {
  const [comunicados, setComunicados] = useState(init)
  const [tab, setTab] = useState<Tab>('lista')
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState<any>(null)
  const supabase = createClient()

  const [form, setForm] = useState({
    asunto: '', mensaje: '', destinatarios: 'padres', grupo_especifico: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data: user } = await supabase.auth.getUser()
      const { data, error } = await supabase
        .from('comunicados')
        .insert({ ...form, enviado_por: user.user?.id, total_destinatarios: 0 })
        .select('*, emisor:profiles(full_name)')
        .single()
      if (error) throw error
      setComunicados([data, ...comunicados])
      setTab('lista')
      setForm({ asunto: '', mensaje: '', destinatarios: 'padres', grupo_especifico: '' })
      alert('Comunicado enviado correctamente')
    } catch (err: any) { alert(err.message) }
    finally { setLoading(false) }
  }

  const getDestLabel = (val: string) => DESTINATARIOS.find(d => d.value === val)?.label || val

  return (
    <div>
      <div className="flex gap-0 mb-5 border-b border-slate-200">
        {([['lista','Comunicados enviados'],['nuevo','Nuevo comunicado']] as [Tab,string][]).map(([t,l]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-all ${tab===t?'text-blue-500 border-blue-500':'text-slate-400 border-transparent'}`}>
            {l}
          </button>
        ))}
      </div>

      {tab === 'lista' && (
        <div className="grid grid-cols-3 gap-5">
          <div className="col-span-2">
            {comunicados.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 py-16 text-center text-slate-400">
                <MessageSquare size={36} className="mx-auto mb-3 opacity-20" />
                <p className="text-sm">No hay comunicados enviados</p>
                <button onClick={() => setTab('nuevo')} className="mt-2 text-blue-500 text-sm hover:underline">Enviar primero →</button>
              </div>
            ) : (
              <div className="space-y-3">
                {comunicados.map(c => (
                  <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-sm transition-shadow cursor-pointer"
                    onClick={() => setPreview(c)}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                          <MessageSquare size={14} className="text-blue-500" />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-800 text-sm">{c.asunto}</div>
                          <div className="text-xs text-slate-400 mt-1 line-clamp-1">{c.mensaje?.substring(0, 80)}...</div>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="text-xs text-slate-400 flex items-center gap-1">
                              <Users size={11} />{getDestLabel(c.destinatarios)}
                            </span>
                            {c.total_destinatarios > 0 && (
                              <span className="text-xs text-slate-400">{c.total_destinatarios} destinatarios</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-xs text-slate-400">{new Date(c.fecha_envio).toLocaleDateString('es-CL')}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{c.emisor?.full_name}</div>
                        <button className="mt-2 text-xs text-blue-500 flex items-center gap-1">
                          <Eye size={11} />Ver
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Preview */}
          <div>
            {preview ? (
              <div className="bg-white rounded-xl border border-slate-200 p-5 sticky top-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-sm" style={{ fontFamily: 'Syne,sans-serif' }}>Vista previa</h3>
                  <button onClick={() => setPreview(null)} className="text-slate-400 hover:text-slate-600 text-xs">Cerrar</button>
                </div>
                <div className="space-y-3">
                  <div>
                    <span className="text-xs text-slate-400 uppercase tracking-wide">Asunto</span>
                    <p className="text-sm font-medium text-slate-800 mt-1">{preview.asunto}</p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 uppercase tracking-wide">Para</span>
                    <p className="text-sm text-slate-700 mt-1">{getDestLabel(preview.destinatarios)}</p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 uppercase tracking-wide">Mensaje</span>
                    <p className="text-sm text-slate-700 mt-1 leading-relaxed whitespace-pre-wrap">{preview.mensaje}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 text-xs text-slate-400">
                    Enviado: {new Date(preview.fecha_envio).toLocaleString('es-CL')}
                    {preview.emisor && ` · por ${preview.emisor.full_name}`}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-5 text-center text-slate-300">
                <Eye size={24} className="mx-auto mb-2" />
                <p className="text-xs">Haz clic en un comunicado para verlo</p>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'nuevo' && (
        <div className="max-w-2xl">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="font-bold text-base mb-5" style={{ fontFamily: 'Syne,sans-serif' }}>Nuevo comunicado</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1.5">Asunto</label>
                <input required className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
                  placeholder="Asunto del comunicado" value={form.asunto} onChange={e => setForm({...form,asunto:e.target.value})} />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1.5">Destinatarios</label>
                <select className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none"
                  value={form.destinatarios} onChange={e => setForm({...form,destinatarios:e.target.value})}>
                  {DESTINATARIOS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
              </div>
              {form.destinatarios === 'grupo_especifico' && (
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1.5">Especificar grupo</label>
                  <input className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none"
                    placeholder="Ej: G3, B2..." value={form.grupo_especifico} onChange={e => setForm({...form,grupo_especifico:e.target.value})} />
                </div>
              )}
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1.5">Mensaje</label>
                <textarea required rows={6} className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 resize-none"
                  placeholder="Escribe el mensaje del comunicado..." value={form.mensaje} onChange={e => setForm({...form,mensaje:e.target.value})} />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={loading} className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50">
                  <Send size={14} />{loading ? 'Enviando...' : 'Enviar comunicado'}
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
