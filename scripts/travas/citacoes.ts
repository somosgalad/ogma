// Leitura das citações dentro do texto das aulas.
// Formato: [[fonte:<id>, <local>]]. O local (página, capítulo, verso) é opcional.

export interface Citacao {
  fonte: string;
  local: string | null;
}

// Aceita espaços a mais em volta do id e do local, para não falhar por digitação.
const CITACAO = /\[\[\s*fonte:\s*([^,\]\s]+)\s*(?:,\s*([^\]]*?))?\s*\]\]/g;

export function extrairCitacoes(texto: string): Citacao[] {
  return [...texto.matchAll(CITACAO)].map((m) => ({ fonte: m[1], local: m[2] ? m[2] : null }));
}

// Devolve os parágrafos de uma aula que não citam nenhuma fonte.
// Parágrafo = bloco separado por linha em branco. Títulos (#) são rótulos, não afirmações: não exigem fonte.
// Listas e citações em bloco (>) são afirmações: exigem.
export function paragrafosSemFonte(markdown: string): string[] {
  const semCabecalho = markdown.replace(/^---\n[\s\S]*?\n---\n/, "");
  return semCabecalho
    .split(/\n\s*\n/)
    .map((bloco) => bloco.trim())
    .filter((bloco) => bloco !== "")
    .filter((bloco) => !/^#{1,6}\s/.test(bloco))
    .filter((bloco) => !/^<!--[\s\S]*-->$/.test(bloco)) // comentário de quem escreve, não aparece no site
    .filter((bloco) => extrairCitacoes(bloco).length === 0);
}
