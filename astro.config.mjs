// Configuração do Astro. O site é gerado em páginas prontas (output estático), sem servidor.
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://ogma.galad.dev.br",
  output: "static",
  // Endereços sem barra no fim: /como-pesquisamos, não /como-pesquisamos/
  trailingSlash: "never",
  build: { format: "file" },
  // Lista do que a página pode carregar e executar (CSP). O Astro calcula sozinho o hash dos scripts dele.
  // 'wasm-unsafe-eval': a busca (Pagefind) roda em WebAssembly. font-src data:: o Vite embute fontes pequenas.
  // Testada pelo Ares em 08/12/2026 com a cena 3D, a busca, o painel de citação e as fotos.
  // i.ytimg.com (capa do vídeo) e frame-src (o vídeo) entraram com as aulas vivas (#44).
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data: https://upload.wikimedia.org https://thumb.wikimedia.org https://images.metmuseum.org https://i.ytimg.com",
        // Vídeo das aulas: só o YouTube sem cookie, e só depois do toque (fachada em FachadaVideo.astro).
        "frame-src https://www.youtube-nocookie.com",
        "font-src 'self' data:",
        "connect-src 'self'",
        "worker-src 'self' blob:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "upgrade-insecure-requests",
      ],
      scriptDirective: { resources: ["'self'", "'wasm-unsafe-eval'"] },
      styleDirective: { resources: ["'self'"] },
    },
  },
});
