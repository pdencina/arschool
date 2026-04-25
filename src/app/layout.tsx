import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AR School Global — Intranet',
  description: 'Sistema de gestión educacional AR School Global',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
