'use client'

import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Clock, MapPin, Monitor, Calendar } from 'lucide-react'

const DIAS_SEMANA = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']
const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']

const ESTADO_CFG: Record<string, { cls: string; dot: string }> = {
  programada: { cls: 'bg-blue-50 text-blue-700',      dot: '#3B82F6' },
  en_curso:   { cls: 'bg-emerald-50 text-emerald-700', dot: '#10B981' },
  completada: { cls: 'bg-slate-100 text-slate-500',    dot: '#94A3B8' },
  cancelada:  { cls: 'bg-red-50 text-red-600',         dot: '#EF4444' },
}

export default function CalendarioClient({ sesiones }: { sesiones: any[] }) {
  const today = new Date()
  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [selectedDay, setSelectedDay] = useState<string>(today.toISOString().split('T')[0])
  const [view, setView] = useState<'month' | 'week'>('month')

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const daysInPrevMonth = new Date(year, month, 0).getDate()

  // Build calendar grid (6 weeks × 7 days)
  const calDays = useMemo(() => {
    const days = []
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({ day: daysInPrevMonth - i, current: false, dateStr: '' })
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${year}-${String(month + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`
      days.push({ day: d, current: true, dateStr: ds })
    }
    let next = 1
    while (days.length % 7 !== 0) {
      days.push({ day: next++, current: false, dateStr: '' })
    }
    return days
  }, [year, month, firstDay, daysInMonth, daysInPrevMonth])

  // Group sesiones by date
  const sessByDate = useMemo(() => {
    const map: Record<string, any[]> = {}
    sesiones.forEach(s => {
      if (!map[s.fecha]) map[s.fecha] = []
      map[s.fecha].push(s)
    })
    return map
  }, [sesiones])

  const selectedSesiones = sessByDate[selectedDay] || []
  const todayStr = today.toISOString().split('T')[0]

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))

  return (
    <div className="grid grid-cols-3 gap-5">
      {/* Calendar grid */}
      <div className="col-span-2 bg-white rounded-xl border border-slate-200 p-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <button onClick={prevMonth} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
              <ChevronLeft size={18} className="text-slate-500" />
            </button>
            <h2 className="font-bold text-base text-[#0A1628]" style={{ fontFamily: 'Syne,sans-serif' }}>
              {MESES[month]} {year}
            </h2>
            <button onClick={nextMonth} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
              <ChevronRight size={18} className="text-slate-500" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1)); setSelectedDay(todayStr) }}
              className="text-xs text-blue-500 hover:text-blue-600 font-medium px-3 py-1.5 border border-blue-200 rounded-lg hover:bg-blue-50 transition-all"
            >
              Hoy
            </button>
            <div className="flex rounded-lg border border-slate-200 overflow-hidden">
              {(['month','week'] as const).map(v => (
                <button key={v} onClick={() => setView(v)}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors ${view===v?'bg-blue-500 text-white':'text-slate-500 hover:bg-slate-50'}`}>
                  {v === 'month' ? 'Mes' : 'Semana'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Day labels */}
        <div className="grid grid-cols-7 mb-2">
          {DIAS_SEMANA.map(d => (
            <div key={d} className="text-center text-xs font-medium text-slate-400 py-2">{d}</div>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-7 gap-1">
          {calDays.map((cell, i) => {
            const isToday = cell.dateStr === todayStr
            const isSelected = cell.dateStr === selectedDay
            const events = cell.dateStr ? sessByDate[cell.dateStr] || [] : []
            return (
              <div
                key={i}
                onClick={() => cell.current && cell.dateStr && setSelectedDay(cell.dateStr)}
                className={`min-h-[72px] p-1.5 rounded-xl transition-all ${
                  cell.current ? 'cursor-pointer hover:bg-blue-50' : 'opacity-30'
                } ${isSelected && cell.current ? 'bg-blue-50 ring-2 ring-blue-200' : ''}`}
              >
                <div className={`w-7 h-7 flex items-center justify-center rounded-full text-sm mb-1 font-medium mx-auto ${
                  isToday ? 'bg-blue-500 text-white' :
                  isSelected ? 'text-blue-600' :
                  'text-slate-600'
                }`}>
                  {cell.day}
                </div>
                <div className="space-y-0.5">
                  {events.slice(0, 2).map((ev, ei) => (
                    <div key={ei} className="text-[9px] px-1.5 py-0.5 rounded-md truncate font-medium"
                      style={{ background: (ev.clase?.materia?.color || '#3B82F6') + '20', color: ev.clase?.materia?.color || '#3B82F6' }}>
                      {ev.hora_inicio?.slice(0,5)} {ev.clase?.nombre?.split(' ')[0]}
                    </div>
                  ))}
                  {events.length > 2 && (
                    <div className="text-[9px] text-slate-400 px-1">+{events.length - 2} más</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Day detail */}
      <div className="space-y-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Calendar size={16} className="text-blue-500" />
            <h3 className="font-bold text-sm text-[#0A1628]" style={{ fontFamily: 'Syne,sans-serif' }}>
              {selectedDay === todayStr ? 'Hoy — ' : ''}
              {new Date(selectedDay + 'T12:00:00').toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })}
            </h3>
          </div>

          {selectedSesiones.length === 0 ? (
            <div className="py-8 text-center text-slate-300">
              <Calendar size={28} className="mx-auto mb-2" />
              <p className="text-xs">Sin clases este día</p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedSesiones
                .sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio))
                .map((ses: any) => {
                const cfg = ESTADO_CFG[ses.estado] || ESTADO_CFG.programada
                return (
                  <div key={ses.id} className="border border-slate-100 rounded-xl p-3 hover:border-blue-200 transition-colors">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="font-semibold text-slate-800 text-sm">{ses.clase?.nombre}</div>
                        <div className="text-xs text-slate-400">{ses.clase?.grupo}</div>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${cfg.cls}`}>
                        {ses.estado.replace('_',' ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock size={11} />
                        {ses.hora_inicio?.slice(0,5)} – {ses.hora_fin?.slice(0,5)}
                      </span>
                      <span className="flex items-center gap-1">
                        {ses.clase?.modalidad === 'online' ? <Monitor size={11} /> : <MapPin size={11} />}
                        {ses.clase?.modalidad}
                      </span>
                    </div>
                    {ses.clase?.materia && (
                      <div className="mt-2 flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full" style={{ background: ses.clase.materia.color }} />
                        <span className="text-[11px] text-slate-400">{ses.clase.materia.nombre}</span>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Month summary */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="font-bold text-sm text-[#0A1628] mb-3" style={{ fontFamily: 'Syne,sans-serif' }}>
            Resumen — {MESES[month]}
          </h3>
          <div className="space-y-2">
            {[
              { label: 'Total sesiones', value: sesiones.length },
              { label: 'Completadas', value: sesiones.filter(s => s.estado === 'completada').length, color: '#10B981' },
              { label: 'Programadas', value: sesiones.filter(s => s.estado === 'programada').length, color: '#3B82F6' },
              { label: 'Canceladas', value: sesiones.filter(s => s.estado === 'cancelada').length, color: '#EF4444' },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <span className="text-xs text-slate-500">{item.label}</span>
                <span className="text-sm font-bold" style={{ color: item.color || '#0A1628' }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
