const express = require('express');
const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');
const { generateTranscript, transcribeAudio } = require('../services/aiService');

const router = express.Router();
const dataFilePath = path.join(__dirname, '..', 'data', 'transcripts.json');

const ensureStore = () => {
  if (!fs.existsSync(dataFilePath)) {
    fs.mkdirSync(path.dirname(dataFilePath), { recursive: true });
    fs.writeFileSync(dataFilePath, '[]');
  }
};

const readTranscripts = () => {
  ensureStore();
  return JSON.parse(fs.readFileSync(dataFilePath, 'utf8'));
};

const writeTranscripts = (transcripts) => {
  ensureStore();
  fs.writeFileSync(dataFilePath, JSON.stringify(transcripts, null, 2));
};

const buildAiTranscript = async ({ prompt, language, template }) => {
  return generateTranscript({ prompt, language, template });
};

router.get('/', (req, res) => {
  const transcripts = readTranscripts();
  res.json(transcripts);
});

router.get('/:id', (req, res) => {
  const transcript = readTranscripts().find((item) => item.id === req.params.id);
  if (!transcript) {
    return res.status(404).json({ message: 'Transcript not found' });
  }
  res.json(transcript);
});

router.post('/', (req, res) => {
  const { title, content, speaker = 'Unknown', status = 'draft', aiSummary = null } = req.body;

  if (!title || !content) {
    return res.status(400).json({ message: 'title and content are required' });
  }

  const transcript = {
    id: randomUUID(),
    title,
    content,
    speaker,
    status,
    aiSummary,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const transcripts = readTranscripts();
  transcripts.unshift(transcript);
  writeTranscripts(transcripts);

  res.status(201).json(transcript);
});

router.post('/generate', async (req, res) => {
  const { prompt, language = 'en', title = 'AI Generated Transcript', template = 'default' } = req.body;

  if (!prompt) {
    return res.status(400).json({ message: 'prompt is required' });
  }

  const aiOutput = await buildAiTranscript({ prompt, language, template });

  const transcript = {
    id: randomUUID(),
    title,
    content: aiOutput.content,
    speaker: 'AI',
    status: 'generated',
    aiSummary: aiOutput.summary,
    model: aiOutput.model,
    source: aiOutput.source,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const transcripts = readTranscripts();
  transcripts.unshift(transcript);
  writeTranscripts(transcripts);

  res.status(201).json(transcript);
});

router.post('/transcribe', async (req, res) => {
  try {
    const { language = 'en' } = req.body;
    const file = req.files?.audio || req.files?.file;

    if (!file) {
      return res.status(400).json({ message: 'audio file is required' });
    }

    const aiOutput = await transcribeAudio({ file, language });

    const transcript = {
      id: randomUUID(),
      title: file.name || 'Audio Transcription',
      content: aiOutput.content,
      speaker: 'AI',
      status: 'transcribed',
      aiSummary: aiOutput.summary,
      model: aiOutput.model,
      source: aiOutput.source,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const transcripts = readTranscripts();
    transcripts.unshift(transcript);
    writeTranscripts(transcripts);

    res.status(201).json(transcript);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', (req, res) => {
  const transcripts = readTranscripts();
  const index = transcripts.findIndex((item) => item.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: 'Transcript not found' });
  }

  const updatedTranscript = {
    ...transcripts[index],
    ...req.body,
    updatedAt: new Date().toISOString()
  };

  transcripts[index] = updatedTranscript;
  writeTranscripts(transcripts);

  res.json(updatedTranscript);
});

router.delete('/:id', (req, res) => {
  const transcripts = readTranscripts();
  const filtered = transcripts.filter((item) => item.id !== req.params.id);

  if (filtered.length === transcripts.length) {
    return res.status(404).json({ message: 'Transcript not found' });
  }

  writeTranscripts(filtered);
  res.json({ message: 'Transcript deleted successfully' });
});

module.exports = router;
