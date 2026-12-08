# Lista de publicação

Antes de cada versão do Ogma (0.2, 0.3, 1.0...), confira tudo isto, de cima para baixo. A ordem é fixa:
testes, Ares, Linceu, itens legais e só então o "aprovado" dela. Quem confere a lista não substitui nenhum
portão: só vê se cada um foi cumprido.

## 1. Código

- [ ] `npm test` passa.
- [ ] `npm run build` passa (as travas rodam primeiro: nenhuma afirmação sem fonte).
- [ ] `npm run check` (Biome) sem erro.
- [ ] A verificação automática do PR está verde e o check **verificar** é exigido no `main`.

## 2. Segurança e acessibilidade

- [ ] **Ares** rodou depois da última mudança de código. CRÍTICO ou ALTO bloqueia. O relatório está em
  `~/Relatórios Ares/`. O que sobrou (MÉDIO, BAIXO) tem dono e data.
- [ ] **Linceu** (acessibilidade: contraste, teclado, foco visível, texto alternativo, movimento reduzido)
  entregou o relatório e o que ele achou está corrigido.

## 3. Legal (só o que se aplica: o Ogma não tem conta, formulário nem venda)

- [ ] A **política de privacidade** (`src/pages/privacidade.astro`) diz o que o site faz hoje: nenhum dado
  coletado, hospedagem na Cloudflare, fotos carregadas de Wikimedia e Met, data da última atualização.
- [ ] Nenhum **rastreio** novo entrou (analytics, pixel, fonte ou script de terceiro). Se entrou, a política
  muda antes. Conferir também o que a Cloudflare injeta nas páginas.
- [ ] **Canal de contato** na política funciona.
- [ ] **Identificação** de quem faz o site no rodapé. Só vira obrigação (nome, CNPJ, contato) se o site passar
  a ofertar algo.
- [ ] Link da política no rodapé de todas as páginas.
- [ ] Conteúdo novo: licença conferida em cada ficha de obra e de imagem; tradução nossa marcada "feita com IA"
  enquanto não houver revisão humana.
- [ ] Mudou a política? Avisar a dona para mandar revisar. Jurídico e contador são com ela.

## 4. Prévia e conteúdo

- [ ] Prévia do PR aberta e olhada: abertura, uma aula, biblioteca, uma obra lado a lado, busca, privacidade, 404.
- [ ] O que a versão promete (tamanho em `docs/objetivo.md`) está no site, ou a diferença foi aceita por ela.

## 5. Versão

- [ ] `CHANGELOG.md`: o que entra sai de "Não lançado" e ganha número e data.
- [ ] Número em `package.json` e a situação no `README.md` atualizados.
- [ ] A dona diz **"aprovado"**.
- [ ] Merge no `main` (o Cloudflare publica) e tag + release `vX.Y.Z`, com o texto do CHANGELOG.

## 6. Depois de ir ao ar

- [ ] Abrir https://ogma.galad.dev.br: as páginas abrem, o 404 aparece num endereço que não existe.
- [ ] `http://` redireciona para `https://`.
- [ ] Cabeçalhos de segurança presentes (`public/_headers`) e a CSP sem violação no console.
- [ ] Nenhum script de terceiro nas páginas (fonte da página, procurar por `<script src="https`).
- [ ] Fechar a issue da versão e o marco no GitHub.

## Se algo der errado no ar

Voltar o `main` ao commit anterior (revert do PR, que gera nova publicação) e abrir issue com o que quebrou.
Não há banco nem servidor: voltar uma versão é só publicar a anterior.
