/*
  # Create Ideas Table

  1. New Tables
    - `ideas`
      - `id` (uuid, primary key) - Unique identifier for each idea
      - `titulo` (text) - Title of the idea
      - `descripcion` (text) - Description of the idea
      - `estado` (text) - Status: 'pendiente', 'en progreso', or 'hecha'
      - `created_at` (timestamptz) - Timestamp when the idea was created
      - `updated_at` (timestamptz) - Timestamp when the idea was last updated

  2. Security
    - Enable RLS on `ideas` table
    - Add policy for anyone to read all ideas (public read access)
    - Add policy for anyone to insert new ideas (public write access)
    - Add policy for anyone to update ideas (public update access)

  Note: This is a simple demo app with public access. In production, you would
  restrict access based on user authentication.
*/

CREATE TABLE IF NOT EXISTS ideas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  descripcion text NOT NULL DEFAULT '',
  estado text NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'en progreso', 'hecha')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read ideas"
  ON ideas
  FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert ideas"
  ON ideas
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update ideas"
  ON ideas
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete ideas"
  ON ideas
  FOR DELETE
  USING (true);