import { Router } from 'express';
import * as db from '../db.js';
import { summarizeNote } from '../llm.js';
import auth from '../middleware/auth.js';

const router = Router();

// List all notes
router.get('/', async (req, res) => {
  const notes = await db.findAll();
  res.json(notes);
});

// Get a single note
router.get('/:id', async (req, res) => {
  const note = await db.findById(req.params.id);
  res.json(note);
});

// Create a note
router.post('/', auth, async (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required' });
  }
  const note = db.create({ title, content });
  res.status(201).json(note);
});

// Delete a note
router.delete('/:id', async (req, res) => {
  const deleted = await db.remove(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Note not found' });
  }
  res.status(204).send();
});

// Summarize a note with LLM
router.post('/:id/summarize', async (req, res) => {
  const note = await db.findById(req.params.id);
  if (!note) {
    return res.status(404).json({ error: 'Note not found' });
  }
  try {
    const result = await summarizeNote(note);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Summarization failed', detail: err.message });
  }
});

export default router;
