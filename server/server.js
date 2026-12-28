import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  createWikiErrorHtml,
  fetchWikipediaHtml,
  formatWikipediaHtml,
} from '../api/_lib/wiki-proxy.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3001;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const SERVER_ORIGIN = process.env.SERVER_ORIGIN || `http://localhost:${PORT}`;

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());
app.use('/helpers', express.static(path.join(__dirname, '../public/helpers')));

app.get('/', (req, res) => {
  res.json({
    status: 'Wikipedia Proxy Server Running',
    endpoints: {
      mainpage: 'GET /mainpage',
      title: 'GET /title?title=YOUR_TITLE',
      example: `${SERVER_ORIGIN}/title?title=JavaScript`,
    },
  });
});

app.get('/mainpage', async (req, res) => {
  try {
    const html = await fetchWikipediaHtml('Main_Page');
    const theme = req.query.theme === 'dark' ? 'dark' : 'light';
    const styledHtml = formatWikipediaHtml(html, {
      serverOrigin: SERVER_ORIGIN,
      clientOrigin: CLIENT_ORIGIN,
      includeHeadingScript: false,
      theme,
    });
    res.setHeader('Content-type', 'text/html; charset=utf-8');
    res.send(styledHtml);
  } catch (error) {
    console.error('Error fetching main page:', error);
    res
      .status(500)
      .setHeader('Content-type', 'text/html; charset=utf-8')
      .send(createWikiErrorHtml({ clientOrigin: CLIENT_ORIGIN }));
  }
});

app.get('/title', async (req, res) => {
  const { title } = req.query;

  if (!title || typeof title !== 'string') {
    return res
      .status(400)
      .setHeader('Content-type', 'text/html; charset=utf-8')
      .send(createWikiErrorHtml({ clientOrigin: CLIENT_ORIGIN }));
  }

  try {
    const html = await fetchWikipediaHtml(title);
    const theme = req.query.theme === 'dark' ? 'dark' : 'light';
    const styledHtml = formatWikipediaHtml(html, {
      serverOrigin: SERVER_ORIGIN,
      clientOrigin: CLIENT_ORIGIN,
      includeHeadingScript: true,
      theme,
    });
    res.setHeader('Content-type', 'text/html; charset=utf-8');
    res.send(styledHtml);
  } catch (error) {
    console.error('Error fetching Wikipedia page:', error);
    res
      .status(500)
      .setHeader('Content-type', 'text/html; charset=utf-8')
      .send(createWikiErrorHtml({ clientOrigin: CLIENT_ORIGIN }));
  }
});

app.listen(PORT, () => console.log(`server is running on ${SERVER_ORIGIN}`));
