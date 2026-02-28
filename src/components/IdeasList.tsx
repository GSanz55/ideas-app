import { useEffect, useState } from 'react';
import { Idea, EstadoIdea, NewIdea } from '../types/idea';
import { ideasApi } from '../services/api';
import { IdeaCard } from './IdeaCard';
import { IdeaForm } from './IdeaForm';
import { Lightbulb, Loader2 } from 'lucide-react';

export function IdeasList() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadIdeas = async () => {
    try {
      setError(null);
      const data = await ideasApi.getAll();
      setIdeas(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar las ideas');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadIdeas();
  }, []);

  const handleAddIdea = async (newIdea: NewIdea) => {
    const created = await ideasApi.create(newIdea);
    setIdeas([created, ...ideas]);
  };

  const handleStatusChange = async (id: string, estado: EstadoIdea) => {
    try {
      const updated = await ideasApi.update(id, { estado });
      setIdeas(ideas.map(idea => idea.id === id ? updated : idea));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar la idea');
    }
  };

  const ideasByStatus = {
    pendiente: ideas.filter(i => i.estado === 'pendiente'),
    'en progreso': ideas.filter(i => i.estado === 'en progreso'),
    hecha: ideas.filter(i => i.estado === 'hecha'),
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Lightbulb className="w-10 h-10 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">Mis Ideas</h1>
          </div>
          <p className="text-gray-600 text-lg">Organiza y da seguimiento a tus ideas</p>
        </header>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-1">
            <IdeaForm onSubmit={handleAddIdea} />
          </div>

          <div className="lg:col-span-2">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              </div>
            ) : ideas.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                <Lightbulb className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No tienes ideas aún. ¡Agrega tu primera idea!</p>
              </div>
            ) : (
              <div className="space-y-6">
                {(['pendiente', 'en progreso', 'hecha'] as EstadoIdea[]).map((estado) => {
                  const ideasInStatus = ideasByStatus[estado];
                  if (ideasInStatus.length === 0) return null;

                  return (
                    <div key={estado}>
                      <h2 className="text-lg font-semibold text-gray-700 mb-3 capitalize">
                        {estado} ({ideasInStatus.length})
                      </h2>
                      <div className="space-y-3">
                        {ideasInStatus.map((idea) => (
                          <IdeaCard
                            key={idea.id}
                            idea={idea}
                            onStatusChange={handleStatusChange}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
