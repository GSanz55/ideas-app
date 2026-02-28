import { Router } from 'express';
import * as db from '../db.js';

const router = Router();

router.get('/ideas', async (req, res, next) => {
  try {
    const data = await db.getIdeas();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.post('/ideas', async (req, res, next) => {
  try {
    const { titulo, descripcion, estado = 'pendiente' } = req.body;

    if (!titulo) {
      return res.status(400).json({ success: false, error: 'titulo is required' });
    }

    const data = await db.createIdea({ titulo, descripcion, estado });
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.put('/ideas/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { titulo, descripcion, estado } = req.body;

    const data = await db.updateIdea(id, { titulo, descripcion, estado });

    if (!data) {
      return res.status(404).json({ success: false, error: 'Idea not found' });
    }
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.delete('/ideas/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await db.deleteIdea(id);

    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Idea not found' });
    }
    res.json({ success: true, message: 'Idea deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
