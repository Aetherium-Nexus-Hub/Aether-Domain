import dotenv from 'dotenv';
import express, { type Express } from 'express';
import * as path from 'path';

// Match Vite's env loading: .env.local overrides .env, and existing process env wins.
dotenv.config({ path: '.env.local' });
dotenv.config();

function isProductionServer(): boolean {
  if (process.env.NODE_ENV === 'production') {
    return true;
  }
  // `npm start` runs the bundled file and should serve dist/, even if NODE_ENV is unset.
  return path.basename(process.argv[1] ?? '') === 'server.cjs';
}

function isDirectRun(): boolean {
  const entry = process.argv[1] ? path.basename(process.argv[1]) : '';
  return entry === 'server.ts' || entry === 'server.cjs';
}

export function createApiApp(): Express {
  const app = express();

  // Middleware for JSON parsing
  app.use(express.json());

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', domain: 'Aether-Domain Anchored' });
  });

  // Squarespace Data Sync Endpoint
  app.post('/api/squarespace/sync', async (req, res) => {
    const apiKey = process.env.SQUARESPACE_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ 
        success: false, 
        message: 'System Error: SQUARESPACE_API_KEY not found in core environment. Data Sync Failed.' 
      });
    }

    try {
      // Attempting to ping the Squarespace Commerce Inventory API to verify connection
      const response = await fetch('https://api.squarespace.com/1.0/commerce/inventory', {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'User-Agent': 'Aetherium-Nexus-Node/1.0'
        }
      });

      if (!response.ok) {
        const errorData = await response.text();
        return res.status(response.status).json({
          success: false,
          message: `Squarespace API Warning: [${response.status} ${response.statusText}] ${errorData}`
        });
      }

      const data = await response.json();
      
      return res.json({
        success: true,
        message: 'Squarespace API Synchronized successfully. Data stream active.',
        itemCount: data.inventory?.length || 0,
        data: data
      });
      
    } catch (error) {
      console.error('Squarespace Integration Error:', error);
      return res.status(500).json({
        success: false,
        message: `Network Fault in Aether-Domain linkage: ${error instanceof Error ? error.message : 'Unknown routing error'}`
      });
    }
  });

  // Squarespace Products Endpoint
  app.get('/api/squarespace/products', async (req, res) => {
    const apiKey = process.env.SQUARESPACE_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ 
        success: false, 
        message: 'System Error: SQUARESPACE_API_KEY not found.' 
      });
    }

    try {
      // Pinging the Squarespace Commerce Products API
      const response = await fetch('https://api.squarespace.com/1.0/commerce/products', {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'User-Agent': 'Aetherium-Nexus-Node/1.0'
        }
      });

      if (!response.ok) {
        const errorData = await response.text();
        return res.status(response.status).json({
          success: false,
          message: `Squarespace API Warning: [${response.status} ${response.statusText}] ${errorData}`
        });
      }

      const data = await response.json();
      
      return res.json({
        success: true,
        products: data.products || []
      });
      
    } catch (error) {
      console.error('Squarespace Products Error:', error);
      return res.status(500).json({
        success: false,
        message: `Network Fault: ${error instanceof Error ? error.message : 'Unknown routing error'}`
      });
    }
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ success: false, message: 'Not found' });
  });

  return app;
}

export async function startServer() {
  const app = createApiApp();
  const PORT = Number(process.env.PORT) || 3000;

  // Vite Integration (for development and production static serving)
  if (!isProductionServer()) {
    const viteModule = await import('vite');
    const vite = await viteModule.createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production serving
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Aether-Domain] API Protocol listening on port ${PORT}`);
  });
}

if (isDirectRun()) {
  startServer();
}
