import { Idea, NewIdea } from '../types/idea';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const headers = {
  'Content-Type': 'application/json',
};

export const ideasApi = {
  async getAll(): Promise<Idea[]> {
    const response = await fetch(`${API_BASE_URL}/ideas`, { headers });
    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Failed to fetch ideas');
    }
    return result.data;
  },

  async create(idea: NewIdea): Promise<Idea> {
    const response = await fetch(`${API_BASE_URL}/ideas`, {
      method: 'POST',
      headers,
      body: JSON.stringify(idea),
    });
    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Failed to create idea');
    }
    return result.data;
  },

  async update(id: string, updates: Partial<NewIdea>): Promise<Idea> {
    const response = await fetch(`${API_BASE_URL}/ideas/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updates),
    });
    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Failed to update idea');
    }
    return result.data;
  },

  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/ideas/${id}`, {
      method: 'DELETE',
      headers,
    });
    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Failed to delete idea');
    }
  },
};
