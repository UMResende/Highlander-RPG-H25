# Emulador H25 no Roll20

Mod (API) script para jogar Highlander H25 sem Narrador no Roll20, com os módulos de Lisboa (*O Caderno de Ailbe*) e de Beirute (*A Noite Antes do Ônibus* e o ano de 1975). Precisa de **Roll20 Pro**. Funciona junto com a ficha H25 e com o Mod do Narrador (`!h25gm`), mas não depende de nenhum dos dois.

## O que colar, e em que ordem

Em *Settings → Mod (API) Scripts*, crie dois scripts, nesta ordem:

1. `2_mod_scripts/6_h25e_dados.js` (tabelas e envelopes, gerados do manuscrito)
2. `2_mod_scripts/7_h25e_emulador.js` (o emulador)

O console do Mod deve mostrar `H25E emulador 1.0 pronto. Digite !emu`.

**Macro para todos.** Crie a macro `Emulador` com o texto `!emu`, marque *Show as Token Action* e dê acesso a *All Players*. É o menu.

**Barra 3 do token.** No duelo, o script põe o Fôlego do personagem na barra 3 do token. Deixe a barra 3 livre nos tokens dos personagens.

## Quem é o Narrador do Roll20

O Roll20 sempre tem um GM, que é quem criou o jogo. Aqui ele joga como os outros: todos os comandos são abertos a todos.
- **Os envelopes não existem como handouts antes de abrir.** O script cria o handout (visível a todos) só quando o envelope abre. Até lá, o texto fica nos dados do script.
- **O sorteio fica em `state`**, que só se lê pelo código de um Mod. O GM não deve abrir o script `h25e_dados.js` nem usar comandos de depuração durante a aventura.

## A primeira sessão

1. `!emu mesa --roda Ana, Bruno, Caio --guardiao Ana`. Use os nomes exatamente como aparecem no chat: é assim que o script sabe quem é o próximo e o anterior na Roda.
2. `!emu aventura --iniciar lisboa` (ou `beirute`). O script sorteia as respostas, põe os Fios e o Elenco do módulo nas listas e abre o primeiro envelope.
3. Cada jogador rola o gancho de entrada no módulo e cria o Fio pessoal pelo botão.
4. O handout **H25E · Mesa** mostra a Roda, a Tensão, a Exposição, as listas, o relógio e o estado dos envelopes. Ele se atualiza sozinho.

## Comandos

Todos começam com `!emu`. Quase todos têm botão no menu ou no chat, e ninguém precisa digitar.

| Comando | O que faz |
|---|---|
| *(sem nada)* | Menu. |
| `mesa --roda A,B,C --guardiao A --pulso calmo\|agitado\|febre` | A Roda, o Guardião e o Pulso. |
| `oraculo --chance <chance> --pergunta <texto>` | Oráculo do Capítulo I. Chances: `quase_impossivel`, `improvavel`, `equilibrado`, `provavel`, `muito_provavel`, `quase_certo`. Rola os dados do Encontro pela Tensão e dispara o Evento. |
| `evento [--foco N]` | Evento: foco, sorteio nas listas e Palavras. |
| `gerar --o <tipo>` | `mortal`, `imortal`, `lugar`, `arena`, `flashback`, `palavras`, `complicacao`, `mundo`, `observadores`, `cacadores`. |
| `comp` | Complicação quando em dúvida: d10 contra a Tensão, com sugestão do d20 e quem anuncia. |
| `tensao --mudar +1\|-1\|=3` · `exposicao --mudar +1` | Tensão (com a mínima do Pulso) e Exposição (sobe a Tensão uma vez por cena). |
| `cena --abrir <objetivo>` · `cena --abrir --envelope ID` | Abre a cena: cena alterada ou interrompida pela Tensão, ou cena de envelope, sem essa rolagem. |
| `cena --fechar sim\|meio\|nao [--extra <motivo>]` | Fecha a cena: ajusta a Tensão, avança o relógio da aventura (2 com a Tensão em 5) e confere os gatilhos. |
| `fios` · `elenco` (`--add`, `--peso`, `--i N --peso +1`, `--andou`, `--del`, `--pessoal`) | As listas: no máximo 10 Fios ativos, adormecimento e Fio pessoal com peso mínimo 1. |
| `sessao --fim` | Esfria o que não andou, grava o handout da sessão e anda o relógio da guerra. |
| `aventura` · `aventura --iniciar lisboa\|beirute [--confirmo]` | Estado da aventura e envelopes, ou começo. |
| `env --abrir ID [--confirmo]` · `env --fechar ID` · `env --ler ID` | Envelopes. Um envelope fechado pede que a mesa confirme o gatilho. |
| `segredo --env ID --cumpriu` | Revela o Segredo de um envelope (a condição fica à vista). |
| `pista --id <pista> --quem <token> --parada a+b --mod N --aceito 0\|1` | Rolagem de Pista às cegas. Lê a parada da ficha, ou use `--dados N`. Com `--aceito 1`, uma falha vira falha dramática por uma Batida, que só aparece na revelação. |
| `pistas [--desfazer N]` | Lista das Pistas obtidas, e desfazer uma confusão. |
| `conversa --com N` | Beirute, envelope B5: conversa a sós; o culpado mente. |
| `acusar [--q <pergunta> --c N]` | Acusar um candidato. |
| `revelar --q <pergunta> --c N --quem <token> --parada a+b` | A rolagem que revela a verdade: soma os elementos, conta as Complicações, revela o segredo e as Pistas falsas. |
| `resolver --q <pergunta>` | Revela uma resposta que a história já deu (ler o caderno de Ailbe). |
| `relogio --mudar N` | Relógio da aventura à mão. |
| `guerra` (`--avancar N`, `--colheita N`, `--jogar N`) | Beirute: relógio da guerra, plano da Colheita e sementes. |
| `duelo` · `duelo --oponente <ficha> --pj <token> --tipo duelo\|briga` · `duelo --nivel <nível> --perfil <perfil> --nome X --dano N` · `duelo --fim` | IA do Capítulo III: Intenção, Fôlego, perfil. |
| `manobra` | Novo turno: manobra do oponente (e Três turnos e fim nas brigas). |
| `ataque [--mod N]` | O oponente ataca: Defesa, Truques, limite de 2 sucessos no dano, Fôlego. |
| `acerto --sucessos S --dano D [--direto 1]` | O personagem acertou: Esquiva ou Esperar do oponente, Fôlego, Derrotado, brio. |

## Falta conferir dentro do Roll20

- A aparência das caixas no chat (`/direct`) e dos handouts no tema escuro.
- Os botões com `@{selected|token_id}` e `@{target|…}`: é preciso selecionar o token antes de clicar.
- Os nomes da Roda contra o nome que o Roll20 mostra para cada jogador (o GM aparece como "Nome (GM)"; o script ignora o sufixo).
- A barra 3 no token, com a ficha H25 ligada às barras 1 e 2.
- A penalidade de ferimentos lida da ficha (`pen_ferimento`), que o script soma às paradas da Pista.
