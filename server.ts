import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { analyzeIngredientText, validateBarcode } from './src/utils/halalEngine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Live Open Food Facts barcode lookup proxy
  app.get('/api/barcode/:code', async (req, res) => {
    const check = validateBarcode(req.params.code || '');
    if (!check.valid) {
      res.status(400).json({ error: check.error });
      return;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const upstream = await fetch(
        `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(check.normalized)}.json`,
        {
          signal: controller.signal,
          headers: { 'User-Agent': 'HalalScannerWeb/1.0' },
        }
      );
      clearTimeout(timeout);

      if (!upstream.ok) {
        res.status(404).json({ error: 'Product not found in external catalog.' });
        return;
      }

      const data = (await upstream.json()) as {
        status?: number;
        product?: {
          product_name?: string;
          brands?: string;
          categories?: string;
          countries?: string;
          manufacturing_places?: string;
          ingredients_text?: string;
          ingredients_text_en?: string;
        };
      };

      if (data.status !== 1 || !data.product) {
        res.status(404).json({ error: 'Product barcode not found.' });
        return;
      }

      const p = data.product;
      const rawIngredients = p.ingredients_text_en || p.ingredients_text || '';
      const analysis = rawIngredients
        ? analyzeIngredientText(rawIngredients)
        : {
            overallStatus: 'Unknown' as const,
            summary: 'Ingredient list unavailable for this barcode.',
            ingredients: [],
            reasons: ['No ingredient list was provided in the database record.'],
          };

      const soldIn = (p.countries || 'International')
        .split(',')
        .map((c) => c.replace(/^en:/i, '').trim())
        .filter(Boolean)
        .slice(0, 8);

      res.json({
        product: {
          id: `off-${check.normalized}`,
          barcode: check.normalized,
          name: (p.product_name || 'Unknown Product').slice(0, 140),
          brand: (p.brands || 'Unknown Brand').slice(0, 100),
          status: analysis.overallStatus,
          scansCount: 1,
          category: (p.categories?.split(',')[0] || 'Food Product').replace(/^en:/i, '').trim(),
          manufacturedIn: p.manufacturing_places || 'N/A',
          soldIn: soldIn.length > 0 ? soldIn : ['International'],
          lastReviewDate: new Date().toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }).replace(/ /g, '-'),
          visualTheme: {
            bg: '#F3EFE7',
            accent: '#543E2C',
            label: (p.brands || 'PRODUCT').slice(0, 14).toUpperCase(),
            sublabel: (p.product_name || 'Scanned Item').slice(0, 22),
          },
          ratingReasons: analysis.reasons,
          ingredients: analysis.ingredients,
        },
      });
    } catch {
      res.status(502).json({ error: 'Could not reach external barcode catalog.' });
    }
  });

  // AI Ingredient Label Scanner powered by Gemini API (server-side)
  app.post('/api/scan-ingredients', async (req, res) => {
    const { imageBase64, mimeType, text } = (req.body ?? {}) as {
      imageBase64?: string;
      mimeType?: string;
      text?: string;
    };

    if (!imageBase64 && (!text || !text.trim())) {
      res.status(400).json({ error: 'Provide either an ingredient label image or ingredient text.' });
      return;
    }

    // If text-only and no Gemini API key configured, use deterministic engine cleanly
    if (!imageBase64 && text && !ai) {
      res.json({ analysis: analyzeIngredientText(text), source: 'local' });
      return;
    }

    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured for image OCR scanning. You can paste the ingredient text below for instant verification.',
      });
      return;
    }

    try {
      const promptText =
        'Analyze this food ingredient label for Islamic dietary (Halal) compliance. ' +
        'Extract every ingredient and E-code, classify each as Halal, Mushbooh (doubtful — e.g. unspecified animal/plant emulsifier E471, whey, rennet, enzymes, natural flavors, glycerin), or Haram (e.g. pork, lard, non-halal gelatin E441, carmine E120, alcohol/ethanol, caseinate with non-halal rennet). ' +
        'Compute overallStatus: Haram if any ingredient is Haram; Mushbooh if none are Haram but any are Mushbooh; Halal if all are Halal; Unknown if unreadable.';

      const inputBlocks = imageBase64
        ? [
            {
              type: 'image' as const,
              mime_type: mimeType || 'image/jpeg',
              data: imageBase64.replace(/^data:[^;]+;base64,/, ''),
            },
            {
              type: 'text' as const,
              text: text ? `${promptText}\nAdditional label text: ${text}` : promptText,
            },
          ]
        : `${promptText}\n\nIngredients label:\n${text}`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: inputBlocks,
        system_instruction:
          'You are a careful Halal food ingredients & E-code compliance analyst. Be accurate, concise, and conservative on ambiguous animal-derived additives.',
        store: false,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              productName: { type: 'string' },
              overallStatus: { type: 'string', enum: ['Halal', 'Mushbooh', 'Haram', 'Unknown'] },
              summary: { type: 'string' },
              reasons: { type: 'array', items: { type: 'string' } },
              ingredients: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    status: { type: 'string', enum: ['Halal', 'Mushbooh', 'Haram', 'Unknown'] },
                  },
                  required: ['name', 'status'],
                },
              },
            },
            required: ['overallStatus', 'summary', 'reasons', 'ingredients'],
          },
        },
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: 'Model returned an empty response.' });
        return;
      }

      const parsed = JSON.parse(rawJson);
      res.json({ analysis: parsed, source: 'gemini' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to analyze ingredients.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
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
    console.log(`Halal Scanner server running on http://localhost:${PORT}`);
  });
}

void startServer();
