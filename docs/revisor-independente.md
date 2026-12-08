# Revisor independente

Por que existe: a dona do projeto também está estudando e não confere fonte a fonte
([decisão 0003](decisoes/0003-conferencia-sem-a-dona.md)). Então toda aula passa por alguém que **não a escreveu**
antes de entrar no `main`.

## O que as máquinas já garantem (travas)

- toda citação aponta para uma fonte registrada;
- a fonte citada tem fichamento, e o local citado (`VI.14`) existe no fichamento;
- nenhum parágrafo de aula fica sem citação.

O que a máquina **não** garante: que o trecho diz o que a frase afirma. Isso é o trabalho do revisor.

## Passo a passo

1. Gerar o material: `npm run revisar -- cerebro/culturas/celtas/aulas/<aula>.md > revisao.md`.
   Sai cada parágrafo seguido do trecho exato de cada fonte que ele cita.
2. Para cada frase, marcar **sim**, **não** ou **em parte**, com o porquê. Conferir também:
   - o **nível de certeza** (atestado, hipótese, tradição) bate com o tipo de fonte?
     Texto medieval escrito séculos depois quase nunca é "atestado" sobre os celtas antigos;
   - a frase **não diz mais** do que o trecho (generalização, data, número, nome);
   - autor antigo estrangeiro ou inimigo (César, por exemplo) está apresentado como tal quando pesa;
   - divulgação não é a única fonte de uma afirmação forte.
3. Colar o resultado num comentário do PR, com a contagem: `N frases · N sim · N em parte · N não`.
4. Só junta quando não houver **não**. **Em parte** pede ajuste na frase ou fonte melhor.

## Quem revisa

Um subagente novo, que não participou da escrita, recebe só o material do passo 1 e este roteiro. Nunca o mesmo
que escreveu a aula.
