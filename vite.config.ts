import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import { convitesLocais } from "./dev/convites-locais.mjs";

function backendDevApiPlugin(): Plugin {
  return {
    name: "backend-dev-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url || "", "http://localhost");

        // Only intercept our custom API routes
        if (url.pathname.startsWith("/api/pagamento/")) {
          // Load env variables from .env.local (already done for payment routes)
          const envFile = path.resolve(process.cwd(), ".env.local");
          if (fs.existsSync(envFile)) {
            const lines = fs.readFileSync(envFile, "utf-8").split("\n");
            for (const line of lines) {
              const trimmed = line.trim();
              if (trimmed && !trimmed.startsWith("#") && trimmed.includes("=")) {
                const [k, ...rest] = trimmed.split("=");
                const v = rest.join("=").trim().replace(/^['"]|['"]$/g, "");
                if (k.trim()) process.env[k.trim()] = v;
              }
            }
          }

          // Parse JSON body for POST requests
          let body: Record<string, unknown> = {};
          if (req.method === "POST") {
            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
            }
            const raw = Buffer.concat(chunks).toString("utf-8");
            try {
              body = JSON.parse(raw);
            } catch {
              body = {};
            }
          }

          const query = Object.fromEntries(url.searchParams.entries());
          const mockReq = { method: req.method, headers: req.headers, body, query, url: req.url };
          const mockRes = {
            statusCode: 200,
            setHeader(name: string, val: string) {
              res.setHeader(name, val);
            },
            status(code: number) {
              this.statusCode = code;
              res.statusCode = code;
              return this;
            },
            json(data: unknown) {
              res.setHeader("Content-Type", "application/json; charset=utf-8");
              res.end(JSON.stringify(data));
            },
          };

          try {
            if (url.pathname === "/api/pagamento/pix") {
              const { default: handler } = await import("./backend/api/pagamento/pix.js");
              await handler(mockReq, mockRes);
            } else if (url.pathname === "/api/pagamento/status") {
              const { default: handler } = await import("./backend/api/pagamento/status.js");
              await handler(mockReq, mockRes);
            } else if (url.pathname === "/api/pagamento/boleto") {
              const { default: handler } = await import("./backend/api/pagamento/boleto.js");
              await handler(mockReq, mockRes);
            } else if (url.pathname === "/api/pagamento/cartao") {
              const { default: handler } = await import("./backend/api/pagamento/cartao.js");
              await handler(mockReq, mockRes);
            } else {
              next();
            }
          } catch (err: unknown) {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json; charset=utf-8");
            const msg = err instanceof Error ? err.message : "Erro interno dev";
            res.end(JSON.stringify({ ok: false, message: msg }));
          }
          return;
        }

        // Not our API – continue to next middleware / Vite dev server
        next();
      });
    },
  };
}

// Não copiar originais, arquivos compactados e referências para o pacote FTP.
function publicacaoDoCasamento(): Plugin {
  const raiz = new Set(['.htaccess', 'site.webmanifest', 'robots.txt', 'monograma-vf.png', 'rosas-botanicas.png', 'copo-de-leite-abertura.webp', 'copo-de-leite-cartao.webp', 'orquidea-phalaenopsis.webp']);
  return {
    name: 'publicacao-do-casamento', apply: 'build',
    generateBundle() {
      const publicDir = path.resolve(__dirname, 'public');
      for (const pasta of ['', 'api', 'rebranding', 'rebranding/mobile', 'rebranding/presentes']) {
        for (const item of fs.readdirSync(path.join(publicDir, pasta), {withFileTypes:true})) {
          if (!item.isFile()) continue;
          const fileName = path.posix.join(pasta, item.name);
          if (!raiz.has(fileName) && !/^api\/[a-z-]+\.php$/.test(fileName) &&
              !/^rebranding\/(?:(?:mobile\/|presentes\/)?[a-z0-9-]+\.webp|(?:garamond-regular|garamond-italic|bickham-regular|sloop-three)\.ttf|(?:vf-64|vf-180|vf-192|vf-512|compartilhamento)\.png)$/.test(fileName)) continue;
          this.emitFile({type:'asset',fileName,source:fs.readFileSync(path.join(publicDir,fileName))});
        }
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  const local = command === 'serve' && mode === 'convites-local';
  return {
  base: '/',
  server: {
    host: local ? '127.0.0.1' : '::',
    strictPort: local,
    port: 8080,
  },
  ...(local ? { define: { 'import.meta.env.VITE_ASSISTENTE_VISIVEL': JSON.stringify('true') } } : {}),
  plugins: [react(), publicacaoDoCasamento(), local ? { name: 'convites-ficticios', configureServer(server) { server.middlewares.use(convitesLocais({ listaGrande: true })); } } : backendDevApiPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    copyPublicDir: false,
  },
  };
});