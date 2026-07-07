# OpenAI Setup

## 1. Create .env file
Create a file named .env in the project root and add:

```env
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini
```

## 2. Install dependencies
```bash
npm install
```

## 3. Run the app
```bash
npm start
```

## 4. Test the AI endpoint
Use this request in Postman:

Method: POST
URL: http://localhost:3000/api/transcripts/generate

Headers:
Content-Type: application/json

Body:
```json
{
  "prompt": "Create a short meeting summary",
  "language": "en",
  "title": "AI Summary"
}
```

If OPENAI_API_KEY is not set, the app will use mock responses instead of calling the real API.
