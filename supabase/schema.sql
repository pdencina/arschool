-- ============================================================
-- AR School Global — Supabase Schema v1.1
-- Corregido: políticas INSERT usan WITH CHECK, ALL separadas
-- ============================================================

create extension if not exists "uuid-ossp";

-- ============================================================
-- PROFILES (extends auth.users)
-- ============================================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  email text not null,
  role text not null check (role in ('admin','tutor','estudiante','padre')),
  phone text,
  avatar_url text,
  active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select"
  on profiles for select
  using (auth.role() = 'authenticated');

create policy "profiles_insert"
  on profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update"
  on profiles for update
  using (auth.uid() = id);

-- ============================================================
-- TUTORES
-- ============================================================
create table public.tutores (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references public.profiles(id) on delete cascade,
  especialidad text not null,
  modalidad text not null check (modalidad in ('presencial','online','hibrida')),
  max_clases_semana integer default 12,
  disponibilidad jsonb default '{"lunes":true,"martes":true,"miercoles":true,"jueves":true,"viernes":true,"sabado":false,"domingo":false}',
  honorario_hora numeric(10,2),
  activo boolean default true,
  created_at timestamptz default now()
);

alter table public.tutores enable row level security;

create policy "tutores_select"
  on tutores for select
  using (auth.role() = 'authenticated');

create policy "tutores_insert"
  on tutores for insert
  with check (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "tutores_update"
  on tutores for update
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "tutores_delete"
  on tutores for delete
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- ============================================================
-- ESTUDIANTES
-- ============================================================
create table public.estudiantes (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references public.profiles(id) on delete cascade,
  tutor_id uuid references public.tutores(id),
  grupo text not null,
  fecha_nacimiento date,
  rut text,
  direccion text,
  nombre_apoderado text,
  email_apoderado text,
  telefono_apoderado text,
  activo boolean default true,
  created_at timestamptz default now()
);

alter table public.estudiantes enable row level security;

create policy "estudiantes_select"
  on estudiantes for select
  using (auth.role() = 'authenticated');

create policy "estudiantes_insert"
  on estudiantes for insert
  with check (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "estudiantes_update"
  on estudiantes for update
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "estudiantes_delete"
  on estudiantes for delete
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- ============================================================
-- MATERIAS
-- ============================================================
create table public.materias (
  id uuid default uuid_generate_v4() primary key,
  nombre text not null,
  descripcion text,
  color text default '#3B82F6',
  activa boolean default true,
  created_at timestamptz default now()
);

alter table public.materias enable row level security;

create policy "materias_select"
  on materias for select
  using (auth.role() = 'authenticated');

create policy "materias_insert"
  on materias for insert
  with check (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "materias_update"
  on materias for update
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "materias_delete"
  on materias for delete
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

insert into public.materias (nombre, color) values
  ('Matemáticas','#3B82F6'),
  ('Lenguaje','#8B5CF6'),
  ('Inglés','#10B981'),
  ('Ciencias Naturales','#F59E0B'),
  ('Historia','#EF4444'),
  ('Arte','#EC4899'),
  ('Música','#06B6D4'),
  ('Educación Física','#84CC16');

-- ============================================================
-- CLASES
-- ============================================================
create table public.clases (
  id uuid default uuid_generate_v4() primary key,
  nombre text not null,
  materia_id uuid references public.materias(id),
  tutor_id uuid references public.tutores(id),
  grupo text not null,
  modalidad text not null check (modalidad in ('presencial','online','hibrida')),
  sala_url text,
  cupo_maximo integer default 25,
  horario jsonb not null default '[]',
  activa boolean default true,
  created_at timestamptz default now()
);

alter table public.clases enable row level security;

create policy "clases_select"
  on clases for select
  using (auth.role() = 'authenticated');

create policy "clases_insert"
  on clases for insert
  with check (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "clases_update"
  on clases for update
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "clases_delete"
  on clases for delete
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- ============================================================
-- INSCRIPCIONES (estudiante ↔ clase)
-- ============================================================
create table public.inscripciones (
  id uuid default uuid_generate_v4() primary key,
  estudiante_id uuid references public.estudiantes(id) on delete cascade,
  clase_id uuid references public.clases(id) on delete cascade,
  fecha_inscripcion date default current_date,
  activa boolean default true,
  unique(estudiante_id, clase_id)
);

alter table public.inscripciones enable row level security;

create policy "inscripciones_select"
  on inscripciones for select
  using (auth.role() = 'authenticated');

create policy "inscripciones_insert"
  on inscripciones for insert
  with check (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "inscripciones_update"
  on inscripciones for update
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "inscripciones_delete"
  on inscripciones for delete
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- ============================================================
-- SESIONES DE CLASE
-- ============================================================
create table public.sesiones (
  id uuid default uuid_generate_v4() primary key,
  clase_id uuid references public.clases(id) on delete cascade,
  fecha date not null,
  hora_inicio time not null,
  hora_fin time not null,
  estado text default 'programada' check (estado in ('programada','en_curso','completada','cancelada')),
  observaciones text,
  created_at timestamptz default now()
);

alter table public.sesiones enable row level security;

create policy "sesiones_select"
  on sesiones for select
  using (auth.role() = 'authenticated');

create policy "sesiones_insert"
  on sesiones for insert
  with check (exists (select 1 from profiles where id = auth.uid() and role in ('admin','tutor')));

create policy "sesiones_update"
  on sesiones for update
  using (exists (select 1 from profiles where id = auth.uid() and role in ('admin','tutor')));

create policy "sesiones_delete"
  on sesiones for delete
  using (exists (select 1 from profiles where id = auth.uid() and role in ('admin','tutor')));

-- ============================================================
-- ASISTENCIAS
-- ============================================================
create table public.asistencias (
  id uuid default uuid_generate_v4() primary key,
  sesion_id uuid references public.sesiones(id) on delete cascade,
  estudiante_id uuid references public.estudiantes(id) on delete cascade,
  estado text not null check (estado in ('presente','ausente','tardanza','justificado')),
  hora_llegada time,
  observacion text,
  registrado_por uuid references public.profiles(id),
  created_at timestamptz default now(),
  unique(sesion_id, estudiante_id)
);

alter table public.asistencias enable row level security;

create policy "asistencias_select"
  on asistencias for select
  using (auth.role() = 'authenticated');

create policy "asistencias_insert"
  on asistencias for insert
  with check (exists (select 1 from profiles where id = auth.uid() and role in ('admin','tutor')));

create policy "asistencias_update"
  on asistencias for update
  using (exists (select 1 from profiles where id = auth.uid() and role in ('admin','tutor')));

create policy "asistencias_delete"
  on asistencias for delete
  using (exists (select 1 from profiles where id = auth.uid() and role in ('admin','tutor')));

-- ============================================================
-- PLANIFICACIONES
-- ============================================================
create table public.planificaciones (
  id uuid default uuid_generate_v4() primary key,
  clase_id uuid references public.clases(id) on delete cascade,
  tutor_id uuid references public.tutores(id),
  titulo text not null,
  descripcion text,
  unidad text,
  semana_inicio integer,
  semana_fin integer,
  recursos jsonb default '[]',
  estado text default 'borrador' check (estado in ('borrador','revision','aprobado','rechazado')),
  fecha_creacion date default current_date,
  aprobado_por uuid references public.profiles(id),
  created_at timestamptz default now()
);

alter table public.planificaciones enable row level security;

create policy "planificaciones_select"
  on planificaciones for select
  using (auth.role() = 'authenticated');

create policy "planificaciones_insert"
  on planificaciones for insert
  with check (exists (select 1 from profiles where id = auth.uid() and role in ('admin','tutor')));

create policy "planificaciones_update"
  on planificaciones for update
  using (exists (select 1 from profiles where id = auth.uid() and role in ('admin','tutor')));

create policy "planificaciones_delete"
  on planificaciones for delete
  using (exists (select 1 from profiles where id = auth.uid() and role in ('admin','tutor')));

-- ============================================================
-- MATRÍCULAS Y PAGOS
-- ============================================================
create table public.matriculas (
  id uuid default uuid_generate_v4() primary key,
  estudiante_id uuid references public.estudiantes(id) on delete cascade,
  plan text not null,
  monto_mensual numeric(10,2) not null,
  beca_porcentaje integer default 0,
  fecha_inicio date not null,
  fecha_fin date,
  activa boolean default true,
  created_at timestamptz default now()
);

alter table public.matriculas enable row level security;

create policy "matriculas_select"
  on matriculas for select
  using (auth.role() = 'authenticated');

create policy "matriculas_insert"
  on matriculas for insert
  with check (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "matriculas_update"
  on matriculas for update
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "matriculas_delete"
  on matriculas for delete
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create table public.pagos (
  id uuid default uuid_generate_v4() primary key,
  matricula_id uuid references public.matriculas(id) on delete cascade,
  monto numeric(10,2) not null,
  fecha_pago date,
  fecha_vencimiento date not null,
  metodo_pago text check (metodo_pago in ('transferencia','efectivo','tarjeta','cheque')),
  estado text default 'pendiente' check (estado in ('pendiente','pagado','vencido','anulado')),
  comprobante_url text,
  observacion text,
  created_at timestamptz default now()
);

alter table public.pagos enable row level security;

create policy "pagos_select"
  on pagos for select
  using (auth.role() = 'authenticated');

create policy "pagos_insert"
  on pagos for insert
  with check (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "pagos_update"
  on pagos for update
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "pagos_delete"
  on pagos for delete
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- ============================================================
-- COMUNICADOS
-- ============================================================
create table public.comunicados (
  id uuid default uuid_generate_v4() primary key,
  asunto text not null,
  mensaje text not null,
  destinatarios text not null check (destinatarios in ('todos','padres','tutores','estudiantes','grupo_especifico')),
  grupo_especifico text,
  enviado_por uuid references public.profiles(id),
  fecha_envio timestamptz default now(),
  total_destinatarios integer default 0,
  created_at timestamptz default now()
);

alter table public.comunicados enable row level security;

create policy "comunicados_select"
  on comunicados for select
  using (auth.role() = 'authenticated');

create policy "comunicados_insert"
  on comunicados for insert
  with check (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "comunicados_update"
  on comunicados for update
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

create policy "comunicados_delete"
  on comunicados for delete
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- ============================================================
-- EVALUACIONES Y NOTAS
-- ============================================================
create table public.evaluaciones (
  id uuid default uuid_generate_v4() primary key,
  clase_id uuid references public.clases(id) on delete cascade,
  titulo text not null,
  tipo text check (tipo in ('prueba','tarea','proyecto','examen','participacion')),
  fecha date,
  ponderacion numeric(5,2) default 100,
  created_at timestamptz default now()
);

create table public.notas (
  id uuid default uuid_generate_v4() primary key,
  evaluacion_id uuid references public.evaluaciones(id) on delete cascade,
  estudiante_id uuid references public.estudiantes(id) on delete cascade,
  nota numeric(4,2),
  observacion text,
  created_at timestamptz default now(),
  unique(evaluacion_id, estudiante_id)
);

alter table public.evaluaciones enable row level security;
alter table public.notas enable row level security;

create policy "evaluaciones_select"
  on evaluaciones for select
  using (auth.role() = 'authenticated');

create policy "evaluaciones_insert"
  on evaluaciones for insert
  with check (exists (select 1 from profiles where id = auth.uid() and role in ('admin','tutor')));

create policy "evaluaciones_update"
  on evaluaciones for update
  using (exists (select 1 from profiles where id = auth.uid() and role in ('admin','tutor')));

create policy "evaluaciones_delete"
  on evaluaciones for delete
  using (exists (select 1 from profiles where id = auth.uid() and role in ('admin','tutor')));

create policy "notas_select"
  on notas for select
  using (auth.role() = 'authenticated');

create policy "notas_insert"
  on notas for insert
  with check (exists (select 1 from profiles where id = auth.uid() and role in ('admin','tutor')));

create policy "notas_update"
  on notas for update
  using (exists (select 1 from profiles where id = auth.uid() and role in ('admin','tutor')));

create policy "notas_delete"
  on notas for delete
  using (exists (select 1 from profiles where id = auth.uid() and role in ('admin','tutor')));

-- ============================================================
-- TRIGGER: auto-crear perfil al registrar usuario
-- ============================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'estudiante')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- VISTAS ÚTILES
-- ============================================================
create or replace view public.v_asistencia_resumen as
select
  c.id as clase_id,
  c.nombre as clase_nombre,
  c.grupo,
  count(distinct a.estudiante_id) filter (where a.estado = 'presente') as presentes,
  count(distinct a.estudiante_id) filter (where a.estado = 'ausente') as ausentes,
  count(distinct a.estudiante_id) filter (where a.estado = 'tardanza') as tardanzas,
  count(distinct a.estudiante_id) filter (where a.estado = 'justificado') as justificados,
  round(
    count(distinct a.estudiante_id) filter (where a.estado = 'presente') * 100.0 /
    nullif(count(distinct a.estudiante_id), 0), 1
  ) as porcentaje_asistencia
from public.clases c
join public.sesiones s on s.clase_id = c.id
left join public.asistencias a on a.sesion_id = s.id
group by c.id, c.nombre, c.grupo;

create or replace view public.v_pagos_estado as
select
  e.id as estudiante_id,
  prof.full_name as estudiante_nombre,
  m.plan,
  m.monto_mensual,
  m.beca_porcentaje,
  pg.estado as pago_estado,
  pg.fecha_vencimiento,
  pg.fecha_pago
from public.estudiantes e
join public.profiles prof on prof.id = e.profile_id
join public.matriculas m on m.estudiante_id = e.id and m.activa = true
left join public.pagos pg on pg.matricula_id = m.id
order by pg.fecha_vencimiento desc;
