# AR School Global — Intranet Educacional

Sistema de gestión educacional completo para [arschoolglobal.com](https://arschoolglobal.com).

## Stack Tecnológico

| Capa        | Tecnología                              |
|-------------|----------------------------------------|
| Frontend    | Next.js 15 (App Router) + TypeScript   |
| Estilos     | Tailwind CSS + Google Fonts (Syne/DM Sans) |
| Backend/DB  | Supabase (PostgreSQL + Auth + RLS)     |
| Deploy      | Vercel                                  |
| Repositorio | GitHub                                  |

---

## Módulos del sistema

| Módulo            | Descripción                                              |
|-------------------|----------------------------------------------------------|
| Dashboard         | Métricas en tiempo real, clases del día, alertas         |
| Clases & Cursos   | Gestión de clases con horario flexible y modalidad       |
| Tutores           | Alta, disponibilidad, horarios semanales, asistencia     |
| Estudiantes       | Registro completo, apoderado, grupo, rendimiento         |
| Asistencias       | Registro diario por sesión, estados, historial           |
| Planificación     | Flujo curricular borrador → revisión → aprobado          |
| Pagos & Matrículas | Planes, becas, estado de cobros, vencimientos           |
| Comunicados       | Envío a padres, tutores, grupos específicos              |
| Reportes          | Gráficos de asistencia, recaudación, rendimiento         |
| Calendario        | Vista mensual de sesiones con detalle diario             |
| Configuración     | Perfil, contraseña, notificaciones, sistema              |

---

## Instalación local

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-org/arschoolglobal-intranet.git
cd arschoolglobal-intranet
npm install
```

### 2. Configurar Supabase

1. Crear proyecto en [supabase.com](https://supabase.com)
2. Ir a **SQL Editor** → ejecutar `supabase/schema.sql` completo
3. En **Authentication → Settings** → habilitar Email provider
4. Crear primer usuario admin en **Authentication → Users → Add user**
5. En la tabla `profiles`, cambiar el `role` de ese usuario a `admin`

### 3. Variables de entorno

```bash
cp .env.local.example .env.local
```

Editar `.env.local` con tus datos de Supabase (**Settings → API**):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Ejecutar en desarrollo

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000) → redirige a `/login`

---

## Deploy en Vercel

### Opción A: GitHub + Vercel (recomendado)

1. Push del código a GitHub
2. [vercel.com](https://vercel.com) → **New Project** → importar repositorio
3. **Environment Variables** → agregar las 3 variables de Supabase
4. **Deploy** → automático en cada push a `main`

### Opción B: Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

---

## Estructura del proyecto

```
arschoolglobal/
├── src/
│   ├── app/
│   │   ├── (intranet)/           # Rutas protegidas (requieren auth)
│   │   │   ├── layout.tsx        # Layout con Sidebar + verificación auth
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── tutores/page.tsx
│   │   │   ├── estudiantes/page.tsx
│   │   │   ├── asistencias/page.tsx
│   │   │   ├── planificacion/page.tsx
│   │   │   ├── clases/page.tsx
│   │   │   ├── pagos/page.tsx
│   │   │   ├── reportes/page.tsx
│   │   │   ├── comunicados/page.tsx
│   │   │   ├── calendario/page.tsx
│   │   │   └── configuracion/page.tsx
│   │   ├── login/page.tsx        # Página de login
│   │   ├── layout.tsx            # Root layout
│   │   └── page.tsx              # Redirect root → /dashboard o /login
│   ├── components/
│   │   ├── layout/               # Sidebar.tsx, Topbar.tsx
│   │   ├── auth/                 # LoginForm.tsx
│   │   ├── tutores/              # TutoresClient.tsx
│   │   ├── estudiantes/          # EstudiantesClient.tsx
│   │   ├── asistencias/          # AsistenciasClient.tsx
│   │   ├── clases/               # ClasesClient.tsx
│   │   ├── planificacion/        # PlanificacionClient.tsx
│   │   ├── pagos/                # PagosClient.tsx
│   │   ├── comunicados/          # ComunicadosClient.tsx
│   │   ├── reportes/             # ReportesClient.tsx
│   │   ├── calendario/           # CalendarioClient.tsx
│   │   └── configuracion/        # ConfiguracionClient.tsx
│   ├── lib/supabase/
│   │   ├── client.ts             # Browser Supabase client
│   │   └── server.ts             # Server Supabase client (SSR)
│   ├── types/index.ts            # Todos los TypeScript types
│   └── middleware.ts             # Protección de rutas con auth
├── supabase/
│   └── schema.sql                # Schema completo: tablas, RLS, triggers, vistas
├── .env.local.example            # Template de variables de entorno
├── vercel.json                   # Configuración de deploy
├── tailwind.config.ts
└── next.config.ts
```

---

## Roles de usuario

| Rol          | Acceso                                               |
|--------------|------------------------------------------------------|
| `admin`      | Acceso completo a todo el sistema                    |
| `tutor`      | Sus clases, asistencias, planificaciones             |
| `estudiante` | Vista de sus propias notas y asistencia              |
| `padre`      | Vista del estudiante asociado                        |

---

## Base de datos

```
profiles          → usuarios (extiende auth.users de Supabase)
tutores           → tutores con disponibilidad y honorarios
estudiantes       → datos académicos y apoderado
materias          → catálogo de materias (pre-poblado)
clases            → clases con horario JSON flexible
inscripciones     → relación N:M estudiante ↔ clase
sesiones          → instancias individuales de clases
asistencias       → registro diario (presente/ausente/tardanza/justificado)
planificaciones   → planificación curricular con flujo de aprobación
matriculas        → planes de pago activos
pagos             → historial de cobros y vencimientos
comunicados       → mensajes a grupos de usuarios
evaluaciones      → pruebas, tareas, proyectos
notas             → calificaciones por estudiante y evaluación
```

---

## Comandos

```bash
npm run dev      # Desarrollo en http://localhost:3000
npm run build    # Build de producción
npm run start    # Servidor producción local
npm run lint     # Lint
```

---

## Licencia

Privado — AR School Global © 2026  
arschoolglobal.com
