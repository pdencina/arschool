'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { CheckCircle2, XCircle, Clock, FileCheck, UserCheck, Download } from 'lucide-react'

const ESTADO_CONFIG = {
  presente:    { label: 'Presente',    cls: 'bg-emerald-50 text-emerald-700', icon: CheckCircle2, color: '#10B981' },
  ausente:     { label: 'Ausente',     cls: 'bg-red-50 text-red-700',         icon: XCircle,      color: '#EF4444' },
  tardanza:    { label: 'Tardanza',    cls: 'bg-amber-50 text-amber-700',     icon: Clock,        color: '#F59E0B' },
  justificado: { label: 'Justificado', cls: 'bg-blue-50 text-blue-700',       icon: FileCheck,    color: '#3B82F6' },
}

export default function AsistenciasClient({ sesionesHoy, clases, asistenciasHoy, stats }: {
  sesionesHoy: any[], clases: any[], asistenciasHoy: any[],
  stats: { presentes: number, ausentes: number, tardanzas: number, justificados: number }
}) {
  const [tab, setTab] = useState<'hoy' | 'historial' | 'registrar'>('hoy')
  const [claseFilter, setClaseFilter] = useState('')
  const [registros, setRegistros] = useState<Record<string, string>>({})
  const [selectedSesion, setSelectedSesion] = useState('')
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  const total = stats.presentes + stats.ausentes + stats.tardanzas + stats.justificados || 1
  const pctPresente = Math.round((stats.presentes / total) * 100)

  const filteredAsistencias = asistenciasHoy.filter(a =>
    claseFilter ? a.sesion?.clase?.nombre === claseFilter : true
  )

  const handleGuardarAsistencia = async () => {
    if (!selectedSesion) return alert('Selecciona una sesión')
    setSaving(true)
    try {
      const rows = Object.entries(registros).map(([estudiante_id, estado]) => ({
        sesion_id: selectedSesion,
        estudiante_id,
        estado,
      }))
      const { error } = await supabase.from('asistencias').upsert(rows, { onConflict: 'sesion_id,estudiante_id' })
      if (error) throw error
      alert('Asistencia guardada correctamente')
      setTab('hoy')
    } catch (err: any) { alert(err.message) }
    finally { setSaving(false) }
  }

  return (
    <div>
      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Presentes', value: stats.presentes, color: '#10B981', pct: Math.round(stats.presentes/total*100) },
          { label: 'Ausentes',  value: stats.ausentes,  color: '#EF4444', pct: Math.round(stats.ausentes/total*100) },
          { label: 'Tardanzas', value: stats.tardanzas, color: '#F59E0B', pct: Math.round(stats.tardanzas/total*100) },
          { label: 'Justificados', value: stats.justificados, color: '#3B82F6', pct: Math.round(stats.justificados/total*100) },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="text-[11px] text-slate-400 uppercase tracking-wide mb-2">{s.label}</div>
            <div className="text-3xl font-bold text-[#0A1628] mb-1" style={{ fontFamily: 'Syne,sans-serif' }}>{s.value}</div>
            <div className="h-1 bg-slate-100 rounded-full">
              <div className="h-full rounded-full" style={{ width: `${s.pct}%`, background: s.color }} />
            </div>
            <div className="text-xs text-slate-400 mt-1">{s.pct}% del total</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-0 mb-5 border-b border-slate-200">
        {[['hoy','Registro de hoy'],['registrar','Registrar asistencia'],['historial','Historial']].map(([t,l]) => (
          <button key={t} onClick={() => setTab(t as any)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-all ${tab === t ? 'text-blue-500 border-blue-500' : 'text-slate-400 border-transparent hover:text-slate-600'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* HOY */}
      {tab === 'hoy' && (
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between p-4 border-b border-slate-100">
            <div>
              <span className="text-sm font-semibold text-slate-700">
                Hoy — {new Date().toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })}
              </span>
              <span className="ml-2 text-xs text-slate-400">{filteredAsistencias.length} registros</span>
            </div>
            <div className="flex items-center gap-2">
              <select className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none"
                value={claseFilter} onChange={e => setClaseFilter(e.target.value)}>
                <option value="">Todas las clases</option>
                {clases.map((c: any) => <option key={c.id}>{c.nombre}</option>)}
              </select>
              <button className="flex items-center gap-1.5 border border-slate-200 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50">
                <Download size={14} /> Exportar
              </button>
            </div>
          </div>
          {filteredAsistencias.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <UserCheck size={36} className="mx-auto mb-3 opacity-20" />
              <p className="text-sm">No hay registros de asistencia para hoy</p>
              <button onClick={() => setTab('registrar')} className="mt-3 text-blue-500 text-sm hover:underline">
                Registrar ahora →
              </button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  {['Estudiante','Clase','Tutor','Hora entrada','Estado','Observación'].map(h => (
                    <th key={h} className="py-3 px-4 text-left text-xs text-slate-400 font-medium uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredAsistencias.map((a: any) => {
                  const cfg = ESTADO_CONFIG[a.estado as keyof typeof ESTADO_CONFIG]
                  const Icon = cfg?.icon
                  return (
                    <tr key={a.id} className="border-b border-slate-100 hover:bg-slate-50 last:border-0">
                      <td className="py-3 px-4 font-medium text-slate-800">{a.estudiante?.profile?.full_name}</td>
                      <td className="py-3 px-4 text-slate-600">{a.sesion?.clase?.nombre}</td>
                      <td className="py-3 px-4 text-slate-400 text-xs">—</td>
                      <td className="py-3 px-4 text-slate-600">{a.hora_llegada || '—'}</td>
                      <td className="py-3 px-4">
                        {cfg && <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium ${cfg.cls}`}>
                          <Icon size={11} />{cfg.label}
                        </span>}
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-xs">{a.observacion || '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* REGISTRAR */}
      {tab === 'registrar' && (
        <div className="max-w-2xl">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="font-bold text-base mb-5 text-[#0A1628]" style={{ fontFamily: 'Syne,sans-serif' }}>
              Registrar asistencia
            </h2>
            <div className="mb-5">
              <label className="text-xs font-medium text-slate-600 block mb-1.5">Seleccionar sesión de hoy</label>
              <select className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:border-blue-400"
                value={selectedSesion} onChange={e => setSelectedSesion(e.target.value)}>
                <option value="">-- Seleccionar sesión --</option>
                {sesionesHoy.map((s: any) => (
                  <option key={s.id} value={s.id}>
                    {s.hora_inicio?.slice(0,5)} — {s.clase?.nombre} ({s.clase?.grupo})
                  </option>
                ))}
              </select>
            </div>

            {sesionesHoy.length === 0 && (
              <div className="bg-amber-50 border border-amber-100 rounded-lg p-4 text-sm text-amber-800">
                No hay sesiones programadas para hoy. Las sesiones deben crearse desde el módulo de Clases.
              </div>
            )}

            {selectedSesion && (
              <div className="space-y-2 mb-5">
                <p className="text-xs font-medium text-slate-500 mb-3">Marca el estado de cada estudiante:</p>
                {['Est. 1','Est. 2','Est. 3','Est. 4','Est. 5'].map((name, i) => {
                  const fakeId = `fake-${i}`
                  const estado = registros[fakeId] || 'presente'
                  return (
                    <div key={fakeId} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50">
                      <span className="text-sm font-medium text-slate-700">{name}</span>
                      <div className="flex gap-1.5">
                        {Object.entries(ESTADO_CONFIG).map(([key, cfg]) => (
                          <button key={key}
                            onClick={() => setRegistros({ ...registros, [fakeId]: key })}
                            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${estado === key ? cfg.cls + ' ring-1 ring-current' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}>
                            {cfg.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            <button onClick={handleGuardarAsistencia} disabled={saving || !selectedSesion}
              className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 transition-all">
              {saving ? 'Guardando...' : 'Guardar asistencia'}
            </button>
          </div>
        </div>
      )}

      {/* HISTORIAL */}
      {tab === 'historial' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-5">
            <input type="date" defaultValue={new Date().toISOString().split('T')[0]}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400" />
            <select className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none">
              <option>Todas las clases</option>
              {clases.map((c: any) => <option key={c.id}>{c.nombre}</option>)}
            </select>
            <button className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium">Consultar</button>
          </div>
          <div className="text-center py-12 text-slate-400">
            <p className="text-sm">Selecciona una fecha para ver el historial de asistencias</p>
          </div>
        </div>
      )}
    </div>
  )
}
