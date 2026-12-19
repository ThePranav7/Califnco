export const N8N_WORKFLOW_JSON = {
  name: 'Califnco Pure — Daily AI Instagram & WhatsApp Status',
  nodes: [
    {
      parameters: {
        rule: {
          interval: [
            {
              field: 'cronExpression',
              expression: '0 9 * * *',
            },
          ],
        },
      },
      id: 'schedule-trigger-1',
      name: 'Daily 9 AM IST Trigger',
      type: 'n8n-nodes-base.scheduleTrigger',
      typeVersion: 1.2,
      position: [180, 300],
    },
    {
      parameters: {
        operation: 'read',
        documentId: { __rl: true, value: 'YOUR_GOOGLE_SHEET_ID', mode: 'id' },
        sheetName: { __rl: true, value: 'Catalog', mode: 'name' },
      },
      id: 'google-sheets-2',
      name: 'Pick Next Product Row',
      type: 'n8n-nodes-base.googleSheets',
      typeVersion: 4.5,
      position: [400, 300],
    },
    {
      parameters: {
        method: 'POST',
        url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={{ $env.GEMINI_API_KEY }}',
        sendBody: true,
        specifyBody: 'json',
        jsonBody:
          '={ "contents": [{ "parts": [{ "text": "Write an Instagram caption + 10 hashtags + WhatsApp Status line for " + $json.name + " (INR " + $json.price + ") by Califnco Pure Chennai." }] }] }',
      },
      id: 'gemini-caption-3',
      name: 'Gemini AI Caption + Hashtags',
      type: 'n8n-nodes-base.httpRequest',
      typeVersion: 4.2,
      position: [640, 200],
    },
    {
      parameters: {
        method: 'POST',
        url: 'https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell',
        sendHeaders: true,
        headerParameters: {
          parameters: [{ name: 'Authorization', value: '=Bearer {{ $env.HF_TOKEN }}' }],
        },
        sendBody: true,
        specifyBody: 'json',
        jsonBody:
          '={ "inputs": "Studio product photography of " + $json.name + " on clean minimalist neutral stone countertop, soft morning lighting, 8k commercial quality" }',
      },
      id: 'hf-image-4',
      name: 'Hugging Face AI Product Image',
      type: 'n8n-nodes-base.httpRequest',
      typeVersion: 4.2,
      position: [640, 420],
    },
    {
      parameters: {
        method: 'POST',
        url: 'https://api.cloudinary.com/v1_1/{{ $env.CLOUDINARY_CLOUD }}/image/upload',
        sendBody: true,
        contentType: 'multipart-form-data',
        bodyParameters: {
          parameters: [
            { name: 'upload_preset', value: 'califnco_daily' },
            { name: 'file', parameterType: 'formBinaryData', inputDataFieldName: 'data' },
          ],
        },
      },
      id: 'cloudinary-5',
      name: 'Upload to Cloudinary',
      type: 'n8n-nodes-base.httpRequest',
      typeVersion: 4.2,
      position: [880, 300],
    },
    {
      parameters: {
        method: 'POST',
        url: 'https://graph.facebook.com/v21.0/{{ $env.IG_USER_ID }}/media',
        sendBody: true,
        specifyBody: 'json',
        jsonBody:
          '={ "image_url": $json.secure_url, "caption": $node["Gemini AI Caption + Hashtags"].json.candidates[0].content.parts[0].text, "access_token": $env.META_PAGE_TOKEN }',
      },
      id: 'meta-container-6',
      name: 'Meta Graph API Create Media',
      type: 'n8n-nodes-base.httpRequest',
      typeVersion: 4.2,
      position: [1120, 200],
    },
    {
      parameters: {
        method: 'POST',
        url: 'http://waha:3000/api/default/status/image',
        sendBody: true,
        specifyBody: 'json',
        jsonBody:
          '={ "file": { "mimetype": "image/jpeg", "url": $json.secure_url }, "caption": $node["Gemini AI Caption + Hashtags"].json.whatsappHeadline }',
      },
      id: 'waha-whatsapp-7',
      name: 'WAHA WhatsApp Status (Bonus)',
      type: 'n8n-nodes-base.httpRequest',
      typeVersion: 4.2,
      position: [1120, 420],
    },
  ],
  connections: {
    'Daily 9 AM IST Trigger': { main: [[{ node: 'Pick Next Product Row', type: 'main', index: 0 }]] },
    'Pick Next Product Row': {
      main: [
        [
          { node: 'Gemini AI Caption + Hashtags', type: 'main', index: 0 },
          { node: 'Hugging Face AI Product Image', type: 'main', index: 0 },
        ],
      ],
    },
    'Hugging Face AI Product Image': { main: [[{ node: 'Upload to Cloudinary', type: 'main', index: 0 }]] },
    'Upload to Cloudinary': {
      main: [
        [
          { node: 'Meta Graph API Create Media', type: 'main', index: 0 },
          { node: 'WAHA WhatsApp Status (Bonus)', type: 'main', index: 0 },
        ],
      ],
    },
  },
  settings: {
    timezone: 'Asia/Kolkata',
  },
};

export const DOCKER_COMPOSE_YAML = `services:
  n8n:
    image: n8nio/n8n:latest
    restart: unless-stopped
    ports:
      - "5678:5678"
    environment:
      - GENERIC_TIMEZONE=Asia/Kolkata
      - TZ=Asia/Kolkata
      - N8N_SECURE_COOKIE=false
    volumes:
      - n8n_data:/home/node/.n8n

  # Bonus (+10 pts): Free open-source WhatsApp HTTP API for Status posting
  waha:
    image: devlikeapro/waha:latest
    restart: unless-stopped
    ports:
      - "3001:3000"
    environment:
      - WHATSAPP_DEFAULT_ENGINE=NOWEB

volumes:
  n8n_data:
`;
