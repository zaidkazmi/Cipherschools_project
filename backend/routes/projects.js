const express = require('express');
const { z } = require('zod');
const Project = require('../models/Project');

const router = express.Router();

const FilesSchema = z.record(z.string(), z.string());
const SaveSchema = z.object({
  projectId: z.string().min(1),
  name: z.string().min(1),
  files: FilesSchema,
});

// POST /api/projects/save
router.post('/save', async (req, res) => {
  const parse = SaveSchema.safeParse(req.body);
  if (!parse.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parse.error.flatten() });
  }
  const { projectId, name, files } = parse.data;
  try {
    const updated = await Project.findOneAndUpdate(
      { projectId },
      { projectId, name, files },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.json({ ok: true, project: updated });
  } catch (err) {
    res.status(500).json({ error: 'DB error', message: err.message });
  }
});

// GET /api/projects/load/:projectId
router.get('/load/:projectId', async (req, res) => {
  const { projectId } = req.params;
  if (!projectId) return res.status(400).json({ error: 'projectId required' });
  try {
    const project = await Project.findOne({ projectId });
    if (!project) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true, project });
  } catch (err) {
    res.status(500).json({ error: 'DB error', message: err.message });
  }
});

module.exports = router;
