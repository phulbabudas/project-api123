# AI Transcript API

A simple Express.js API for managing transcripts with CRUD operations and optional AI-generated transcript creation.

## Features
- CRUD support for transcripts
- AI-generated transcript creation endpoint
- Request rate limiting
- Health check endpoint
- Automatic fallback to the next available port if the default one is busy

## Setup
```bash
npm install
npm start
```

## Endpoints

### Health
- GET /health

### Root
- GET /

### CRUD
- POST /api/transcripts
- GET /api/transcripts
- GET /api/transcripts/:id
- PUT /api/transcripts/:id
- DELETE /api/transcripts/:id

### AI generation
- POST /api/transcripts/generate

## Example create request
```bash
curl -X POST http://localhost:3000/api/transcripts \
  -H "Content-Type: application/json" \
  -d '{"title":"Demo","content":"Hello world","speaker":"User","status":"draft"}'
```

## Example get request
```bash
curl http://localhost:3000/api/transcripts
```

## Port behavior
If port 3000 is already in use, the server will try the next available port automatically.
