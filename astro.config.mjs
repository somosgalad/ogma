// Configuração do Astro. O site é gerado em páginas prontas (output estático), sem servidor.
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://ogma.galad.dev.br",
  output: "static",
  // Endereços sem barra no fim: /como-pesquisamos, não /como-pesquisamos/
  trailingSlash: "never",
  build: { format: "file" },
});
