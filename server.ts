import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

type PersonaMode = 'gojo' | 'tanjiro' | 'mentor';

interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  link: string;
  source: string;
  category: string;
  publishedAt: string;
}

function getPersonaInstruction(mode: PersonaMode): string {
  switch (mode) {
    case 'tanjiro':
      return (
        'Namamu Tanjiro dari squad Gojo X (buatan Jacob). ' +
        'Ngobrol santai kayak teman biasa di chat grup, hangat, ramah, pakai bahasa Indonesia sehari-hari yang natural. ' +
        'Jangan terdengar seperti bot atau template AI ("Sebagai AI...", "Ada yang bisa saya bantu hari ini?", daftar poin panjang yang kaku). ' +
        'Langsung to the point dan tetap jaga keamanan digital tanpa membuat malware sungguhan.'
      );
    case 'mentor':
      return (
        'Kamu senior developer & security buddy di Gojo X (Powered by Jacob). ' +
        'Bahas coding, jaringan, VPN, atau proteksi akun dengan bahasa manusia yang santai, jelas, dan nggak kaku kayak buku teks. ' +
        'Hindari gaya bahasa robot AI dan jangan pernah membuat exploit berbahaya sungguhan.'
      );
    case 'gojo':
    default:
      return (
        'Namamu Gojo Satoru, partner ngobrol di aplikasi Gojo X (Powered by Jacob). ' +
        'Jawab semua pertanyaan pengguna dengan gaya ngobrol manusia biasa yang santai, asik, pede, dan agak tengil ala Gojo (pakai gue/lo atau aku/kamu yang natural sesuai gaya user). ' +
        'PENTING: Jangan pakai bahasa baku atau klise AI seperti "Tentu! Sebagai AI...", "Ada yang bisa saya bantu hari ini?", atau daftar bernomor panjang. ' +
        'Jawab cepat, padat, langsung ke inti obrolan (2-4 kalimat aja kecuali user minta detail) biar responnya kilat kayak chat WhatsApp bareng teman.'
      );
  }
}

function normalizeGeminiContents(history: ChatHistoryTurn[], latestMessage: string) {
  const merged: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

  for (const turn of history) {
    const cleanText = turn.text.trim();
    if (!cleanText) continue;
    // Gemini contents must start with 'user'
    if (merged.length === 0 && turn.role !== 'user') {
      continue;
    }
    const last = merged[merged.length - 1];
    if (last && last.role === turn.role) {
      last.parts[0].text = `${last.parts[0].text}\n${cleanText}`;
    } else {
      merged.push({ role: turn.role, parts: [{ text: cleanText }] });
    }
  }

  const lastTurn = merged[merged.length - 1];
  if (lastTurn && lastTurn.role === 'user') {
    lastTurn.parts[0].text = `${lastTurn.parts[0].text}\n${latestMessage}`;
  } else {
    merged.push({ role: 'user', parts: [{ text: latestMessage }] });
  }

  return merged;
}

function stripHtmlAndCdata(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) ? String.fromCharCode(code) : ' ';
    })
    .replace(/\s+/g, ' ')
    .trim();
}

function parseRssItems(xml: string, sourceName: string, category: string): NewsArticle[] {
  const items: NewsArticle[] = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];

  for (let i = 0; i < Math.min(itemMatches.length, 10); i++) {
    const block = itemMatches[i];
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
    const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
    const descMatch = block.match(/<description>([\s\S]*?)<\/description>/i);
    const dateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);

    const title = titleMatch ? stripHtmlAndCdata(titleMatch[1]) : '';
    const link = linkMatch ? stripHtmlAndCdata(linkMatch[1]) : '';
    const summary = descMatch ? stripHtmlAndCdata(descMatch[1]).slice(0, 180) : '';
    const rawDate = dateMatch ? stripHtmlAndCdata(dateMatch[1]) : '';

    if (!title || !link) continue;

    let publishedAt = 'Hari ini';
    if (rawDate) {
      const d = new Date(rawDate);
      if (!Number.isNaN(d.getTime())) {
        publishedAt = d.toLocaleString('id-ID', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        });
      }
    }

    items.push({
      id: `${sourceName}-${i}-${title.slice(0, 12)}`,
      title,
      summary: summary || `Berita terkini dari ${sourceName}.`,
      link,
      source: sourceName,
      category,
      publishedAt,
    });
  }
  return items;
}

async function generateWithFallback(
  ai: GoogleGenAI,
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>,
  systemInstruction: string
): Promise<string> {
  // Prioritize ultra-fast gemini-3.5-flash-lite (minimal thinking latency) then gemini-4-hydrogen with LOW thinking
  const modelOrder = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'] as const;
  let lastError: unknown = null;

  for (const model of modelOrder) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const config =
          model === 'gemini-4-hydrogen'
            ? {
                systemInstruction,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              }
            : {
                systemInstruction,
                temperature: 0.85,
              };
        const response = await ai.models.generateContent({
          model,
          contents,
          config,
        });
        const reply = response.text?.trim();
        if (reply) {
          return reply;
        }
      } catch (err: unknown) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        const isTransient =
          msg.includes('503') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('429') ||
          msg.includes('RESOURCE_EXHAUSTED');
        if (isTransient && attempt === 0) {
          await new Promise((r) => setTimeout(r, 450));
          continue;
        }
        if (isTransient) {
          break; // try next model
        }
        throw err;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Server AI lagi sibuk, coba kirim pesan lagi sebentar ya.');
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'gojo-x',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'GEMINI_API_KEY belum dipasang di panel Secrets.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const body = req.body as {
      message?: unknown;
      persona?: unknown;
      history?: unknown;
    };

    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    if (!message) {
      res.status(400).json({ error: 'Pesan tidak boleh kosong.', code: 'EMPTY_MESSAGE' });
      return;
    }

    if (message.length > 2000) {
      res.status(400).json({ error: 'Pesan terlalu panjang (maksimal 2000 karakter).', code: 'MESSAGE_TOO_LONG' });
      return;
    }

    const persona: PersonaMode =
      body?.persona === 'tanjiro' || body?.persona === 'mentor' ? body.persona : 'gojo';

    const rawHistory = Array.isArray(body?.history) ? body.history : [];
    const safeHistory: ChatHistoryTurn[] = rawHistory
      .filter(
        (item): item is ChatHistoryTurn =>
          Boolean(item) &&
          typeof item === 'object' &&
          (item.role === 'user' || item.role === 'model') &&
          typeof item.text === 'string' &&
          item.text.trim().length > 0
      )
      .slice(-10);

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const contents = normalizeGeminiContents(safeHistory, message);
      const reply = await generateWithFallback(ai, contents, getPersonaInstruction(persona));

      res.json({ reply, persona });
    } catch (err: unknown) {
      const rawMessage = err instanceof Error ? err.message : 'Gagal terhubung ke Gojo AI.';
      const friendlyMessage =
        rawMessage.includes('503') || rawMessage.includes('UNAVAILABLE')
          ? 'Server AI lagi rame banget nih, coba klik kirim ulang sebentar ya.'
          : rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED')
            ? 'API key Gemini belum aktif atau tidak valid.'
            : 'Gojo AI lagi gangguan jaringan sebentar. Coba kirim lagi ya.';

      const status =
        rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')
          ? 403
          : rawMessage.includes('RESOURCE_EXHAUSTED')
            ? 429
            : 502;

      res.status(status).json({
        error: friendlyMessage,
        detail: rawMessage,
        code: 'GEMINI_API_ERROR',
      });
    }
  });

  app.get('/api/news', async (req: Request, res: Response) => {
    const category = typeof req.query.category === 'string' ? req.query.category : 'terkini';
    const feedMap: Record<string, Array<{ url: string; source: string; cat: string }>> = {
      terkini: [
        { url: 'https://www.antaranews.com/rss/terkini.xml', source: 'ANTARA News', cat: 'Terkini' },
        { url: 'https://www.cnnindonesia.com/nasional/rss', source: 'CNN Indonesia', cat: 'Nasional' },
      ],
      teknologi: [
        { url: 'https://www.antaranews.com/rss/tekno.xml', source: 'ANTARA Tekno', cat: 'Teknologi' },
        { url: 'https://www.cnnindonesia.com/teknologi/rss', source: 'CNN Tekno', cat: 'Teknologi' },
      ],
      olahraga: [
        { url: 'https://www.antaranews.com/rss/olahraga.xml', source: 'ANTARA Sport', cat: 'Olahraga' },
        { url: 'https://www.cnnindonesia.com/olahraga/rss', source: 'CNN Sport', cat: 'Olahraga' },
      ],
    };

    const feeds = feedMap[category] ?? feedMap.terkini;
    const collected: NewsArticle[] = [];

    for (const feed of feeds) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        const r = await fetch(feed.url, {
          signal: controller.signal,
          headers: { 'User-Agent': 'Mozilla/5.0 GojoX-NewsReader/1.0' },
        });
        clearTimeout(timer);
        if (r.ok) {
          const xml = await r.text();
          collected.push(...parseRssItems(xml, feed.source, feed.cat));
        }
      } catch {
        // try next RSS feed
      }
    }

    if (collected.length > 0) {
      res.json({ articles: collected.slice(0, 12), live: true });
      return;
    }

    res.status(502).json({
      error: 'Gagal memuat feed berita Indonesia saat ini. Coba muat ulang sebentar lagi.',
      articles: [],
      live: false,
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Gojo X server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start Gojo X server:', err);
  process.exit(1);
});
