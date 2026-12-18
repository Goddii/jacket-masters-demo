import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Serves the Vercel functions in /api during local `npm run dev`.
 * In production Vercel runs the same files as serverless functions.
 * Example: /api/seller/login -> ./api/seller/login.js
 */
function devApi() {
  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) return next();

        const pathname = req.url.split('?')[0];
        if (!/^\/api\/[a-z0-9\-_/]+$/i.test(pathname) || pathname.includes('..')) {
          return next();
        }

        // pathname starts with /api, so .${pathname}.js -> ./api/products.js
        const fileUrl = new URL(`.${pathname}.js`, import.meta.url);
        if (!existsSync(fileURLToPath(fileUrl))) return next();

        const env = loadEnv(server.config.mode, process.cwd(), '');
        for (const [key, value] of Object.entries(env)) {
          process.env[key] = value;
        }

        try {
          const url = new URL(req.url, 'http://localhost');
          req.query = Object.fromEntries(url.searchParams.entries());
          if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
            if (req.body === undefined) {
              const chunks = [];
              for await (const chunk of req) chunks.push(chunk);
              const raw = Buffer.concat(chunks).toString('utf8');
              try {
                req.body = raw ? JSON.parse(raw) : {};
              } catch {
                req.body = {};
              }
            }
          }
          const mod = await import(/* @vite-ignore */ fileUrl.href);
          await mod.default(req, res);
        } catch (err) {
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: err?.message || 'Server error' }));
          }
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devApi()],
});