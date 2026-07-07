const express = require('express');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { generateTranscript, transcribeAudio } = require('../services/openai.service');

const router = express.Router();

const getAudioExtension = (mimeType = '', filename = '') => {
  if (filename && /\.([a-z0-9]+)$/i.test(filename)) {
    return filename.match(/\.([a-z0-9]+)$/i)[1];
  }

  if (mimeType.includes('mp4')) return 'mp4';
  if (mimeType.includes('wav')) return 'wav';
  if (mimeType.includes('ogg')) return 'ogg';
  if (mimeType.includes('webm')) return 'webm';
  return 'bin';
};

router.post('/generate', async (req, res, next) => {
  try {
    const { prompt, language = 'en', title = 'AI Generated Transcript', template = 'default' } = req.body || {};

    if (!prompt) {
      return res.status(400).json({ message: 'prompt is required' });
    }

    const aiOutput = await generateTranscript({ prompt, language, template });

    res.status(201).json({
      title,
      content: aiOutput.content,
      summary: aiOutput.summary,
      model: aiOutput.model,
      source: aiOutput.source
    });
  } catch (error) {
    next(error);
  }
});

router.post('/transcribe', express.raw({
  type: ['audio/webm', 'audio/*', 'video/webm', 'application/octet-stream'],
  limit: '20mb'
}), async (req, res, next) => {
  try {
    const body = req.body;
    let audioBuffer = null;
    let mimeType = req.headers['content-type'] || 'audio/webm';
    let fileName = 'system-audio.webm';

    if (Buffer.isBuffer(body) && body.length > 0) {
      audioBuffer = body;
    } else if (req.body && typeof req.body === 'object' && req.body.audioData) {
      audioBuffer = Buffer.from(req.body.audioData, 'base64');
      mimeType = req.body.mimeType || mimeType;
      fileName = req.body.fileName || fileName;
    } else {
      return res.status(400).json({ message: 'audio data is required' });
    }

    const extension = getAudioExtension(mimeType, fileName);
    const tempFilePath = path.join(os.tmpdir(), `system-audio-${Date.now()}.${extension}`);
    fs.writeFileSync(tempFilePath, audioBuffer);

    const aiOutput = await transcribeAudio({
      file: tempFilePath,
      language: req.body?.language || 'en',
      mimeType,
      filename: fileName
    });

    fs.unlinkSync(tempFilePath);

    res.status(201).json({
      title: req.body?.title || 'System Audio Transcript',
      content: aiOutput.content,
      summary: aiOutput.summary,
      model: aiOutput.model,
      source: aiOutput.source
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
