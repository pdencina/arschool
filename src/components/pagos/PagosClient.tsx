'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { DollarSign, TrendingUp, AlertCircle, GraduationCap, CheckCircle, Clock, XCircle } from 'lucide-react'

const fmt = (n: number) => new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(n)

const ESTADO_PAGO = {
  pagado:   { label: 'Pagado',   cls: 'bg-emerald-50 text-emerald-700', icon: CheckCircle },
  pendiente:{ label: 'Pendiente',cls: 'bg-amber-50 text-amber-700',     icon: Clock },
  vencido:  { label: 'Vencido',  cls: 'bg-red-50 text-red-700',         icon: AlertCircle },
  anulado:  { label: 'Anulado',  cls: 'bg-slate-100 text-slate-500',    icon: XCircle },
}

const PLANES = ['Full (5 materias)','Semi (3 materias)','Individual (1 materia)','Intensivo']

type Tab = 'matriculas' | 'pagos' | 'nuevo'

export default function PagosClient({ matriculas, pagos, estudiantes, stats }: {
  matriculas: any[], pagos: any[], estudiantes: any[],
  stats: { recaudado: number, pendiente: number, vencido: number, becas: number, totalMatriculas: number }
}) {
  const [tab, setTab] = useState<Tab>('matriculas')
  const [estadoFilter, setEstadoFilter] = useState('')
  const [loading, setLoading] = useState(false)
  const [localPagos, setLocalPagos] = useState(pagos)
  const [localMatriculas, setLocalMatriculas] = useState(matriculas)
  const supabase = createClient()

  const [form, setForm] = useState({
    estudiante_id: '', plan: 'Full (5 materias)',
    monto_mensual: 150000, beca_porcentaje: 0,
    fecha_inicio: new Date().toISOString().split('T')[0],
  })

  const filteredPagos = localPagos.filter(p => estadoFilter ? p.estado === estadoFilter : true)

  const handleMatricula = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('matriculas')
        .insert(form)
        .select('*, estudiante:estudiantes(id,grupo,profile:profiles(full_name,email))')
        .single()
      if (error) throw error
      setLocalMatriculas([data, ...localMatriculas])
      // Auto-crear primer pago
      const montoReal = form.monto_mensual * (1 - form.beca_porcentaje/100)
      if (montoReal > 0) {
        const venc = new Date(form.fecha_inicio)
        venc.setDate(venc.getDate() + 30)
        await supabase.from('pagos').insert({
          matricula_id: data.id,
          monto: montoReal,
          fecha_vencimiento: venc.toISOString().split('T')[0],
          estado: 'pendiente'
        })
      }
      setTab('matriculas')
      alert('Matrícula creada correctamente')
    } catch (err: any) { alert(err.message) }
    finally { setLoading(false) }
  }

  const handleMarcarPagado = async (pagoId: string) => {
    const today = new Date().toISOString().split('T')[0]
    await supabase.from('pagos').update({ estado: 'pagado', fecha_pago: today }).eq('id', pagoId)
    setLocalPagos(localPagos.map(p => p.id === pagoId ? { ...p, estado: 'pagado', fecha_pago: today } : p))
  }

  return (
    <div>
      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Recaudado (mes)', value: fmt(stats.recaudado), color: '#10B981', icon: DollarSign },
          { label: 'Pendiente', value: fmt(stats.pendiente), color: '#F59E0B', icon: Clock },
          { label: 'Vencido', value: fmt(stats.vencido), color: '#EF4444', icon: AlertCircle },
          { label: 'Becas activas', value: String(stats.becas), color: '#3B82F6', icon: GraduationCap },
        ].map(s => {
          const Icon = s.icon
          return (
            <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-0.5 h-full" style={{ background: s.color }} />
              <div className="flex justify-between items-start mb-3">
                <span className="text-[11px] text-slate-400 uppercase tracking-wide">{s.label}</span>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: s.color + '18' }}>
                  <Icon size={14} style={{ color: s.color }} />
                </div>
              </div>
              <div className="text-2xl font-bold text-[#0A1628]" style={{ fontFamily: 'Syne,sans-serif' }}>{s.value}</div>
            </div>
          )
        })}
      </div>

      {/* Tabs */}
      <div className="flex gap-0 mb-5 border-b border-slate-200">
        {([['matriculas','Matrículas'],['pagos','Historial de pagos'],['nuevo','Nueva matrícula']] as [Tab,string][]).map(([t,l]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-all ${tab===t?'text-blue-500 border-blue-500':'text-slate-400 border-transparent'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* MATRÍCULAS */}
      {tab === 'matriculas' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {['Estudiante','Plan','Mensualidad','Beca','Inicio','Estado',''].map(h=>(
                  <th key={h} className="py-3 px-4 text-left text-xs text-slate-400 font-medium uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {localMatriculas.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-slate-400 text-sm">No hay matrículas registradas</td></tr>
              ) : localMatriculas.map(m => (
                <tr key={m.id} className="border-b border-slate-100 hover:bg-slate-50 last:border-0">
                  <td className="py-3 px-4 font-medium text-slate-800">{m.estudiante?.profile?.full_name}</td>
                  <td className="py-3 px-4 text-slate-600 text-xs">{m.plan}</td>
                  <td className="py-3 px-4 font-medium">{fmt(m.monto_mensual)}</td>
                  <td className="py-3 px-4">
                    {m.beca_porcentaje > 0
                      ? <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">{m.beca_porcentaje}%</span>
                      : <span className="text-slate-400">—</span>}
                  </td>
                  <td className="py-3 px-4 text-slate-500 text-xs">{m.fecha_inicio}</td>
                  <td className="py-3 px-4">
                    <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full">Activa</span>
                  </td>
                  <td className="py-3 px-4">
                    <button className="text-xs text-blue-500 hover:underline">Ver pagos</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* PAGOS */}
      {tab === 'pagos' && (
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between p-4 border-b border-slate-100">
            <span className="text-sm font-semibold text-slate-700">{filteredPagos.length} pagos</span>
            <select className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none"
              value={estadoFilter} onChange={e => setEstadoFilter(e.target.value)}>
              <option value="">Todos</option>
              {Object.entries(ESTADO_PAGO).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {['Estudiante','Plan','Monto','Vencimiento','Pago','Estado','Acciones'].map(h=>(
                  <th key={h} className="py-3 px-4 text-left text-xs text-slate-400 font-medium uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredPagos.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-slate-400 text-sm">No hay pagos registrados</td></tr>
              ) : filteredPagos.map(p => {
                const cfg = ESTADO_PAGO[p.estado as keyof typeof ESTADO_PAGO] || ESTADO_PAGO.pendiente
                const Icon = cfg.icon
                return (
                  <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50 last:border-0">
                    <td className="py-3 px-4 font-medium text-slate-800">{p.matricula?.estudiante?.profile?.full_name || '—'}</td>
                    <td className="py-3 px-4 text-slate-500 text-xs">{p.matricula?.plan}</td>
                    <td className="py-3 px-4 font-medium">{fmt(p.monto)}</td>
                    <td className="py-3 px-4 text-slate-500 text-xs">{p.fecha_vencimiento}</td>
                    <td className="py-3 px-4 text-slate-500 text-xs">{p.fecha_pago || '—'}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium ${cfg.cls}`}>
                        <Icon size={11} />{cfg.label}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {p.estado === 'pendiente' && (
                        <button onClick={() => handleMarcarPagado(p.id)}
                          className="text-xs text-emerald-600 hover:bg-emerald-50 px-2 py-1 rounded-md transition-colors">
                          Marcar pagado
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* NUEVA MATRÍCULA */}
      {tab === 'nuevo' && (
        <div className="max-w-lg">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="font-bold text-base mb-5" style={{ fontFamily: 'Syne,sans-serif' }}>Nueva matrícula</h2>
            <form onSubmit={handleMatricula} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1.5">Estudiante</label>
                <select required className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:border-blue-400"
                  value={form.estudiante_id} onChange={e => setForm({...form,estudiante_id:e.target.value})}>
                  <option value="">-- Seleccionar estudiante --</option>
                  {estudiantes.map((e:any) => <option key={e.id} value={e.id}>{e.profile?.full_name} ({e.grupo})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1.5">Plan</label>
                  <select className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none"
                    value={form.plan} onChange={e => setForm({...form,plan:e.target.value})}>
                    {PLANES.map(p=><option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1.5">Mensualidad (CLP)</label>
                  <input type="number" className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none"
                    value={form.monto_mensual} onChange={e => setForm({...form,monto_mensual:Number(e.target.value)})} />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1.5">Beca (%)</label>
                  <input type="number" min={0} max={100} className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none"
                    value={form.beca_porcentaje} onChange={e => setForm({...form,beca_porcentaje:Number(e.target.value)})} />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1.5">Fecha inicio</label>
                  <input type="date" className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none"
                    value={form.fecha_inicio} onChange={e => setForm({...form,fecha_inicio:e.target.value})} />
                </div>
              </div>
              <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-600">
                <strong>Monto efectivo:</strong> {fmt(form.monto_mensual * (1 - form.beca_porcentaje/100))}/mes
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={loading} className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50">
                  {loading ? 'Creando...' : 'Crear matrícula'}
                </button>
                <button type="button" onClick={() => setTab('matriculas')} className="border border-slate-200 text-slate-600 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50">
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
