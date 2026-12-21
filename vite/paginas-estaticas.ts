import type { Plugin } from "vite";
import { IGREJA } from "../src/lib/dados-igreja";
import { DOMINIO, ROTAS, tituloDaAba, type Rota } from "../src/lib/rotas";

const MARCADOR = "<!-- metadados -->";
const IMAGEM = { arquivo: "compartilhar.jpg", largura: 1200, altura: 630 };

const escapar = (texto: string) =>
  texto.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function metadados(rota: Rota, base: string): string {
  const url = `${DOMINIO}${base}${rota.caminho.slice(1)}`;
  const og: Record<string, string> = {
    "og:type": "website",
    "og:locale": "pt_BR",
    "og:site_name": IGREJA.nome,
    "og:title": rota.titulo,
    "og:description": rota.descricao,
    "og:url": url,
    "og:image": `${DOMINIO}${base}${IMAGEM.arquivo}`,
    "og:image:width": String(IMAGEM.largura),
    "og:image:height": String(IMAGEM.altura),
  };
  return [
    `<title>${escapar(tituloDaAba(rota.caminho))}</title>`,
    `<meta name="description" content="${escapar(rota.descricao)}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...Object.entries(og).map(([nome, valor]) => `<meta property="${nome}" content="${escapar(valor)}" />`),
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join("\n    ");
}

const METADADOS_404 = `<title>${escapar(tituloDaAba("/404"))}</title>\n    <meta name="robots" content="noindex" />`;

/**
 * Gera um HTML por rota, porque o GitHub Pages responde 404 para caminhos sem
 * arquivo e o WhatsApp lê os metadados sem executar JavaScript. `/sobre` sai de
 * `sobre.html`. Gera também `404.html` e `sitemap.xml`.
 */
export function paginasEstaticas(): Plugin {
  let base = "/";
  let build = false;

  return {
    name: "inr-paginas-estaticas",
    enforce: "post",
    configResolved(config) {
      base = config.base;
      build = config.command === "build";
    },
    transformIndexHtml(html) {
      // No build, cada página recebe os próprios metadados em `generateBundle`
      return build ? html : html.replace(MARCADOR, metadados(ROTAS[0], base));
    },
    generateBundle(_, pacote) {
      const index = pacote["index.html"];
      if (index?.type !== "asset") this.error("index.html não foi gerado");
      const modelo = String(index.source);
      if (!modelo.includes(MARCADOR)) this.error(`index.html precisa conter ${MARCADOR}`);

      for (const rota of ROTAS) {
        const html = modelo.replace(MARCADOR, () => metadados(rota, base));
        if (rota.caminho === "/") index.source = html;
        else this.emitFile({ type: "asset", fileName: `${rota.caminho.slice(1)}.html`, source: html });
      }
      this.emitFile({ type: "asset", fileName: "404.html", source: modelo.replace(MARCADOR, () => METADADOS_404) });

      const urls = ROTAS.map((rota) => `  <url><loc>${DOMINIO}${base}${rota.caminho.slice(1)}</loc></url>`);
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
      });
    },
  };
}
