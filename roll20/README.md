# Highlander H25 no Roll20

Pacote único para jogar no Roll20: ficha, scripts, mapas, pistas e tokens. Tudo exige **Roll20 Pro** para quem cria o jogo; os jogadores não precisam de assinatura. Ficha, scripts e chat estão em **português**.

*English summary: one Roll20 package (custom sheet, Mod scripts, maps, handouts, tokens) for play with a Storyteller or without one (Storyteller Emulator). Requires Roll20 Pro for the game creator. Sheet, scripts and chat output are in Portuguese.*

## Escolha o modo

| | Com Narrador | Sem Narrador (Emulador) |
|---|---|---|
| Ficha `1_ficha/` | sim | sim |
| `1_h25_dados.js` + `2_h25_importador.js` (livro, tabelas e PNJs no Diário) | sim | opcional, **sem** o script 4 |
| `3_h25_narrador.js` (`!h25gm`, ferramentas do Narrador) | sim | não |
| `4_beirute_dados.js` + `5_beirute_paredes.js` | só para Beirute | **não** (spoilers) |
| `6_h25e_dados.js` + `7_h25e_emulador.js` (`!emu`) | não | sim |
| Mapas `3_mapas/` | `jogadores/` na mesa, `narrador/` como referência | **só** `jogadores/` |
| Pistas `4_handouts/` e tokens `5_tokens/` | sim (Beirute) | tokens sim; pistas o emulador entrega quando abrem |
| Leia | [`MANUAL.pdf`](MANUAL.pdf) | [`emulador/LEIAME.md`](emulador/LEIAME.md) |

**Por que nada de script 4, de mapas do Narrador nem de handouts antecipados no modo sem Narrador:** ali o GM do Roll20 também é jogador. O importador publica os capítulos de Beirute (inclusive a Dramatis Personae) para todos, e os mapas do Narrador mostram o que está escondido. Isso estraga os envelopes lacrados do emulador.

## Instalação

**Com Narrador:** siga a Parte 1 do [`MANUAL.pdf`](MANUAL.pdf). Ficha em *Settings → Game Settings → Character Sheet Template (Custom)*, colando `h25.html` e `h25.css`. Depois, um Mod script por arquivo em *Settings → Mod (API) Scripts*, na ordem numerada.

**Sem Narrador:** a mesma ficha, depois os scripts 6 e 7, nessa ordem, e o passo a passo de [`emulador/LEIAME.md`](emulador/LEIAME.md). Os scripts 1 e 2 podem entrar antes, se a mesa quiser as regras no Diário.

Os sete scripts foram carregados juntos num teste fora do Roll20: usam nomes, comandos (`!h25`, `!h25gm`, `!h25t`, `!emu`) e áreas de `state` (`H25GM`, `H25E`) diferentes, sem colisão.

## Versões

| Peça | Versão | Para |
|---|---|---|
| Ficha e scripts 1 a 5 | H25 v1.6 | Livro Básico, Guia Rápido e Beirute 1975 |
| Scripts 6 e 7 | Emulador 1.0 | Emulador do Narrador v1.1 |

O emulador ainda não foi conferido dentro do Roll20 em alguns pontos de interface: veja o fim de [`emulador/LEIAME.md`](emulador/LEIAME.md). Problemas: abra uma [issue](https://github.com/UMResende/Highlander-RPG-H25/issues).
