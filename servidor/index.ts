// Porteiro do Ogma: a única coisa que roda no servidor.
// Quem chega por http:// (sem o cadeado) é mandado para https://. O resto segue direto para as páginas prontas
// da pasta dist/. Fazemos aqui porque a chave "Always Use HTTPS" da Cloudflare fica num painel que o
// token do deploy não pode mudar; assim a regra mora no código e passa pela revisão como todo o resto.
interface Ambiente {
  ASSETS: { fetch(pedido: Request): Promise<Response> };
}

export default {
  async fetch(pedido: Request, env: Ambiente): Promise<Response> {
    const url = new URL(pedido.url);
    if (url.protocol === "http:") {
      url.protocol = "https:";
      url.port = ""; // porta que veio no cabeçalho Host não volta no endereço (achado BAIXO do Ares)
      return Response.redirect(url.toString(), 301); // 301: o navegador guarda e não pergunta de novo
    }
    return env.ASSETS.fetch(pedido);
  },
};
