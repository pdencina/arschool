'use client'

import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts'
import { Download, FileText, TrendingUp, Users, BookOpen, DollarSign } from 'lucide-react'

const fmt = (n: number) =>
  new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(n)

const asistenciaMensual = [
  { mes: 'Nov', pct: 84 }, { mes: 'Dic', pct: 79 }, { mes: 'Ene', pct: 88 },
  { mes: 'Feb', pct: 91 }, { mes: 'Mar', pct: 86 }, { mes: 'Abr', pct: 87 },
]

const recaudacionMensual = [
  { mes: 'Nov', monto: 3200000 }, { mes: 'Dic', monto: 3500000 }, { mes: 'Ene', monto: 3800000 },
  { mes: 'Feb', monto: 3600000 }, { mes: 'Mar', monto: 3900000 }, { mes: 'Abr', monto: 4200000 },
]

const materiaData = [
  { name: 'Matemáticas', value: 82, color: '#3B82F6' },
  { name: 'Lenguaje', value: 91, color: '#10B981' },
  { name: 'Inglés', value: 68, color: '#8B5CF6' },
  { name: 'Ciencias', value: 74, color: '#F59E0B' },
  { name: 'Historia', value: 61, color: '#EF4444' },
  { name: 'Arte', value: 95, color: '#EC4899' },
]

interface Stats {
  totalEstudiantes: number
  totalTutores: number
  totalClases: number
  recaudado: number
  pendientePago: number
  pctAsistencia: number
  pctPlanificaciones: number
}

export default function ReportesClient({ stats }: { stats: Stats }) {
  const [tipoReporte, setTipoReporte] = useState('asistencia')
  const [fechaDesde, setFechaDesde] = useState(() => {
    const d = new Date(); d.setDate(1); return d.toISOString().split('T')[0]
  })
  const [fechaHasta, setFechaHasta] = useState(() => new Date().toISOString().split('T')[0])

  const kpis = [
    { label: 'Total estudiantes', value: stats.totalEstudiantes, icon: Users, color: '#3B82F6' },
    { label: 'Total tutores', value: stats.totalTutores, icon: Users, color: '#10B981' },
    { label: 'Clases activas', value: stats.totalClases, icon: BookOpen, color: '#8B5CF6' },
    { label: 'Recaudado (mes)', value: fmt(stats.recaudado), icon: DollarSign, color: '#F59E0B' },
    { label: 'Asistencia', value: `${stats.pctAsistencia}%`, icon: TrendingUp, color: '#10B981' },
    { label: 'Planif. aprobadas', value: `${stats.pctPlanificaciones}%`, icon: FileText, color: '#EC4899' },
  ]

  return (
    <div className="space-y-6">

      {/* KPI Grid */}
      <div className="grid grid-cols-6 gap-3">
        {kpis.map(k => {
          const Icon = k.icon
          return (
            <div key={k.label} className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-3" style={{ background: k.color + '18' }}>
                <Icon size={15} style={{ color: k.color }} />
              </div>
              <div className="text-xl font-bold text-[#0A1628]" style={{ fontFamily: 'Syne,sans-serif' }}>{k.value}</div>
              <div className="text-[11px] text-slate-400 mt-1">{k.label}</div>
            </div>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-5">
        {/* Asistencia mensual */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-sm text-[#0A1628]" style={{ fontFamily: 'Syne,sans-serif' }}>Asistencia mensual (%)</h2>
            <span className="text-xs text-slate-400">Últimos 6 meses</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={asistenciaMensual}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis domain={[70, 100]} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 12 }}
                formatter={(v: any) => [`${v}%`, 'Asistencia']}
              />
              <Line type="monotone" dataKey="pct" stroke="#3B82F6" strokeWidth={2.5} dot={{ r: 4, fill: '#3B82F6' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Recaudación mensual */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-sm text-[#0A1628]" style={{ fontFamily: 'Syne,sans-serif' }}>Recaudación mensual (CLP)</h2>
            <span className="text-xs text-slate-400">Últimos 6 meses</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={recaudacionMensual}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false}
                tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`} />
              <Tooltip
                contentStyle={{ border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 12 }}
                formatter={(v: any) => [fmt(v), 'Recaudado']}
              />
              <Bar dataKey="monto" fill="#10B981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Rendimiento por materia */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-bold text-sm text-[#0A1628] mb-4" style={{ fontFamily: 'Syne,sans-serif' }}>Rendimiento por materia</h2>
          <div className="space-y-3">
            {materiaData.map(m => (
              <div key={m.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700">{m.name}</span>
                  <span className="text-slate-400">{m.value}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full">
                  <div className="h-full rounded-full transition-all" style={{ width: `${m.value}%`, background: m.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Distribución estados pago */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-bold text-sm text-[#0A1628] mb-4" style={{ fontFamily: 'Syne,sans-serif' }}>Estado financiero</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Pagado', value: stats.recaudado || 4200000, fill: '#10B981' },
                  { name: 'Pendiente', value: stats.pendientePago || 680000, fill: '#F59E0B' },
                  { name: 'Vencido', value: 320000, fill: '#EF4444' },
                ]}
                cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                paddingAngle={3} dataKey="value"
              >
                {[0,1,2].map(i => <Cell key={i} />)}
              </Pie>
              <Tooltip
                contentStyle={{ border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 12 }}
                formatter={(v: any) => [fmt(v)]}
              />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Generador de reportes */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-bold text-sm text-[#0A1628] mb-4" style={{ fontFamily: 'Syne,sans-serif' }}>Generar reporte personalizado</h2>
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <label className="text-xs font-medium text-slate-600 block mb-1.5">Tipo de reporte</label>
            <select className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none"
              value={tipoReporte} onChange={e => setTipoReporte(e.target.value)}>
              <option value="asistencia">Asistencia por clase</option>
              <option value="rendimiento">Rendimiento académico</option>
              <option value="pagos">Pagos y matrículas</option>
              <option value="tutores">Actividad de tutores</option>
              <option value="planificacion">Avance curricular</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1.5">Desde</label>
            <input type="date" className="px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none"
              value={fechaDesde} onChange={e => setFechaDesde(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 block mb-1.5">Hasta</label>
            <input type="date" className="px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none"
              value={fechaHasta} onChange={e => setFechaHasta(e.target.value)} />
          </div>
          <button className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-all">
            <Download size={15} /> Exportar CSV
          </button>
          <button className="flex items-center gap-2 border border-slate-200 text-slate-600 px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50 transition-all">
            <FileText size={15} /> Vista previa
          </button>
        </div>

        <div className="mt-5 bg-slate-50 rounded-lg p-4 text-sm text-slate-500 text-center">
          Selecciona el tipo de reporte, rango de fechas y haz clic en <strong>Exportar CSV</strong> para descargar.
        </div>
      </div>
    </div>
  )
}
