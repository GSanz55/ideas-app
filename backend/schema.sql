-- Tabla de ideas (mismo esquema que tenías en Supabase)
CREATE TABLE IF NOT EXISTS ideas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  descripcion text NOT NULL DEFAULT '',
  estado text NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'en progreso', 'hecha')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
