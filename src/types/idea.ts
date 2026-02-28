export type EstadoIdea = 'pendiente' | 'en progreso' | 'hecha';

export interface Idea {
  id: string;
  titulo: string;
  descripcion: string;
  estado: EstadoIdea;
  created_at: string;
  updated_at: string;
}

export interface NewIdea {
  titulo: string;
  descripcion: string;
  estado?: EstadoIdea;
}
