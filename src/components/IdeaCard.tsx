import { Idea, EstadoIdea } from '../types/idea';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

interface IdeaCardProps {
  idea: Idea;
  onStatusChange: (id: string, estado: EstadoIdea) => void;
}

const estadoConfig = {
  'pendiente': { label: 'Pendiente', color: 'bg-slate-100 text-slate-700', icon: Circle },
  'en progreso': { label: 'En Progreso', color: 'bg-blue-100 text-blue-700', icon: Clock },
  'hecha': { label: 'Hecha', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
};

export function IdeaCard({ idea, onStatusChange }: IdeaCardProps) {
  const config = estadoConfig[idea.estado];
  const Icon = config.icon;

  const estados: EstadoIdea[] = ['pendiente', 'en progreso', 'hecha'];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4 mb-3">
        <h3 className="text-lg font-semibold text-gray-900 flex-1">{idea.titulo}</h3>
        <div className="flex items-center gap-2">
          <select
            value={idea.estado}
            onChange={(e) => onStatusChange(idea.id, e.target.value as EstadoIdea)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium cursor-pointer border-0 ${config.color}`}
          >
            {estados.map((estado) => (
              <option key={estado} value={estado}>
                {estadoConfig[estado].label}
              </option>
            ))}
          </select>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      {idea.descripcion && (
        <p className="text-gray-600 leading-relaxed">{idea.descripcion}</p>
      )}
      <div className="mt-4 text-xs text-gray-400">
        Creada: {new Date(idea.created_at).toLocaleDateString('es-ES', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })}
      </div>
    </div>
  );
}
