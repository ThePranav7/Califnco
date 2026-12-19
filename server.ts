import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const app = express();
app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    textbeeConfigured: Boolean(process.env.TEXTBEE_API_KEY && process.env.TEXTBEE_DEVICE_ID),
  });
});

// Server-side Gemini AI social post generator (Instagram + WhatsApp Status)
app.post('/api/automation/generate-post', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'GEMINI_API_KEY is not configured in server environment secrets.',
      });
      return;
    }

    const { productName, category, price, specs, audience } = req.body ?? {};
    if (!productName || typeof productName !== 'string') {
      res.status(400).json({ error: 'productName is required.' });
      return;
    }

    const safeName = String(productName).slice(0, 140);
    const safeCategory = String(category || 'Water Purifier').slice(0, 60);
    const safePrice = Number(price) || 0;
    const safeSpecs = String(specs || '').slice(0, 400);
    const safeAudience = String(audience || 'Homeowners & families in India').slice(0, 120);

    const prompt = [
      `Create a high-converting daily Instagram feed post and WhatsApp Status headline for Califnco Pure, a water purification brand based in Chennai, India.`,
      `Product: ${safeName}`,
      `Category: ${safeCategory}`,
      `Price: INR ${safePrice.toLocaleString('en-IN')}`,
      `Key Specs: ${safeSpecs}`,
      `Target Audience: ${safeAudience}`,
      `Return crisp, trustworthy, non-gimmicky copy with practical hydration value, no emojis overload (max 2 subtle icons), 10-12 focused hashtags, and an editorial studio image prompt for Hugging Face / Imagen.`,
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'You are the brand copywriter for Califnco Pure, a precision water purification company in Saidapet, Chennai. Write clear, credible, conversion-ready social media posts.',
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            caption: {
              type: 'string',
              description: 'Instagram caption between 45 and 110 words ending with a clear CTA.',
            },
            hashtags: {
              type: 'string',
              description: 'Space-separated string of 10-12 relevant hashtags starting with #.',
            },
            whatsappHeadline: {
              type: 'string',
              description: 'Punchy 1-line headline under 90 characters for WhatsApp Status.',
            },
            visualPrompt: {
              type: 'string',
              description: 'Detailed studio photography prompt for generating the product image.',
            },
            bestPostTime: {
              type: 'string',
              description: 'Recommended daily IST posting window (e.g., 9:00 AM IST).',
            },
          },
          required: ['caption', 'hashtags', 'whatsappHeadline', 'visualPrompt', 'bestPostTime'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Gemini returned an empty response.' });
      return;
    }

    const parsed = JSON.parse(raw);
    res.json({
      ...parsed,
      model: 'gemini-helium',
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate AI social post.';
    console.error('[api/automation/generate-post]', message);
    res.status(502).json({ error: message });
  }
});

// Optional TextBee SMS relay (free open-source Android SMS gateway)
app.post('/api/notify/sms', async (req, res) => {
  try {
    const { phone, message } = req.body ?? {};
    if (!phone || !message) {
      res.status(400).json({ error: 'phone and message are required.' });
      return;
    }

    const apiKey = process.env.TEXTBEE_API_KEY;
    const deviceId = process.env.TEXTBEE_DEVICE_ID;
    if (!apiKey || !deviceId) {
      res.json({
        sent: false,
        mode: 'local_log',
        reason: 'TEXTBEE_API_KEY / TEXTBEE_DEVICE_ID not set; recorded in Firestore notification feed.',
      });
      return;
    }

    const response = await fetch(`https://api.textbee.dev/api/v1/gateway/devices/${encodeURIComponent(deviceId)}/send-sms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
      },
      body: JSON.stringify({
        recipients: [String(phone).slice(0, 20)],
        message: String(message).slice(0, 320),
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      res.status(502).json({ sent: false, mode: 'textbee', error: errText });
      return;
    }

    res.json({ sent: true, mode: 'textbee' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'SMS relay failed.';
    res.status(500).json({ sent: false, error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Califnco Pure server running on http://localhost:${PORT}`);
  });
}

startServer();
