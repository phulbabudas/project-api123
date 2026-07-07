const fs = require('fs');
const { createReadStream } = require('fs');
const dotenv = require('dotenv');
const OpenAI = require('openai');

dotenv.config();

const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

const TEMPLATE_PROMPTS = {
  meeting: 'You are an expert assistant creating professional meeting transcripts and summaries.',
  interview: 'You are an expert assistant creating clear interview transcripts and summaries.',
  podcast: 'You are an expert assistant creating polished podcast transcripts and summaries.',
  support: 'You are an expert assistant creating concise customer support transcripts and summaries.',
  default: 'You are an expert assistant creating clear, structured transcripts and brief summaries.'
};

const extractJson = (rawText) => {
  if (!rawText) return null;
  const match = rawText.match(/\{[\s\S]*\}/);
  if (!match) return null;

  try {
    return JSON.parse(match[0]);
  } catch (error) {
    return null;
  }
};

const buildPrompt = ({ prompt, language, template }) => {
  const selectedTemplate = TEMPLATE_PROMPTS[template] || TEMPLATE_PROMPTS.default;
  return `
${selectedTemplate}

Task:
1. Create a polished transcript in ${language}.
2. Create a short summary in ${language}.
3. Return valid JSON with keys: transcript and summary.

Source content:
${prompt}
`;
};

const generateTranscript = async ({ prompt, language = 'en', template = 'default' }) => {
  const modelName = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  if (!client || !process.env.OPENAI_API_KEY) {
    return {
      content: `Mock AI transcript for: ${prompt || 'your content'}`,
      summary: `Mock summary generated locally for ${language}. Add OPENAI_API_KEY to use the real model.`,
      model: modelName,
      source: 'mock'
    };
  }

  try {
    const response = await client.chat.completions.create({
      model: modelName,
      messages: [
        { role: 'system', content: TEMPLATE_PROMPTS[template] || TEMPLATE_PROMPTS.default },
        { role: 'user', content: buildPrompt({ prompt, language, template }) }
      ],
      temperature: 0.7,
      max_tokens: 900
    });

    const rawText = response.choices?.[0]?.message?.content || 'Transcript unavailable.';
    const parsed = extractJson(rawText);

    return {
      content: parsed?.transcript || rawText,
      summary: parsed?.summary || 'Summary unavailable.',
      model: modelName,
      source: 'openai'
    };
  } catch (error) {
    return {
      content: `Fallback transcript for: ${prompt}`,
      summary: `AI generation failed: ${error.message}`,
      model: modelName,
      source: 'fallback'
    };
  }
};

const transcribeAudio = async ({ file, language = 'en', mimeType = 'audio/webm', filename = 'audio.webm' }) => {
  const modelName = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  if (!client || !process.env.OPENAI_API_KEY) {
    return {
      content: 'Mock audio transcription. Add OPENAI_API_KEY to enable real transcription.',
      summary: 'Mock audio summary.',
      model: modelName,
      source: 'mock'
    };
  }

  try {
    const audioSource = typeof file === 'string' && fs.existsSync(file)
      ? createReadStream(file)
      : file;

    const transcription = await client.audio.transcriptions.create({
      file: audioSource,
      model: 'whisper-1',
      language,
      response_format: 'json'
    });

    return {
      content: transcription.text || 'Audio transcription unavailable.',
      summary: 'Generated from audio transcription.',
      model: 'whisper-1',
      source: 'openai'
    };
  } catch (error) {
    return {
      content: 'Audio transcription failed.',
      summary: `Audio transcription failed: ${error.message}`,
      model: modelName,
      source: 'fallback'
    };
  }
};

module.exports = {
  generateTranscript,
  transcribeAudio
};
