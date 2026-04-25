'use client'

import { Bell, Plus } from 'lucide-react'
import { useState } from 'react'

interface TopbarProps {
  title: string
  actionLabel?: string
  onAction?: () => void
}

export default function Topbar({ title, actionLabel, onAction }: TopbarProps) {
  const [notifCount] = useState(3)

  return (
    <header className="bg-white border-b border-slate-200 px-6 h-14 flex items-center justify-between flex-shrink-0 sticky top-0 z-10">
      <h1 className="font-bold text-base text-[#0A1628]" style={{ fontFamily: 'Syne, sans-serif' }}>
        {title}
      </h1>
      <div className="flex items-center gap-3">
        <button className="relative p-1.5 text-slate-400 hover:text-slate-600 transition-colors">
          <Bell size={18} />
          {notifCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
              {notifCount}
            </span>
          )}
        </button>
        {actionLabel && onAction && (
          <button
            onClick={onAction}
            className="bg-blue-500 hover:bg-blue-600 text-white px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 active:scale-95"
          >
            <Plus size={15} />
            {actionLabel}
          </button>
        )}
      </div>
    </header>
  )
}
