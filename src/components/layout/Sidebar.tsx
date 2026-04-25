'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  LayoutDashboard, CalendarDays, BookOpen, Users, UserCheck,
  ClipboardList, BarChart3, CreditCard, MessageSquare, GraduationCap,
  LogOut, Settings, Bell, ChevronRight
} from 'lucide-react'

const navSections = [
  {
    label: 'Principal',
    items: [
      { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { href: '/calendario', icon: CalendarDays, label: 'Calendario' },
    ]
  },
  {
    label: 'Educación',
    items: [
      { href: '/clases', icon: BookOpen, label: 'Clases & Cursos' },
      { href: '/tutores', icon: Users, label: 'Tutores' },
      { href: '/estudiantes', icon: GraduationCap, label: 'Estudiantes' },
      { href: '/asistencias', icon: UserCheck, label: 'Asistencias' },
      { href: '/planificacion', icon: ClipboardList, label: 'Planificación' },
    ]
  },
  {
    label: 'Administración',
    items: [
      { href: '/reportes', icon: BarChart3, label: 'Reportes' },
      { href: '/pagos', icon: CreditCard, label: 'Pagos & Matrículas' },
      { href: '/comunicados', icon: MessageSquare, label: 'Comunicados' },
    ]
  },
]

interface SidebarProps {
  userName: string
  userRole: string
}

export default function Sidebar({ userName, userRole }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const initials = userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="w-[220px] min-w-[220px] bg-[#0A1628] flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm" style={{fontFamily:'Syne,sans-serif'}}>AR</span>
          </div>
          <div>
            <div className="text-white font-bold text-sm leading-tight" style={{fontFamily:'Syne,sans-serif'}}>AR School</div>
            <div className="text-white/40 text-[9px] tracking-widest uppercase">Global · Intranet</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-3">
        {navSections.map((section) => (
          <div key={section.label} className="mb-5">
            <div className="text-[9px] uppercase tracking-[2px] text-white/30 px-2 mb-1.5 font-medium">
              {section.label}
            </div>
            {section.items.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 px-2.5 py-[9px] rounded-lg text-[13px] mb-0.5 transition-all duration-150 ${
                    isActive
                      ? 'bg-blue-500 text-white font-medium'
                      : 'text-white/55 hover:bg-white/[0.07] hover:text-white'
                  }`}
                >
                  <Icon size={16} className={isActive ? 'opacity-100' : 'opacity-70'} />
                  {item.label}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      {/* User area */}
      <div className="px-3 pb-4 border-t border-white/[0.08] pt-3">
        <Link href="/configuracion" className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-white/[0.07] transition-all mb-1">
          <Settings size={14} className="text-white/40" />
          <span className="text-white/40 text-xs">Configuración</span>
        </Link>
        <div className="flex items-center gap-2.5 mt-2">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-xs font-semibold text-white flex-shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-white text-xs font-medium truncate">{userName}</div>
            <div className="text-white/40 text-[10px] capitalize">{userRole}</div>
          </div>
          <button
            onClick={handleSignOut}
            className="text-white/30 hover:text-white/70 transition-colors p-1"
            title="Cerrar sesión"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  )
}
