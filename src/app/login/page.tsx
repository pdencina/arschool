import LoginForm from '@/components/auth/LoginForm'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#0A1628] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-2xl" style={{ fontFamily: 'Syne, sans-serif' }}>AR</span>
          </div>
          <h1 className="text-white font-bold text-2xl" style={{ fontFamily: 'Syne, sans-serif' }}>AR School Global</h1>
          <p className="text-white/40 text-sm mt-1 tracking-widest uppercase text-xs">Intranet Educacional</p>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-2xl">
          <h2 className="font-bold text-lg text-[#0A1628] mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>Bienvenido</h2>
          <p className="text-slate-400 text-sm mb-6">Ingresa tus credenciales para continuar</p>
          <LoginForm />
        </div>

        <p className="text-center text-white/20 text-xs mt-6">
          © {new Date().getFullYear()} AR School Global · arschoolglobal.com
        </p>
      </div>
    </div>
  )
}
