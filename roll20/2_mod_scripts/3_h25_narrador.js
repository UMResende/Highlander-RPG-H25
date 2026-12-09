// =====================================================================
// H25 · Ferramentas do Narrador para Highlander: O Guerreiro Imortal (Edição de Crônicas)
// Mod (API) script para Roll20 Pro. Funciona com a ficha H25. Não depende do importador.
//
// Digite !h25gm no chat para abrir o menu (só o Narrador vê e usa).
// =====================================================================
/* global on, sendChat, playerIsGM, findObjs, createObj, getObj, log, state, randomInteger, spawnFx, spawnFxBetweenPoints, Campaign */
var H25Narrador = H25Narrador || (function () {
  "use strict";

  // ------------------------------------------------------------ tabelas
  var T = {
    nomesM: ["Afonso", "Duarte", "Rui", "Nuno", "Gonçalo", "Tiago", "Vasco", "Henrique", "Bernardo", "Martim", "Simão", "Jorge", "Lourenço", "Fernão", "Diogo", "Miguel", "Joaquim", "Álvaro"],
    nomesF: ["Leonor", "Inês", "Beatriz", "Catarina", "Mafalda", "Teresa", "Graça", "Filipa", "Joana", "Matilde", "Constança", "Helena", "Margarida", "Branca", "Isabel", "Rita", "Amélia", "Violante"],
    sobrenomes: ["Almeida", "Carvalho", "Pires", "Sequeira", "Barros", "Lacerda", "Tavares", "Quintela", "Sampaio", "Valadares", "Correia", "Rebelo", "Mascarenhas", "Teixeira", "Fonseca", "Brito", "Meireles", "Vasconcelos"],
    traco: [
      "fala baixo e nunca termina as frases", "tem uma cicatriz que atravessa a sobrancelha", "fuma cigarrilhas e oferece a todos",
      "veste-se como se fosse 1962", "conta piadas nas piores horas", "tem medo de cães", "nunca se senta de costas para a porta",
      "sabe o nome de todos os taxistas do Rossio", "assobia fado quando está nervoso", "usa um anel com brasão de família extinta",
      "come sempre no mesmo tasco do Bairro Alto", "tem uma filha pequena e mostra fotos dela", "manca do pé direito",
      "fala inglês com sotaque de Liverpool", "coleciona bilhetes de elétrico", "reza antes de qualquer luta"
    ],
    motivo: ["dinheiro, muito e depressa", "proteger alguém da família", "vingança por algo que ninguém lembra", "medo de quem o mandou",
      "fé verdadeira numa causa errada", "curiosidade que vai matá-lo", "uma dívida de jogo", "provar que é melhor que o irmão"],
    // estrutura de cinco encontros (Kinsman), conteúdo próprio
    gancho: [
      "Um corpo sem cabeça aparece no Tejo, e a polícia liga para o único 'especialista em armas antigas' da lista: um dos personagens.",
      "Uma Pedra de Toque de um personagem recebe uma carta com o nome antigo dele.",
      "Um imortal recém-nascido acorda numa morgue e foge descalço pela cidade; três pessoas sentem o Pressentimento ao mesmo tempo.",
      "Um leilão em Lisboa anuncia uma espada que pertenceu a um imortal decapitado há cem anos.",
      "Um Observador pede asilo a um personagem: diz que os seus querem matá-lo.",
      "Um velho aliado manda chamar para um jantar e não aparece. A mesa está posta para seis.",
      "Uma igreja onde um personagem se refugia há décadas vai ser dessacralizada e vendida.",
      "Um documentário na televisão mostra uma foto de 1931 com o rosto de um personagem.",
      "Um desafio formal chega por carta, com lacre, data e lugar. O remetente morreu em 1888.",
      "Os Caçadores levam a Pedra de Toque de alguém e deixam um número de telefone.",
      "Um Arrebatamento apaga a luz de meio bairro, e ninguém do grupo sabe quem caiu.",
      "Um imortal antigo pede aos personagens que guardem uma caixa por uma semana. Não diz o que tem dentro."
    ],
    lugar: [
      "os telhados de Alfama", "o Cemitério dos Prazeres", "a Feira da Ladra num sábado de chuva", "o Aqueduto das Águas Livres",
      "o Elevador de Santa Justa à noite", "as caves de um palácio em ruínas na Lapa", "um ferry para o Barreiro", "o Panteão Nacional",
      "um armazém em Marvila", "o Convento do Carmo, sem telhado desde 1755", "o túnel do Rossio", "a Ponte 25 de Abril, na manutenção",
      "uma tasca no Cais do Sodré às quatro da manhã", "a Torre do Tombo", "um iate na Doca de Alcântara", "a Serra de Sintra no nevoeiro"
    ],
    adversario: [
      "um imortal jovem e faminto, que quer subir depressa", "uma célula de Caçadores com um mandado falso", "um imortal antigo que finge ser mentor",
      "um Observador renegado que vende nomes", "a polícia, honesta e teimosa", "um colecionador mortal que compra cabeças",
      "um imortal com a Quickening Sombria que já não distingue amigo de presa", "um antigo aluno de um personagem, agora rival",
      "uma família mortal em busca de vingança", "dois imortais que se odeiam e querem usar os personagens um contra o outro"
    ],
    reviravolta: [
      "o aliado era o adversário desde o início", "a vítima ainda está viva, e esconde-se", "o adversário está a proteger alguém",
      "há um terceiro imortal à espreita, à espera do Arrebatamento", "o lugar é Solo Sagrado, e ninguém sabia",
      "a Pedra de Toque de um personagem está envolvida", "o que todos procuram é falso; o verdadeiro foi destruído há séculos",
      "um personagem já conheceu o adversário noutra vida, com outro nome", "os Observadores sabem tudo e não vão ajudar",
      "a polícia chega na pior hora", "o adversário quer perder, e precisa que seja um personagem a vencê-lo", "o mestre de um personagem está metido nisto"
    ],
    arena: [
      "um telhado sob tempestade", "um cais com a maré a subir", "a nave de uma igreja dessacralizada", "um parque de estacionamento vazio",
      "uma fábrica abandonada com máquinas a trabalhar", "uma ponte em obras", "um claustro em ruínas", "um barco a afundar",
      "um terreiro de feira depois da festa", "uma biblioteca em chamas"
    ],
    recompensa: ["uma identidade nova e limpa", "uma Lâmina Vinculada perdida", "um aliado imortal que deve a vida a alguém",
      "o diário de um imortal morto, cheio de nomes", "um Solo Sagrado esquecido", "uma pista sobre o mestre de um personagem",
      "dinheiro antigo: ouro, quadros, ações de 1920", "a gratidão dos Observadores, por agora"],
    custo: ["a Exposição sobe", "uma Pedra de Toque fica em perigo", "um inimigo novo e paciente", "uma identidade queimada",
      "um ponto de ruptura", "um aliado perdido", "a lâmina partida", "um segredo que agora outra pessoa sabe"],
    // pontos de virada (Adventure Crafter), conteúdo próprio
    virada: [
      "Uma testemunha aparece com uma história diferente.", "Alguém foge com o objeto que todos querem.", "Um aliado pede um favor na pior hora.",
      "Um Pressentimento inesperado: há outro imortal por perto.", "Uma identidade de um personagem é posta em causa.",
      "A polícia faz uma pergunta certa.", "Um corpo aparece onde não devia.", "Um adversário oferece uma trégua.", "Alguém mente, e mente bem.",
      "Um lugar seguro deixa de ser seguro.", "Um velho rancor volta à tona.", "Uma Pedra de Toque descobre parte da verdade.",
      "Os Observadores aparecem, e alguém percebe.", "Um duelo é marcado sem que ninguém o tenha pedido.", "Uma pista leva a outro século (flashback).",
      "O plano do adversário avança um passo.", "Um mortal inocente fica no meio do fogo.", "Uma lâmina conhecida aparece na mão errada.",
      "Alguém pede ajuda em nome de um morto.", "A tempestade chega mais cedo.", "Um segredo de um personagem é usado contra ele.",
      "Um inimigo antigo morre, e não foi pelas mãos de ninguém do grupo.", "Uma porta fecha-se: um caminho deixa de existir.",
      "Um preço é cobrado.", "Um aliado inesperado aparece.", "Uma Regra do Jogo é quebrada por alguém.", "Um objeto antigo revela uma mensagem.",
      "O tempo aperta: um prazo é posto.", "Alguém do grupo é seguido.", "Uma revelação muda o lado de alguém."
    ],
    // gerador de imortal
    era: [["Antes de Roma", -1500, -100], ["Roma e os impérios", -100, 450], ["A Era da Fé", 450, 1450], ["Os Descobrimentos", 1450, 1650],
      ["A Era da Revolução", 1650, 1850], ["A Era da Loucura", 1850, 1990], ["Os dias de hoje", 1990, 2020]],
    terra: ["Lisboa", "Porto", "Goa", "Salvador da Bahia", "Toledo", "Veneza", "Edimburgo", "Cairo", "Kyoto", "Luanda", "Istambul", "Macau",
      "Praga", "Isfahan", "Cuzco", "Dublin", "Tânger", "Moscovo", "Nova Orleães", "Manila"],
    morte: ["afogado", "enforcado", "morto em batalha", "morto num duelo", "assassinado", "num acidente", "executado", "numa catástrofe",
      "protegendo alguém", "de um modo que ninguém explicou"],
    caminho: [["Emissário", "Presença"], ["Adepto", "Foco"], ["Artífice", "Lâmina Viva"], ["A Lâmina", "Celeridade"], ["Cronista", "Instintos"]],
    estilo: [["Kenjutsu", "Katana", 3, -2], ["Esgrima Clássica", "Rapieira", 1, -2], ["Espada Longa", "Espada longa", 3, -3], ["Sabre", "Sabre", 2, -2],
      ["Pencak Silat", "Golok", 2, -2], ["Arnis, Eskrima e Kali", "Barong", 3, -3], ["Wushu com Armas", "Dao", 2, -2], ["Gatka e Shastar Vidya", "Talwar", 2, -2]],
    atitude: [["Vencer", "quer o Prêmio, e conta as cabeças"], ["Sobreviver", "quer manter a cabeça, custe o que custar"],
      ["Prosperar", "quer aproveitar a eternidade: arte, dinheiro, amor, poder"], ["Existir", "quer paz e nenhuma parte no Jogo"],
      ["Lutar", "quer o próprio Jogo: o desafio, o fio da lâmina"]],
    segredo: ["lutou uma vez em Solo Sagrado", "matou o próprio mestre", "tem um filho mortal vivo", "é informante dos Observadores",
      "deve a cabeça a um dos personagens", "esconde uma Pedra de Toque que ninguém conhece", "tem medo da água desde a Primeira Morte",
      "nunca tomou uma cabeça", "usa o nome de outro imortal, que matou", "sabe onde está um Solo Sagrado esquecido"],
    // flashbacks
    cena: ["uma noite de cerco", "um baile onde ninguém é quem diz ser", "um navio a meio do oceano", "a véspera de uma execução",
      "uma epidemia", "um mercado em dia de feira", "um mosteiro na neve", "uma revolução nas ruas", "um funeral", "um primeiro encontro com o mestre"],
    pergunta: ["O que você perdeu ali?", "Quem você deixou para trás?", "Que promessa fez, e cumpriu?", "Quem viu você morrer, e voltar?",
      "Que nome usava, e por que o abandonou?", "Que lâmina carregava, e onde está hoje?", "Quem lhe salvou a cabeça?", "Que regra quebrou?"]
  };

  var NIVEIS = {
    capanga: { nome: "Capanga", principal: 4, secundaria: 2, defesa: 1, vit: 5, fdv: 0, q: 0 },
    profissional: { nome: "Profissional", principal: 6, secundaria: 4, defesa: 2, vit: 7, fdv: 2, q: 1 },
    vilao: { nome: "Vilão", principal: 8, secundaria: 6, defesa: 3, vit: 9, fdv: 4, q: 4 },
    nemesis: { nome: "Nêmesis", principal: 10, secundaria: 8, defesa: 4, vit: 11, fdv: 6, q: 6 }
  };
  var FOCOS = {
    lamina: ["forca", "armas_brancas"], tiro: ["destreza", "armas_fogo"], briga: ["forca", "briga"], labia: ["manipulacao", "labia"],
    investigacao: ["raciocinio", "investigacao"], furtividade: ["destreza", "furtividade"], intimidacao: ["presenca", "intimidacao"]
  };
  var SECUNDARIAS = [["raciocinio", "investigacao"], ["presenca", "intimidacao"], ["destreza", "esportes"], ["destreza", "furtividade"],
    ["manipulacao", "labia"], ["raciocinio", "manha"], ["inteligencia", "ocultismo"]];
  var ATRIBUTOS = ["inteligencia", "raciocinio", "determinacao", "forca", "destreza", "vigor", "presenca", "manipulacao", "autocontrole"];
  var PERICIAS = ["erudicao", "informatica", "oficios", "investigacao", "medicina", "ocultismo", "politica", "ciencias", "esportes", "briga",
    "conducao", "armas_fogo", "furto", "furtividade", "sobrevivencia", "armas_brancas", "trato_animais", "empatia", "expressao",
    "intimidacao", "persuasao", "socializacao", "manha", "labia"];
  var NOME = { inteligencia: "Inteligência", raciocinio: "Raciocínio", determinacao: "Determinação", forca: "Força", destreza: "Destreza",
    vigor: "Vigor", presenca: "Presença", manipulacao: "Manipulação", autocontrole: "Autocontrole", erudicao: "Erudição", informatica: "Informática",
    oficios: "Ofícios", investigacao: "Investigação", medicina: "Medicina", ocultismo: "Ocultismo", politica: "Política", ciencias: "Ciências",
    esportes: "Esportes", briga: "Briga", conducao: "Condução", armas_fogo: "Armas de Fogo", furto: "Furto", furtividade: "Furtividade",
    sobrevivencia: "Sobrevivência", armas_brancas: "Armas Brancas", trato_animais: "Trato com Animais", empatia: "Empatia",
    expressao: "Expressão", intimidacao: "Intimidação", persuasao: "Persuasão", socializacao: "Socialização", manha: "Manha", labia: "Lábia" };
  var EXPOSICAO = ["Ninguém notou nada.", "Boatos. Um jornalista com uma teoria, um barman que se lembra.", "Boatos. Nada no papel, ainda.",
    "Os Observadores: um Vigia é designado para o grupo.", "A polícia: abre-se um processo; −2 para manter identidades ocultas.",
    "Os Caçadores: uma célula sabe ao menos um nome e um endereço."];

  // ------------------------------------------------------------ utilidades
  function st() {
    state.H25GM = state.H25GM || { tramas: [], personagens: [], relogios: [], sementes: [], exposicao: 0 };
    state.H25GM.linha = state.H25GM.linha || [];
    state.H25GM.anoAtual = state.H25GM.anoAtual || 2026;
    return state.H25GM;
  }
  function sorteia(lista) { return lista[randomInteger(lista.length) - 1]; }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  var CX = "background:#f4ecdc;border:1px solid #b9a47f;border-left:4px solid #39424e;padding:4px 7px;font-family:Georgia,serif;color:#2a2218;";
  var TT = "background:#39424e;color:#f4ecdc;margin:-4px -7px 4px;padding:3px 7px;font-weight:bold;";
  var BT = "background:#39424e;color:#f4ecdc;border:0;padding:1px 6px;margin:1px;display:inline-block;font-size:12px;";
  function botao(rotulo, cmd) { return '<a style="' + BT + '" href="' + cmd + '">' + rotulo + "</a>"; }
  function caixa(titulo, corpo) { return '<div style="' + CX + '"><div style="' + TT + '">' + titulo + "</div>" + corpo + "</div>"; }
  function gm(titulo, corpo) { sendChat("H25", "/w gm " + caixa(titulo, corpo), null, { noarchive: true }); }
  function todos(titulo, corpo) { sendChat("H25", "/direct " + caixa(titulo, corpo)); }

  function attrObj(cid, nome) { return findObjs({ _type: "attribute", _characterid: cid, name: nome })[0]; }
  function attr(cid, nome, padrao) {
    var o = attrObj(cid, nome);
    return o ? o.get("current") : (padrao === undefined ? "" : padrao);
  }
  function num(cid, nome, padrao) { var v = parseInt(attr(cid, nome, padrao), 10); return isNaN(v) ? (padrao || 0) : v; }
  function setAttr(cid, nome, valor, max) {
    var o = attrObj(cid, nome);
    if (o) { o.set("current", String(valor)); if (max !== undefined) o.set("max", String(max)); }
    else { var p = { _characterid: cid, name: nome, current: String(valor) }; if (max !== undefined) p.max = String(max); o = createObj("attribute", p); }
    return o;
  }
  function gerarRowId() {
    // sem "_": o "_" separa as partes do nome do atributo
    var c = "-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz", t = new Date().getTime(), s = "";
    for (var i = 0; i < 8; i++) { s = c.charAt(t % c.length) + s; t = Math.floor(t / c.length); }
    for (var j = 0; j < 12; j++) s += c.charAt(randomInteger(c.length) - 1);
    return s;
  }
  function addLinha(cid, secao, campos) {
    var r = "repeating_" + secao + "_" + gerarRowId() + "_";
    Object.keys(campos).forEach(function (k) { setAttr(cid, r + k, campos[k]); });
  }
  function linhas(cid, secao) {
    var rx = new RegExp("^repeating_" + secao + "_(.+)_([a-z_]+)$"), rows = {};
    findObjs({ _type: "attribute", _characterid: cid }).forEach(function (a) {
      var m = a.get("name").match(rx);
      if (m) { rows[m[1]] = rows[m[1]] || {}; rows[m[1]][m[2]] = a.get("current"); }
    });
    return Object.keys(rows).map(function (k) { return rows[k]; });
  }
  function personagem(id) {
    var g = getObj("graphic", id);
    if (g && g.get("represents")) return getObj("character", g.get("represents"));
    return getObj("character", id);
  }
  // parada de dados do H25: 8+ é sucesso, 10 de novo; parada 0 vira dado de sorte (só 10 vale)
  function rolar(n) {
    var dados = [], s = 0;
    if (n <= 0) { var v = randomInteger(10); return { sucessos: v === 10 ? 1 : 0, dramatica: v === 1, dados: [v], sorte: true }; }
    for (var i = 0; i < n; i++) {
      var d = randomInteger(10); dados.push(d); if (d >= 8) s++;
      while (d === 10) { d = randomInteger(10); dados.push(d); if (d >= 8) s++; }
    }
    return { sucessos: s, dramatica: false, dados: dados, sorte: false };
  }
  function fmtRolagem(r) { return r.dados.map(function (d) { return d >= 8 ? "<b>" + d + "</b>" : d; }).join(" ") + " → " + r.sucessos + (r.sorte ? " (dado de sorte)" : ""); }
  function args(conteudo) {
    var o = { _: [] };
    conteudo.split(/\s+--/).slice(1).forEach(function (p) {
      var i = p.indexOf(" "); var k = i < 0 ? p : p.slice(0, i); o[k.trim()] = i < 0 ? true : p.slice(i + 1).trim();
    });
    return o;
  }

  // ------------------------------------------------------------ menu
  function menu() {
    gm("Ferramentas do Narrador",
      "<b>Na mesa</b><br>" +
      botao("Duelo", "!h25gm duelo --a @{target|Desafiante|token_id} --b @{target|Desafiado|token_id}") +
      botao("Fim do duelo", "!h25gm fimduelo") +
      botao("Arrebatamento", "!h25gm arrebatamento --vencedor @{target|Vencedor|token_id} --caido @{target|Caído|token_id}") +
      botao("Ligar tokens", "!h25gm tokens") + "<br>" +
      botao("PNJ instantâneo", "!h25gm pnj --nivel ?{Nível|Capanga,capanga|Profissional,profissional|Vilão,vilao|Nêmesis,nemesis} --foco ?{Especialidade|Lâmina,lamina|Tiro,tiro|Briga,briga|Lábia,labia|Investigação,investigacao|Furtividade,furtividade|Intimidação,intimidacao} --imortal ?{Imortal?|Não,0|Sim,1}") +
      "<br><b>Improviso</b><br>" +
      botao("Reviravolta", "!h25gm virada") + botao("Tramas e personagens", "!h25gm listas") +
      botao("Aventura", "!h25gm aventura") + botao("Imortal", "!h25gm imortal") + botao("Flashback", "!h25gm flashback") +
      "<br><b>Acompanhar</b><br>" +
      botao("Relógios", "!h25gm relogios") + botao("Exposição", "!h25gm exposicao") + botao("Sementes", "!h25gm sementes") +
      "<br><b>Crônica</b><br>" + botao("Diários dos jogadores", "!h25gm diarios") + botao("Linha do tempo", "!h25gm linha") +
      "<br><b>Clima</b><br>" + botao("Trilha sonora", "!h25gm trilha") + botao("Marcadores", "!h25gm marcadores") +
      botao("Legenda aos jogadores", "!h25gm legenda") + botao("Testar o raio", "!h25gm fx") +
      "<br><b>Sessão e mapas</b><br>" + botao("Sessão", "!h25gm sessao") + botao("Iluminação dos mapas", "!h25gm paredes"));
  }

  // ------------------------------------------------------------ duelo
  function duelo(a) {
    var x = personagem(a.a), y = personagem(a.b);
    if (!x || !y) { gm("Duelo", "Selecione dois tokens ligados a fichas."); return; }
    setAttr(x.id, "em_duelo", 1); setAttr(y.id, "em_duelo", 1);
    sincronizar(x.id); sincronizar(y.id); autoTrilha("duelo");
    anotar("duelo", "<b>" + esc(x.get("name")) + "</b> e <b>" + esc(y.get("name")) + "</b> cruzam as lâminas.");
    todos("O Desafio", "<b>" + esc(x.get("name")) + "</b> e <b>" + esc(y.get("name")) + "</b> cruzam as lâminas.<br>" +
      "<i>Um contra um. Ninguém mais entra. A Quickening dos dois fica presa: nenhuma Proficiência, nenhum Teste de Despertar, " +
      "e a Regeneração para até o fim. A Agitação continua nos dados.</i>");
    gm("Duelo", "'Em duelo' marcado nas duas fichas. " + botao("Fim do duelo", "!h25gm fimduelo"));
  }
  function fimDuelo() {
    var n = 0;
    findObjs({ _type: "attribute", name: "em_duelo" }).forEach(function (o) { if (String(o.get("current")) === "1") { o.set("current", "0"); n++; sincronizar(o.get("_characterid")); } });
    var sd = st(); if (sd.cenaAtual === "duelo" || sd.cenaAtual === "arrebatamento") { if (sd.cenaAntesDoDuelo) autoTrilha(sd.cenaAntesDoDuelo); else if (sd.trilhaAuto !== false) { pararTudo(); sd.cenaAtual = null; } }
    gm("Duelo", n + " ficha(s) saíram do duelo.");
  }

  // ------------------------------------------------------------ Arrebatamento
  function arrebatamento(a) {
    var v = personagem(a.vencedor), c = personagem(a.caido);
    if (!v || !c || v.id === c.id) { gm("Arrebatamento", "Escolha o vencedor e o caído (tokens ligados a fichas)."); return; }
    var qv = Math.max(1, num(v.id, "quickening", 1)), qc = Math.max(1, num(c.id, "quickening", 1)), hc = num(c.id, "humanidade", 7);
    var essencia = 2 * qc, turnos = Math.max(1, Math.ceil(qc / 2));
    var tempestade = qc <= 3 ? "Lâmpadas estouram, vidros quebram, motores morrem."
      : qc <= 6 ? "Carros explodem. Raios atingem o chão. Qualquer um a até dez metros sofre 2 de dano contusivo."
      : "A energia cai num bairro inteiro, começam incêndios, e qualquer um a até vinte metros sofre 3 de dano letal.";
    // traços absorvidos: Atributos, Perícias, Especializações, Méritos e Proficiências maiores que os do vencedor
    var absorvidos = [];
    ATRIBUTOS.concat(PERICIAS).forEach(function (k) {
      var nc = num(c.id, k, 0), nv = num(v.id, k, 0);
      if (nc > nv) absorvidos.push([NOME[k], nc]);
      var ec = String(attr(c.id, k + "_esp", "")), ev = String(attr(v.id, k + "_esp", "")).toLowerCase();
      ec.split(/[,;]/).map(function (s) { return s.trim(); }).filter(function (s) { return s && ev.indexOf(s.toLowerCase()) < 0; })
        .forEach(function (s) { absorvidos.push([NOME[k] + " (" + s + ")", 1]); });
    });
    var mv = {}; linhas(v.id, "meritos").forEach(function (m) { mv[(m.nome || "").toLowerCase()] = parseInt(m.pontos, 10) || 0; });
    linhas(c.id, "meritos").forEach(function (m) {
      var p = parseInt(m.pontos, 10) || 0; if (m.nome && p > (mv[m.nome.toLowerCase()] || 0)) absorvidos.push([m.nome, p]);
    });
    var pv = {}; linhas(v.id, "proficiencias").forEach(function (p) { pv[p.caminho] = Math.max(pv[p.caminho] || 0, parseInt(p.nivel, 10) || 0); });
    linhas(c.id, "proficiencias").forEach(function (p) {
      var n = parseInt(p.nivel, 10) || 0; if (p.caminho && n > (pv[p.caminho] || 0)) absorvidos.push([p.caminho + " (Proficiência)", n]);
    });
    var nomeC = c.get("name");
    absorvidos.forEach(function (t) { addLinha(v.id, "absorvidos", { caido: nomeC, traco: t[0], nivel: t[1] }); });
    setAttr(v.id, "essencia", num(v.id, "essencia", 0) + essencia);
    setAttr(v.id, "agitacao", 5, 5);
    setAttr(v.id, "em_duelo", 0); setAttr(c.id, "em_duelo", 0);

    var det = num(v.id, "determinacao", 1) + num(v.id, "autocontrole", 1) + qv, rel = "";
    if (qc > qv) {
      var rv = rolar(det), rc = rolar(qc * 2), margem = rc.sucessos - rv.sucessos;
      rel += "<b>Quickening Avassaladora</b> (a do caído é maior)<br>Vencedor (" + det + "): " + fmtRolagem(rv) +
        "<br>Caído (" + qc * 2 + "): " + fmtRolagem(rc) + "<br>";
      if (margem <= 0) rel += "O vencedor contém a Quickening.<br>";
      else if (margem === 1) rel += "<b>Perdeu por 1:</b> as memórias do morto inundam o personagem pelo resto da cena: −2 nas rolagens Mentais.<br>";
      else if (margem <= 3) { rel += "<b>Perdeu por " + margem + ":</b> Condição Persistente <b>Eco de " + esc(nomeC) + "</b>: a Virtude e o Vício do caído substituem os seus.<br>";
        addLinha(v.id, "condicoes", { nome: "Eco de " + nomeC, persistente: 1, nota: "Virtude e Vício do caído substituem os seus" }); }
      else { rel += "<b>Perdeu por " + margem + ":</b> " + esc(nomeC) + " toma o corpo por uma cena. No fim, só quem joga decide se a mudança é permanente; senão, fica com Eco de " + esc(nomeC) + ".<br>"; }
      if (rv.dramatica) rel += "Falha dramática: o vencedor perde 1 ponto de Humanidade.<br>";
    }
    if (hc <= 3) {
      var r2 = rolar(det), r3 = rolar(qc + (5 - hc));
      rel += "<b>Quickening Sombria</b> (o caído tinha Humanidade " + hc + ")<br>Vencedor (" + det + "): " + fmtRolagem(r2) +
        "<br>Escuridão (" + (qc + 5 - hc) + "): " + fmtRolagem(r3) + "<br>";
      if (r3.sucessos > r2.sucessos) {
        rel += "O vencedor recebe a Condição Persistente <b>Quickening Sombria</b>.<br>";
        addLinha(v.id, "condicoes", { nome: "Quickening Sombria", persistente: 1, nota: "Vício manda; +1 dado de Quickening; −2 em pontos de ruptura" });
      } else rel += "O vencedor resiste à escuridão.<br>";
    }
    if (hc >= 8) rel += "<b>Quickening da Luz:</b> o caído tinha Humanidade " + hc + ". Se o vencedor tinha Quickening Sombria, ela se vai.<br>";

    registrarEvento(st().anoAtual, esc(v.get("name")) + " toma a cabeça de " + esc(nomeC) + ".", "arrebatamento");
    sincronizar(v.id); sincronizar(c.id);
    anotar("arrebatamento", "<b>" + esc(v.get("name")) + "</b> toma a cabeça de <b>" + esc(nomeC) + "</b> e ganha " + essencia + " de Essência.");
    var fxOk = fxArrebatamento(getObj("graphic", a.vencedor), getObj("graphic", a.caido), turnos, qc);
    autoTrilha("arrebatamento");
    todos("Arrebatamento", "A cabeça de <b>" + esc(nomeC) + "</b> cai. A Quickening passa para <b>" + esc(v.get("name")) + "</b>.<br><i>" + tempestade + "</i>");
    gm("Arrebatamento: " + esc(v.get("name")),
      "Imobilizado por <b>" + turnos + "</b> turno(s). Essência <b>+" + essencia + "</b> (+1 por milênio de vida do caído, se houver). Agitação 5 até o fim da cena; 2 no amanhecer.<br>" +
      (absorvidos.length ? "<b>Traços absorvidos</b> (anotados na ficha): " + absorvidos.map(function (t) { return esc(t[0]) + " " + t[1]; }).join(", ") + "<br>" : "Nenhum traço maior que os do vencedor.<br>") +
      rel + "Se mortais viram a tempestade: " + botao("Exposição +" + (qc >= 7 ? 2 : 1), "!h25gm exposicao --mais " + (qc >= 7 ? 2 : 1)) +
      "<br>Cúmplices somam +2 de Essência cada, e o duelo deixa de ser justo.");
  }

  // ------------------------------------------------------------ PNJ instantâneo
  function pnj(a, msg) {
    var n = NIVEIS[a.nivel] || NIVEIS.profissional, foco = FOCOS[a.foco] || FOCOS.lamina, imortal = String(a.imortal) === "1";
    var fem = randomInteger(2) === 1, nome = sorteia(fem ? T.nomesF : T.nomesM) + " " + sorteia(T.sobrenomes);
    var c = createObj("character", { name: "PNJ · " + nome, inplayerjournals: "", controlledby: "", archived: false });
    var at = {}; ATRIBUTOS.forEach(function (k) { at[k] = 1; });  // fora da especialidade: dado de sorte ou 2 dados, como no livro
    function parada(par, total) { var x = Math.min(5, Math.ceil(total / 2)); at[par[0]] = Math.max(at[par[0]], x); at[par[1]] = Math.max(at[par[1]] || 0, Math.max(0, Math.min(5, total - at[par[0]]))); }
    parada(foco, n.principal);
    var outras = SECUNDARIAS.filter(function (s) { return s[1] !== foco[1]; }), sec = [sorteia(outras)];
    parada(sec[0], n.secundaria);
    // Defesa e Vitalidade do nível (O Narrador, Os quatro níveis)
    var defBase = Math.min(at.raciocinio, at.destreza) + (at.esportes || 0);
    at.def_bonus = n.defesa - defBase;
    at.vit_bonus = n.vit - (at.vigor + 5);
    at.fdv = n.fdv; at.tamanho = 5; at.humanidade = imortal ? (n.q >= 4 ? 4 : 6) : 7;
    at.quickening = imortal ? Math.max(1, n.q) : 1; at.agitacao = imortal ? 2 : 0;
    at.conceito = n.nome + (imortal ? ", imortal" : ", mortal");
    Object.keys(at).forEach(function (k) { setAttr(c.id, k, at[k]); });
    if (foco[1] === "armas_brancas" || imortal)
      addLinha(c.id, "armas", { nome: imortal ? "Espada" : "Faca", dano: imortal ? 2 : 0, inic: imortal ? -2 : -1, atrib: "forca", pericia: "armas_brancas", again: 10, decapita: imortal ? 1 : 0, "for": 1 });
    if (foco[1] === "armas_fogo") addLinha(c.id, "armas", { nome: "Pistola pesada", dano: 2, inic: -2, atrib: "destreza", pericia: "armas_fogo", again: 10, decapita: 0, "for": 3 });
    var traco = sorteia(T.traco), motivo = sorteia(T.motivo);
    c.set("bio", "<p><b>" + n.nome + (imortal ? ", imortal" : "") + ".</b> " + nome + " " + traco + ". Quer " + motivo + ".</p>");
    var tok = msg.selected && msg.selected[0] && getObj("graphic", msg.selected[0]._id);
    if (tok) { tok.set({ represents: c.id, name: nome, showname: true }); ligarToken(tok, c); }
    gm("PNJ: " + esc(nome), n.nome + (imortal ? ", imortal (Quickening " + at.quickening + ")" : ", mortal") +
      "<br>Principal " + n.principal + " (" + NOME[foco[1]] + "); secundária " + n.secundaria + " (" + NOME[sec[0][1]] + ")" +
      "<br>Defesa " + n.defesa + ", Vitalidade " + n.vit + ", Força de Vontade " + n.fdv +
      "<br><i>" + esc(traco) + ". Quer " + esc(motivo) + ".</i>" + (tok ? "<br>Ligado ao token selecionado." : "<br>Dica: selecione um token antes, e ele já sai ligado.") +
      "<br>" + botao("Abrir ficha", "http://journal.roll20.net/character/" + c.id));
    return c;
  }

  // ------------------------------------------------------------ tokens
  function ligarToken(tok, c) {
    var vit = num(c.id, "vigor", 1) + num(c.id, "tamanho", 5) + num(c.id, "vit_bonus", 0);
    var dano = num(c.id, "dano_c", 0) + num(c.id, "dano_l", 0) + num(c.id, "dano_a", 0);
    var a1 = setAttr(c.id, "vit_restante", Math.max(0, vit - dano), vit);
    var a2 = attrObj(c.id, "agitacao") || setAttr(c.id, "agitacao", 1, 5); a2.set("max", "5");
    var fmax = num(c.id, "determinacao", 1) + num(c.id, "autocontrole", 1);
    var a3 = attrObj(c.id, "fdv") || setAttr(c.id, "fdv", fmax, fmax); a3.set("max", String(fmax));
    tok.set({ bar1_link: a1.id, bar1_value: a1.get("current"), bar1_max: a1.get("max"),
      bar2_link: a2.id, bar2_value: a2.get("current"), bar2_max: 5,
      bar3_link: a3.id, bar3_value: a3.get("current"), bar3_max: fmax,
      showplayers_bar1: true, showplayers_bar2: false, showplayers_bar3: false });
    // visão para a iluminação dinâmica: quem tem jogador enxerga; Instintos (Olhos da Fera) dá visão no escuro
    var temDono = String(c.get("controlledby") || "").split(",").some(function (x) { return x.trim() && x.trim() !== "all"; });
    var olhos = linhas(c.id, "proficiencias").some(function (p) { return p.caminho === "Instintos" && (parseInt(p.nivel, 10) || 0) >= 1; });
    tok.set({ has_bright_light_vision: temDono || olhos, has_night_vision: olhos, night_vision_distance: olhos ? 60 : 0,
      night_vision_effect: olhos ? "Dimming" : "None" });
  }
  function tokens(msg) {
    var n = 0;
    (msg.selected || []).forEach(function (s) {
      var tok = getObj("graphic", s._id), c = tok && tok.get("represents") && getObj("character", tok.get("represents"));
      if (c) { ligarToken(tok, c); n++; }
    });
    gm("Tokens", n ? n + " token(s) ligados: barra 1 = Vitalidade restante, barra 2 = Agitação, barra 3 = Força de Vontade. Mude o dano pelos botões da ficha."
      : "Selecione tokens que representem fichas (Edit Token → Represents Character).");
  }

  // ------------------------------------------------------------ improviso
  function listas() {
    var s = st();
    function lista(nome, chave) {
      return "<b>" + nome + "</b><br>" + (s[chave].length ? s[chave].map(function (x, i) {
        return (i + 1) + ". " + esc(x) + " " + botao("×", "!h25gm del --lista " + chave + " --i " + i);
      }).join("<br>") : "<i>vazia</i>") + "<br>" + botao("+ " + nome.toLowerCase(), "!h25gm add --lista " + chave + " --texto ?{" + nome + "}") + "<br>";
    }
    gm("Tramas e personagens", lista("Tramas", "tramas") + lista("Personagens", "personagens") +
      "<i>A Reviravolta sorteia nestas listas. Ponha aqui as linhas de história abertas e as pessoas que importam.</i>");
  }
  function virada() {
    var s = st(), trama = s.tramas.length && randomInteger(3) > 1 ? sorteia(s.tramas) : null;
    var pess = s.personagens.length && randomInteger(3) > 1 ? sorteia(s.personagens) : null;
    var pontos = [sorteia(T.virada), sorteia(T.virada)];
    if (pontos[0] === pontos[1]) pontos[1] = sorteia(T.virada);
    gm("Reviravolta",
      "<b>Trama:</b> " + (trama ? esc(trama) : "<i>uma trama nova começa</i> (" + esc(sorteia(T.gancho)) + ")") +
      "<br><b>Quem:</b> " + (pess ? esc(pess) : "<i>alguém novo</i>: " + esc(sorteia(T.nomesF.concat(T.nomesM))) + ", que " + esc(sorteia(T.traco))) +
      "<br><b>O que acontece:</b><br>1. " + pontos[0] + "<br>2. " + pontos[1] +
      "<br>" + botao("Outra", "!h25gm virada") + botao("Listas", "!h25gm listas"));
  }
  function aventura() {
    var lug = [sorteia(T.lugar), sorteia(T.lugar), sorteia(T.lugar)];
    gm("Aventura em cinco encontros",
      "<b>1. Gancho</b> (" + esc(lug[0]) + "): " + sorteia(T.gancho) +
      "<br><b>2. Investigação ou obstáculo</b> (" + esc(lug[1]) + "): o rasto leva a " + sorteia(T.adversario) + "." +
      "<br><b>3. Complicação:</b> " + sorteia(T.reviravolta) + "." +
      "<br><b>4. Revelação</b> (" + esc(lug[2]) + "): flashback para " + esc(sorteia(T.era)[0].toLowerCase()) + ", em " + esc(sorteia(T.terra)) + "." +
      "<br><b>5. Clímax:</b> duelo em " + sorteia(T.arena) + "." +
      "<br><b>Se vencerem:</b> " + sorteia(T.recompensa) + ". <b>Custo:</b> " + sorteia(T.custo) + "." +
      "<br>" + botao("Outra", "!h25gm aventura") + botao("Gerar o adversário", "!h25gm imortal"));
  }
  function imortal(a) {
    var era = sorteia(T.era), ano = era[1] + randomInteger(era[2] - era[1]), terra = sorteia(T.terra), cam = sorteia(T.caminho),
      est = sorteia(T.estilo), atit = sorteia(T.atitude), fem = randomInteger(2) === 1,
      nome = sorteia(fem ? T.nomesF : T.nomesM) + " " + sorteia(T.sobrenomes),
      idade = 2026 - ano, q = idade > 1000 ? 4 + randomInteger(3) : idade > 300 ? 3 + randomInteger(2) : idade > 100 ? 2 + randomInteger(2) : 1 + randomInteger(2);
    var anoTxt = ano < 0 ? (-ano) + " a.C." : String(ano);
    var texto = "<b>" + esc(nome) + "</b> (nome atual). Nasceu em " + esc(terra) + ", por volta de " + anoTxt + " (" + esc(era[0]) + "), e morreu pela primeira vez " +
      sorteia(T.morte) + ". Cerca de " + idade + " anos.<br><b>Caminho:</b> " + cam[0] + " · <b>Estilo:</b> " + est[0] + " (" + est[1] +
      ") · <b>Quickening</b> " + q + " · Proficiência favorita: " + cam[1] +
      "<br><b>Atitude:</b> " + atit[0] + ": " + atit[1] + ".<br><b>Traço:</b> " + sorteia(T.traco) + ".<br><b>Segredo:</b> " + sorteia(T.segredo) + ".";
    gm("Imortal", texto + "<br>" + botao("Criar ficha (Vilão)", "!h25gm pnj --nivel " + (q >= 5 ? "nemesis" : "vilao") + " --foco lamina --imortal 1") + botao("Outro", "!h25gm imortal"));
  }
  function flashback() {
    var era = sorteia(T.era);
    gm("Flashback", "<b>Quando:</b> " + esc(era[0]) + " · <b>Onde:</b> " + esc(sorteia(T.terra)) + " · <b>A cena:</b> " + sorteia(T.cena) +
      "<br><b>A pergunta para quem joga:</b> " + sorteia(T.pergunta) +
      "<br><i>Uma cena curta, de uma a três rolagens. Pode acrescentar ao passado, nunca contradizê-lo, e estabelece um fato que importa agora.</i>" +
      "<br>" + botao("Outro", "!h25gm flashback"));
  }

  // ------------------------------------------------------------ relógios, Exposição, sementes
  function barra(r) { var s = ""; for (var i = 0; i < r.total; i++) s += i < r.feito ? "■" : "□"; return s; }
  function relogios(publico) {
    var s = st();
    var corpo = s.relogios.length ? s.relogios.map(function (r, i) {
      return "<b>" + esc(r.nome) + "</b> " + barra(r) + " " + r.feito + "/" + r.total + (publico ? "" : " " +
        botao("+", "!h25gm rel --i " + i + " --d 1") + botao("−", "!h25gm rel --i " + i + " --d -1") + botao("×", "!h25gm rel --i " + i + " --apagar"));
    }).join("<br>") : "<i>Nenhum relógio.</i>";
    if (publico) { todos("Relógios", corpo); return; }
    gm("Relógios", corpo + "<br>" + botao("Novo relógio", "!h25gm rel --novo ?{Nome do relógio} --total ?{Segmentos|4|6|8}") +
      botao("Mostrar aos jogadores", "!h25gm relogios --publico") +
      "<br><i>Um relógio por plano do adversário, prazo ou ameaça. Avance quando o tempo passa ou os jogadores falham.</i>");
  }
  function rel(a) {
    var s = st();
    if (a.novo) s.relogios.push({ nome: a.novo, total: Math.max(2, parseInt(a.total, 10) || 6), feito: 0 });
    else {
      var r = s.relogios[parseInt(a.i, 10)]; if (!r) return relogios();
      if (a.apagar) s.relogios.splice(parseInt(a.i, 10), 1);
      else {
        r.feito = Math.max(0, Math.min(r.total, r.feito + (parseInt(a.d, 10) || 0)));
        if ((parseInt(a.d, 10) || 0) > 0) anotar("relogio", esc(r.nome) + ": " + r.feito + "/" + r.total + (r.feito === r.total ? ", completo." : "."));
        if (r.feito === r.total) gm("Relógio cheio", "<b>" + esc(r.nome) + "</b> completou. O que ele anunciava acontece agora.");
      }
    }
    relogios();
  }
  function exposicao(a) {
    var s = st();
    if (a.mais) { var antes = s.exposicao; s.exposicao = Math.max(0, Math.min(5, s.exposicao + parseInt(a.mais, 10)));
      if (s.exposicao !== antes) anotar("exposicao", "Exposição de " + antes + " para " + s.exposicao + "."); }
    var e = s.exposicao, b = ""; for (var i = 0; i < 5; i++) b += i < e ? "■" : "□";
    var corpo = "<b>Exposição " + e + "</b> " + b + "<br>" + EXPOSICAO[e];
    if (a.publico) { todos("Exposição", corpo); return; }
    gm("Exposição", corpo + "<br>" + botao("+1", "!h25gm exposicao --mais 1") + botao("−1", "!h25gm exposicao --mais -1") +
      botao("−2 (identidade nova)", "!h25gm exposicao --mais -2") + botao("Mostrar aos jogadores", "!h25gm exposicao --publico") +
      "<br><i>Sobe no máximo 1 por cena (2 se uma tempestade apaga um bairro). Desce com identidade nova (−2), mudança de cidade (−1) ou um ano sem incidentes (−1).</i>");
  }
  function sementes() {
    var s = st();
    var corpo = s.sementes.length ? s.sementes.map(function (x, i) {
      return (x.colhida ? "<s>" : "") + (i + 1) + ". " + esc(x.texto) + (x.colhida ? "</s>" : " " + botao("colher", "!h25gm sem --colher " + i)) + " " + botao("×", "!h25gm sem --apagar " + i);
    }).join("<br>") : "<i>Nenhuma semente.</i>";
    gm("Sementes", corpo + "<br>" + botao("Plantar", "!h25gm sem --nova ?{O que foi plantado?}") +
      "<br><i>Detalhes, nomes e objetos que você mostrou aos jogadores e quer retomar depois.</i>");
  }
  function sem(a) {
    var s = st();
    if (a.nova) s.sementes.push({ texto: a.nova, colhida: false });
    else if (a.colher !== undefined && s.sementes[+a.colher]) { s.sementes[+a.colher].colhida = true; anotar("semente", "Colhida: " + esc(s.sementes[+a.colher].texto)); }
    else if (a.apagar !== undefined) s.sementes.splice(+a.apagar, 1);
    sementes();
  }

  // ------------------------------------------------------------ diários dos jogadores
  // Um handout por personagem com dono: só o jogador dono e o Narrador veem e editam.
  var DIARIO = "<h2>Diário de {NOME}</h2><p><i>Só você e o Narrador leem isto.</i></p>" +
    "<h3>Identidades</h3><p>Nome atual, documentos, quem conhece este rosto.</p>" +
    "<h3>Pedras de Toque</h3><p>Quem e o que me prende ao mundo mortal, e como estão agora.</p>" +
    "<h3>Segredos</h3><p>O que os outros personagens não sabem.</p>" +
    "<h3>Rancores e dívidas</h3><p>Quem me deve, a quem devo, quem quero ver sem cabeça.</p>" +
    "<h3>Anotações de sessão</h3><p></p>";
  function diarios() {
    var criados = [], existentes = [], sem = [];
    findObjs({ _type: "character" }).forEach(function (c) {
      var dono = String(c.get("controlledby") || "").split(",").map(function (x) { return x.trim(); })
        .filter(function (x) { return x && x !== "all"; }).join(",");
      if (!dono) { if (!/^(H25 · |PNJ · )/.test(c.get("name"))) sem.push(c.get("name")); return; }
      var nome = "Diário · " + c.get("name");
      if (findObjs({ _type: "handout", name: nome })[0]) { existentes.push(c.get("name")); return; }
      var h = createObj("handout", { name: nome, inplayerjournals: dono, controlledby: dono, archived: false });
      h.set("notes", DIARIO.replace("{NOME}", esc(c.get("name"))));
      criados.push(c.get("name"));
    });
    gm("Diários", (criados.length ? "Criados: " + criados.map(esc).join(", ") + "<br>" : "") +
      (existentes.length ? "Já existiam: " + existentes.map(esc).join(", ") + "<br>" : "") +
      (sem.length ? "<i>Sem jogador dono (Edit → Can Be Edited &amp; Controlled By):</i> " + sem.map(esc).join(", ") + "<br>" : "") +
      (criados.length + existentes.length ? "" : "Nenhum personagem tem jogador dono ainda."));
  }

  // ------------------------------------------------------------ linha do tempo
  var NOME_LINHA = "H25 · Linha do tempo";
  function anoTxt(a) { return a < 0 ? (-a) + " a.C." : String(a); }
  function registrarEvento(ano, texto, tipo) {
    var s = st(), chave = texto.replace(/<[^>]+>/g, "").toLowerCase();
    if (s.linha.some(function (e) { return e.texto.replace(/<[^>]+>/g, "").toLowerCase() === chave; })) return false;
    s.linha.push({ ano: ano, texto: texto, tipo: tipo || "manual" });
    s.linha.sort(function (a, b) { return a.ano - b.ano; });
    publicarLinha();
    return true;
  }
  function publicarLinha() {
    var s = st(), h = findObjs({ _type: "handout", name: NOME_LINHA })[0];
    if (!h) h = createObj("handout", { name: NOME_LINHA, inplayerjournals: "all", archived: false });
    var porSeculo = {}, ordem = [];
    s.linha.forEach(function (e) {
      var sec = e.ano < 0 ? "Antes de Cristo" : "Século " + romano(Math.floor((e.ano - 1) / 100) + 1);
      if (!porSeculo[sec]) { porSeculo[sec] = []; ordem.push(sec); }
      porSeculo[sec].push("<li><b>" + anoTxt(e.ano) + "</b> · " + e.texto + "</li>");
    });
    h.set("notes", "<h1>Linha do tempo da crônica</h1><p><i>Atualizada pelo Narrador. Hoje: " + anoTxt(s.anoAtual) + ".</i></p>" +
      (ordem.length ? ordem.map(function (sec) { return "<h3>" + sec + "</h3><ul>" + porSeculo[sec].join("") + "</ul>"; }).join("") : "<p>Nada registrado ainda.</p>"));
  }
  function romano(n) {
    var v = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]], r = "";
    if (n >= 20) { r += "XX"; n -= 20; } else if (n >= 10) { r += "X"; n -= 10; }
    v.forEach(function (p) { while (n >= p[0]) { r += p[1]; n -= p[0]; } });
    return r;
  }
  // primeiro ano de 3 ou 4 dígitos do texto, ou "N a.C."
  function anoDoTexto(t) {
    var m = String(t || "").match(/(\d{1,4})\s*a\.\s*C\./);
    if (m) return -parseInt(m[1], 10);
    m = String(t || "").match(/\b(\d{3,4})\b/);
    return m ? parseInt(m[1], 10) : null;
  }
  function semearLinha() {
    var n = 0;
    findObjs({ _type: "character" }).forEach(function (c) {
      if (/^(H25 · |PNJ · )/.test(c.get("name")) && !attr(c.id, "primeira_morte", "")) return;
      var nome = esc(c.get("name")), pm = attr(c.id, "primeira_morte", ""), hist = attr(c.id, "historia", "");
      var nasc = String(hist).match(/Nascid[oa] em [^.]*?(\d{3,4})/);
      if (nasc && registrarEvento(parseInt(nasc[1], 10), "Nasce " + nome + ".", "ficha")) n++;
      var a = anoDoTexto(pm);
      if (a !== null && registrarEvento(a, "Primeira Morte de " + nome + ".", "ficha")) n++;
    });
    return n;
  }
  function linha(a) {
    var s = st();
    if (a.ano !== undefined && !a.add) { var x = parseInt(a.ano, 10); if (!isNaN(x)) s.anoAtual = x; publicarLinha(); }
    if (a.add && a.texto) registrarEvento(parseInt(a.ano, 10) || s.anoAtual, esc(a.texto), "manual");
    if (a.del !== undefined) { s.linha.splice(parseInt(a.del, 10), 1); publicarLinha(); }
    var semeados = a.semear ? semearLinha() : null;
    if (a.semear) publicarLinha();
    gm("Linha do tempo (hoje: " + anoTxt(s.anoAtual) + ")",
      (semeados !== null ? "<i>" + semeados + " evento(s) tirados das fichas.</i><br>" : "") +
      (s.linha.length ? s.linha.map(function (e, i) { return "<b>" + anoTxt(e.ano) + "</b> " + e.texto + " " + botao("×", "!h25gm linha --del " + i); }).join("<br>") : "<i>Vazia.</i>") +
      "<br>" + botao("Novo evento", "!h25gm linha --add 1 --ano ?{Ano (negativo = a.C.)|" + s.anoAtual + "} --texto ?{O que aconteceu}") +
      botao("Tirar das fichas", "!h25gm linha --semear 1") + botao("Ano atual da crônica", "!h25gm linha --ano ?{Ano atual|" + s.anoAtual + "}") +
      "<br><i>O handout <b>" + NOME_LINHA + "</b> é visível a todos e se atualiza sozinho; cada Arrebatamento entra com o ano atual.</i>");
  }

  // ------------------------------------------------------------ trilha sonora (Jukebox)
  // A API não envia áudio: o Narrador sobe as faixas no Jukebox com os nomes abaixo (ou liga outros nomes).
  var CENAS = [["calma", "H25 Calma"], ["investigacao", "H25 Investigação"], ["tensao", "H25 Tensão"],
    ["duelo", "H25 Duelo"], ["arrebatamento", "H25 Arrebatamento"], ["flashback", "H25 Flashback"]];
  function trilhas() { var s = st(); s.trilhas = s.trilhas || {}; CENAS.forEach(function (c) { if (!s.trilhas[c[0]]) s.trilhas[c[0]] = c[1]; }); return s.trilhas; }
  function faixa(titulo) { return findObjs({ _type: "jukeboxtrack", title: titulo })[0]; }
  function pararTudo() { findObjs({ _type: "jukeboxtrack" }).forEach(function (t) { if (t.get("playing")) t.set({ playing: false, softstop: false }); }); }
  // devolve o título tocado, ou null se a faixa não existe (o Narrador é avisado uma vez)
  function tocarCena(cena, silencioso) {
    var s = st(), titulo = trilhas()[cena], t = titulo && faixa(titulo);
    if (!t) { if (!silencioso) gm("Trilha", "Não achei no Jukebox a faixa <b>" + esc(titulo || cena) + "</b>. Suba uma com esse nome, ou ligue outra: " + botao("Trilhas", "!h25gm trilha")); return null; }
    if (s.cenaAtual && s.cenaAtual !== cena && cena !== "arrebatamento") s.cenaAnterior = s.cenaAtual;
    if (cena === "duelo" && s.cenaAtual !== "duelo") s.cenaAntesDoDuelo = s.cenaAtual || null;
    pararTudo();
    t.set({ playing: true, softstop: false, loop: cena !== "arrebatamento" });
    s.cenaAtual = cena;
    return titulo;
  }
  function trilha(a) {
    var s = st(), m = trilhas();
    if (a.tocar) tocarCena(a.tocar);
    if (a.parar) { pararTudo(); s.cenaAtual = null; }
    if (a.ligar && a.faixa) m[a.ligar] = a.faixa;
    if (a.auto !== undefined) s.trilhaAuto = String(a.auto) === "1";
    if (s.trilhaAuto === undefined) s.trilhaAuto = true;
    gm("Trilha sonora", CENAS.map(function (c) {
      var tem = !!faixa(m[c[0]]);
      return botao((s.cenaAtual === c[0] ? "▶ " : "") + c[0], "!h25gm trilha --tocar " + c[0]) + " " + esc(m[c[0]]) + (tem ? "" : " <i>(não está no Jukebox)</i>") +
        " " + botao("ligar outra", "!h25gm trilha --ligar " + c[0] + " --faixa ?{Título da faixa no Jukebox|" + m[c[0]] + "}");
    }).join("<br>") + "<br>" + botao("Parar", "!h25gm trilha --parar") +
      botao(s.trilhaAuto ? "Automático: ligado" : "Automático: desligado", "!h25gm trilha --auto " + (s.trilhaAuto ? 0 : 1)) +
      "<br><i>No automático, o duelo toca 'duelo', o fim do duelo volta à cena anterior, e o Arrebatamento toca 'arrebatamento' uma vez.</i>");
  }
  function autoTrilha(cena) { var s = st(); if (s.trilhaAuto !== false) tocarCena(cena, true); }

  // ------------------------------------------------------------ efeitos visuais
  // Raio de Quickening: efeito próprio (custfx), criado uma vez; o resto usa os efeitos do Roll20.
  var FX_DEF = { maxParticles: 250, duration: 35, size: 18, sizeRandom: 10, lifeSpan: 14, lifeSpanRandom: 6, speed: 9, speedRandom: 4,
    angle: -1, angleRandom: 12, emissionRate: 12, startColour: [225, 238, 255, 1], startColourRandom: [20, 20, 0, 0],
    endColour: [80, 140, 255, 0], endColourRandom: [20, 20, 40, 0], gravity: { x: 0, y: 0.02 } };
  function fxQuickening() {
    var f = findObjs({ _type: "custfx", name: "Quickening" })[0];
    if (!f) f = createObj("custfx", { name: "Quickening", definition: FX_DEF });
    return f.id;
  }
  function centro(g) { return { x: g.get("left"), y: g.get("top") }; }
  function fxArrebatamento(gv, gc, turnos, qc) {
    if (!gv || !gc || gv.get("pageid") !== gc.get("pageid")) return false;
    var pagina = gv.get("pageid"), raio = fxQuickening(), ondas = Math.min(6, 1 + turnos + Math.floor(qc / 3));
    spawnFx(centro(gc).x, centro(gc).y, "burst-holy", pagina);
    for (var i = 0; i < ondas; i++) {
      (function (k) {
        setTimeout(function () {
          spawnFxBetweenPoints(centro(gc), centro(gv), raio, pagina);
          spawnFxBetweenPoints(centro(gc), centro(gv), "beam-magic", pagina);
          if (k % 2 === 0) spawnFx(centro(gv).x, centro(gv).y, "nova-magic", pagina);
        }, 700 * k);
      }(i));
    }
    setTimeout(function () { spawnFx(centro(gv).x, centro(gv).y, qc >= 4 ? "explode-holy" : "glow-holy", pagina); }, 700 * ondas);
    return true;
  }
  function fxTeste(msg) {
    var sel = (msg.selected || []).map(function (x) { return getObj("graphic", x._id); }).filter(Boolean);
    if (sel.length < 2) { gm("Efeitos", "Selecione dois tokens na mesma página (o primeiro é quem cai)."); return; }
    fxArrebatamento(sel[1], sel[0], 2, 3);
  }

  // ------------------------------------------------------------ marcadores de token
  // Nomes dos marcadores padrão do Roll20; o Narrador troca qualquer um pelo botão (vale para conjuntos próprios, "nome::id").
  var MARCAS = [["em_duelo", "Em duelo", "fist"], ["st_derrotado", "Derrotado", "skull"], ["st_sangrando", "Sangrando", "bleeding-eye"],
    ["st_atordoado", "Atordoado", "pummeled"], ["st_caido", "Caído", "back-pain"], ["st_braco", "Braço Inutilizado", "broken-shield"],
    ["st_perna", "Perna Inutilizada", "snail"], ["st_garganta", "Garganta Cortada", "screaming"], ["st_preso", "Preso", "fishing-net"],
    ["st_cego", "Cego", "interdiction"], ["c:Quickening Sombria", "Quickening Sombria", "death-zone"], ["c:A Ânsia", "A Ânsia", "overdrive"],
    ["c:Exposto", "Exposto", "radioactive"], ["c:Inspirado", "Inspirado", "angel-outfit"], ["c:Eco", "Eco de um caído", "broken-skull"],
    ["agitacao", "Agitação (com número)", "lightning-helix"]];
  function marcas() { var s = st(); s.marcas = s.marcas || {}; MARCAS.forEach(function (m) { if (!s.marcas[m[0]]) s.marcas[m[0]] = m[2]; }); return s.marcas; }
  function sincronizar(cid) {
    var mp = marcas(), nossos = Object.keys(mp).map(function (k) { return mp[k]; }), quer = [];
    MARCAS.forEach(function (m) { if (/^st_|^em_duelo$/.test(m[0]) && String(attr(cid, m[0], "0")) === "1") quer.push(mp[m[0]]); });
    var conds = linhas(cid, "condicoes").map(function (c) { return String(c.nome || ""); });
    MARCAS.forEach(function (m) {
      if (m[0].indexOf("c:") === 0 && conds.some(function (n) { return n.indexOf(m[0].slice(2)) === 0; })) quer.push(mp[m[0]]);
    });
    var ag = num(cid, "agitacao", 0);
    if (ag > 0 && num(cid, "quickening", 0) > 0 && attrObj(cid, "agitacao")) quer.push(mp.agitacao + "@" + Math.min(9, ag));
    findObjs({ _type: "graphic", represents: cid }).forEach(function (g) {
      var outros = String(g.get("statusmarkers") || "").split(",").filter(function (x) { return x && nossos.indexOf(x.split("@")[0]) < 0; });
      var novo = outros.concat(quer).join(",");
      if (novo !== String(g.get("statusmarkers") || "")) g.set("statusmarkers", novo);
    });
  }
  function marcadoresMenu(a) {
    var mp = marcas();
    if (a.trocar && a.por) mp[a.trocar] = a.por;
    if (a.todos) findObjs({ _type: "character" }).forEach(function (c) { sincronizar(c.id); });
    gm("Marcadores de token", MARCAS.map(function (m) {
      return esc(m[1]) + ": <b>" + esc(mp[m[0]]) + "</b> " + botao("trocar", "!h25gm marcadores --trocar " + m[0] + " --por ?{Nome do marcador (conjunto próprio: nome::id)|" + mp[m[0]] + "}");
    }).join("<br>") + "<br>" + botao("Atualizar todos os tokens", "!h25gm marcadores --todos 1") +
      "<br><i>Os marcadores seguem a ficha sozinhos: Estados (aba Aço), Condições pelo nome, Em duelo e a Agitação como número.</i>");
  }
  function legendaMarcadores() {
    var mp = marcas();
    todos("Marcadores", MARCAS.map(function (m) { return "<b>" + esc(mp[m[0]]) + "</b>: " + esc(m[1]); }).join("<br>"));
  }

  // ------------------------------------------------------------ cartas de Truques (para jogadores)
  var TRUQUES = [
    ["Finta", 1, "−1 na Defesa do alvo contra o seu próximo ataque, neste turno ou no seguinte."],
    ["Repelir", 1, "Empurra o oponente 2 m: ele perde o apoio, a posição ou o alcance."],
    ["Encurtar a Distância", 1, "Entra no alcance de uma arma mais longa: ela perde Alcance e sofre −2 contra você (ou o inverso, para sair)."],
    ["Contra-ataque", 1, "Depois que sua Defesa ou Esquiva zerou um ataque: seu próximo ataque contra ele ignora 1 de Defesa."],
    ["Golpe de Pomo", 1, "Dano contusivo; o bônus da arma conta em dobro para Atordoar."],
    ["Cambalear", 1, "−1 de Iniciativa no próximo turno (−2 se você já agiu antes dele)."],
    ["Derrubar", 2, "O oponente fica Caído."],
    ["Desarmar", 2, "A arma voa tantos metros quanto seus sucessos. Ele pode gastar Força de Vontade para segurá-la. Falha dramática: quem perde a arma é você."],
    ["Amarração", 2, "As lâminas se travam, sem dano. Cada um diz uma fala; dá para tentar Intimidação, Persuasão ou Lábia contra Autocontrole."],
    ["Inutilizar", 2, "Num acerto no braço ou na perna: Braço ou Perna Inutilizada, seja qual for o Vigor."],
    ["Prender", 2, "Só armas perfurantes: capa, manga ou mão pregada numa superfície (Preso)."],
    ["Partir", 3, "Todo o dano vai para a arma do oponente. Se ela for mais dura, ou numa falha dramática, é a sua que sofre."],
    ["Garganta Cortada", 3, "Não fala, −2 nas rolagens Físicas, 1 de dano letal por turno até regenerar. Nunca decapita."]
  ];
  var CARTA = "background:#f4ecdc;border:2px solid #39424e;border-radius:6px;padding:0;font-family:Georgia,serif;color:#2a2218;max-width:230px;";
  function carta(titulo, custo, texto, quem) {
    return '<div style="' + CARTA + '"><div style="background:#39424e;color:#f4ecdc;padding:4px 8px;font-weight:bold;">' + esc(titulo) +
      '<span style="float:right;color:#e0a526;">' + custo + "</span></div>" +
      '<div style="padding:5px 8px;font-size:13px;">' + esc(texto) + "</div>" +
      (quem ? '<div style="padding:0 8px 5px;font-size:11px;font-style:italic;color:#6b5d4b;">' + esc(quem) + "</div>" : "") + "</div>";
  }
  function personagemDoJogador(msg) {
    var g = msg.selected && msg.selected[0] && getObj("graphic", msg.selected[0]._id);
    if (g && g.get("represents")) return getObj("character", g.get("represents"));
    return findObjs({ _type: "character" }).filter(function (c) {
      return String(c.get("controlledby") || "").split(",").indexOf(msg.playerid) >= 0;
    })[0];
  }
  function truques(msg) {
    var a = args(msg.content), suc = parseInt(a.suc, 10), c = personagemDoJogador(msg), quem = msg.who.replace(/ \(GM\)$/, "");
    var w = "/w \"" + quem + "\" ";
    if (a.jogar !== undefined) {
      var t = TRUQUES[parseInt(a.jogar, 10)];
      if (t) { sendChat(c ? "character|" + c.id : quem, "/direct " + carta(t[0], "●".repeat(t[1]), t[2], c ? c.get("name") : quem));
        anotar("truque", esc(c ? c.get("name") : quem) + ": " + t[0] + "."); }
      return;
    }
    if (a.estocada !== undefined && c) {
      var e = estocadas(c.id)[parseInt(a.estocada, 10)];
      if (e) { sendChat("character|" + c.id, "/direct " + carta(e.nome, e.nivel, e.texto, c.get("name") + " · " + e.estilo));
        anotar("truque", esc(c.get("name")) + ": " + esc(e.nome) + " (" + esc(e.estilo) + ")."); }
      return;
    }
    var exc = !isNaN(suc) && suc >= 5;
    var lista = TRUQUES.map(function (t, i) {
      var pode = isNaN(suc) || (t[1] === 1 ? suc >= 2 : exc && suc - 1 >= t[1]);
      return (pode ? botao(t[0] + " " + "●".repeat(t[1]), "!h25t --jogar " + i) : '<span style="color:#9a8c78;">' + esc(t[0]) + " " + "●".repeat(t[1]) + "</span>");
    }).join(" ");
    var est = c ? estocadas(c.id) : [];
    sendChat("H25", w + caixa("Truques" + (isNaN(suc) ? "" : " · " + suc + " sucesso(s)"),
      lista + "<br><i>O primeiro sucesso é o acerto; cada sucesso gasto é 1 de dano a menos. Truques de ●● e ●●● pedem sucesso excepcional (5+), salvo se o seu Estilo os conceder.</i>" +
      (est.length ? "<br><b>Do seu Estilo</b><br>" + est.map(function (e, i) { return botao(e.nome, "!h25t --estocada " + i); }).join(" ") : "")), null, { noarchive: true });
  }
  // manobras escritas na ficha (aba Aço, Estilos de Luta), uma por linha: "•• Nome (Tradução) — texto" ou "•• Nome"
  function estocadas(cid) {
    var res = [];
    linhas(cid, "estilos").forEach(function (l) {
      String(l.manobras || "").split(/\n/).forEach(function (ln) {
        var m = ln.match(/^\s*(•+)\s*([^:(]+?(?:\([^)]*\))?)\s*(?:[:.]\s*(.*))?$/);
        if (m && m[2].trim()) res.push({ estilo: l.nome || "Estilo", nivel: m[1], nome: m[2].trim(), texto: (m[3] || "Manobra do " + (l.nome || "Estilo") + ".").trim() });
      });
    });
    return res;
  }

  // ------------------------------------------------------------ recapitulação da sessão
  // A API não lê o histórico do chat: o registro começa quando o Narrador abre a sessão.
  function sess() { var s = st(); s.sessao = s.sessao || { aberta: false }; s.sessaoNumero = s.sessaoNumero || 0; return s.sessao; }
  function anotar(tipo, texto) {
    var x = sess(); if (!x.aberta) return;
    x.eventos.push({ tipo: tipo, texto: texto, hora: new Date().toISOString().slice(11, 16) });
  }
  function pontosXp(cid) { return num(cid, "batidas", 0) + 5 * num(cid, "xp", 0); }
  function jogadores() {
    return findObjs({ _type: "character" }).filter(function (c) {
      return String(c.get("controlledby") || "").split(",").some(function (x) { return x.trim() && x.trim() !== "all"; });
    });
  }
  var TIPOS = [["abertura", "A mesa"], ["duelo", "Duelos"], ["arrebatamento", "Arrebatamentos"], ["morte", "Mortes e retornos"],
    ["condicao", "Condições"], ["humanidade", "Humanidade"], ["exposicao", "Exposição"], ["relogio", "Relógios"], ["truque", "Truques jogados"],
    ["semente", "Sementes"], ["nota", "Notas do Narrador"], ["frase", "Frases da mesa"]];
  function sessao(a) {
    var s = st(), x = sess();
    if (a.abrir) {
      s.sessaoNumero += 1;
      st().sessao = x = { aberta: true, numero: s.sessaoNumero, titulo: a.abrir === true || a.abrir === "1" ? "" : a.abrir,
        data: new Date().toISOString().slice(0, 10), eventos: [], rolagens: {}, xpInicio: {} };
      jogadores().forEach(function (c) { x.xpInicio[c.id] = pontosXp(c.id); });
      todos("Sessão " + x.numero, "<i>Começa a sessão" + (x.titulo ? ": " + esc(x.titulo) : "") + ". Digitem <b>!h25nota</b> e uma frase para guardar um momento.</i>");
    }
    if (a.nota && x.aberta) anotar(a.privada ? "privada" : "nota", esc(a.nota));
    if (a.fechar && x.aberta) { fecharSessao(); return; }
    if (a.batida) { darBatida(); return; }
    gm("Sessão", x.aberta
      ? "Sessão <b>" + x.numero + "</b> aberta" + (x.titulo ? " (" + esc(x.titulo) + ")" : "") + ": " + x.eventos.length + " acontecimento(s), " +
        Object.keys(x.rolagens).reduce(function (n, k) { return n + x.rolagens[k]; }, 0) + " rolagem(ns) da ficha.<br>" +
        botao("Nota", "!h25gm sessao --nota ?{Nota para o resumo}") + botao("Nota só minha", "!h25gm sessao --privada 1 --nota ?{Nota só para o Narrador}") +
        botao("Encerrar e gerar o resumo", "!h25gm sessao --fechar 1")
      : "Nenhuma sessão aberta." + (s.sessaoNumero ? " Última: " + s.sessaoNumero + "." : "") + "<br>" +
        botao("Abrir sessão", "!h25gm sessao --abrir ?{Título da sessão (opcional)| }"));
  }
  function fecharSessao() {
    var x = sess(); x.aberta = false;
    var porTipo = {}; x.eventos.forEach(function (e) { (porTipo[e.tipo] = porTipo[e.tipo] || []).push(e); });
    var corpo = "<h1>Sessão " + x.numero + (x.titulo && x.titulo.trim() ? ": " + esc(x.titulo) : "") + "</h1><p><i>" + x.data + "</i></p>";
    TIPOS.forEach(function (t) {
      if (porTipo[t[0]]) corpo += "<h3>" + t[1] + "</h3><ul>" + porTipo[t[0]].map(function (e) { return "<li>" + e.texto + "</li>"; }).join("") + "</ul>";
    });
    var nomes = Object.keys(x.rolagens);
    if (nomes.length) corpo += "<h3>Rolagens</h3><p>" + nomes.sort().map(function (n) { return esc(n) + " " + x.rolagens[n]; }).join(" · ") + "</p>";
    var xp = jogadores().map(function (c) {
      var d = pontosXp(c.id) - (x.xpInicio[c.id] === undefined ? pontosXp(c.id) : x.xpInicio[c.id]);
      return d > 0 ? esc(c.get("name")) + " +" + d + " Batida(s)" : null;
    }).filter(Boolean);
    if (xp.length) corpo += "<h3>Batidas ganhas</h3><p>" + xp.join(" · ") + "</p>";
    var priv = (porTipo.privada || []).map(function (e) { return "<li>" + e.texto + "</li>"; }).join("");
    var h = createObj("handout", { name: "H25 · Sessão " + x.numero + (x.titulo && x.titulo.trim() ? ": " + x.titulo : ""), inplayerjournals: "all", archived: false });
    h.set("notes", corpo);
    if (priv) h.set("gmnotes", "<h3>Notas só do Narrador</h3><ul>" + priv + "</ul>");
    gm("Sessão " + x.numero + " encerrada", "O resumo está no handout <b>" + esc(h.get("name")) + "</b>, visível a todos" +
      (priv ? " (suas notas privadas ficaram nas notas do Narrador)" : "") + ".<br>" +
      botao("+1 Batida de fim de sessão para quem jogou", "!h25gm sessao --batida 1"));
  }
  function darBatida() {
    var nomes = jogadores().map(function (c) { setAttr(c.id, "batidas", num(c.id, "batidas", 0) + 1); return esc(c.get("name")); });
    gm("Batidas", nomes.length ? "+1 Batida: " + nomes.join(", ") + ". A ficha converte 5 Batidas em 1 de Experiência quando é aberta." : "Nenhum personagem com jogador dono.");
  }

  // ------------------------------------------------------------ paredes e portas dos mapas
  // Coordenadas em quadrados (70 px), traçadas sobre a arte pintada de Quickstart/maps/art/. Retângulos bloqueiam a visão
  // pelo perímetro; "portas" viram objetos de porta (fechadas) quando a API aceita, senão parede.
  function ret(x, y, w, h) { return [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]]; }
  function juntar() { return [].concat.apply([], arguments); }
  var MAPAS = {
    "1_becos_de_alfama": { titulo: "Becos de Alfama", w: 22, h: 16, luz: 0.45,
      paredes: [[5, 0, 5, 6.3], [5, 8.7, 5, 12.3], [5, 12.3, 9, 12.3], [9, 12.3, 9, 16],
        [9.5, 0, 9.5, 2.4], [9.5, 2.4, 11, 2.4], [12.2, 2.4, 16.9, 2.4], [16.9, 2.4, 16.9, 12.2]],
      portas: [[5, 6.3, 5, 8.7], [11, 2.4, 12.2, 2.4]] },
    "2_sala_de_leitura_do_arquivo": { titulo: "Sala de leitura do Arquivo Ultramarino", w: 22, h: 16, luz: 1,
      paredes: juntar([[1.5, 1, 20.8, 1], [20.8, 1, 20.8, 6.5], [20.8, 9.5, 20.8, 15], [20.8, 15, 1.5, 15], [1.5, 15, 1.5, 1]],
        ret(17.5, 11.7, 1.1, 1.2)),
      portas: [[20.8, 6.5, 20.8, 8], [20.8, 8, 20.8, 9.5]] },
    "3_deposito_torre_do_tombo": { titulo: "Depósito da Torre do Tombo", w: 24, h: 18, luz: 0.3,
      paredes: (function () {
        var p = [[1, 1.5, 22.5, 1.5], [22.5, 1.5, 22.5, 16.8], [22.5, 16.8, 12.7, 16.8], [10.9, 16.8, 1, 16.8], [1, 16.8, 1, 12.8], [1, 11, 1, 1.5]];
        [[2.5, 1.7], [5, 1.6], [7.4, 1.5], [10, 1.6], [12.6, 1.4], [15, 1.6], [17.4, 1.8], [20, 1.6]].forEach(function (e) { p = p.concat(ret(e[0], 2.8, e[1], 8.4)); });
        return p;
      }()),
      portas: [[10.9, 16.8, 12.7, 16.8], [1, 11, 1, 12.8]] },
    "4_armazem_de_marvila": { titulo: "Armazém de Marvila", w: 30, h: 20, luz: 0.25,
      paredes: juntar([[2, 1, 27.6, 1], [27.6, 1, 27.6, 9], [27.6, 10.5, 27.6, 15.6], [27.6, 15.6, 20.5, 15.6], [16.5, 15.6, 15, 15.6],
        [11, 15.6, 2, 15.6], [2, 15.6, 2, 1]],
        ret(10, 12.5, 0.7, 0.7), ret(19.2, 12.5, 0.7, 0.7), ret(9.9, 5.6, 0.5, 0.8), ret(19.4, 5.6, 0.5, 0.8), ret(3, 5.8, 2.8, 2.2)),
      portas: [[11, 15.6, 15, 15.6], [16.5, 15.6, 20.5, 15.6], [27.6, 9, 27.6, 10.5]] }
  };
  // Mapas de outros módulos (por exemplo Beirute 1975) entram por H25_MAPAS_EXTRA, lido na hora do comando.
  function todosMapas() {
    var r = {}, k, extra = (typeof H25_MAPAS_EXTRA !== "undefined" && H25_MAPAS_EXTRA) || {};
    for (k in MAPAS) r[k] = MAPAS[k];
    for (k in extra) r[k] = extra[k];
    return r;
  }
  function paginaAtual(msg) {
    var g = msg.selected && msg.selected[0] && getObj("graphic", msg.selected[0]._id);
    return g ? getObj("page", g.get("pageid")) : getObj("page", Campaign().get("playerpageid"));
  }
  function segmento(pg, x1, y1, x2, y2, camada) {
    var Q = 70, mx = Math.min(x1, x2), my = Math.min(y1, y2);
    return createObj("path", { _pageid: pg.id, layer: camada || "walls", stroke: "#ff0000", stroke_width: 5, fill: "transparent",
      left: (x1 + x2) / 2 * Q, top: (y1 + y2) / 2 * Q, width: Math.abs(x2 - x1) * Q, height: Math.abs(y2 - y1) * Q,
      path: JSON.stringify([["M", (x1 - mx) * Q, (y1 - my) * Q], ["L", (x2 - mx) * Q, (y2 - my) * Q]]) });
  }
  function porta(pg, x1, y1, x2, y2) {
    var Q = 70;
    try {
      // o objeto de porta guarda os dois puxadores relativos ao centro; y cresce para cima nesse objeto
      return createObj("door", { _pageid: pg.id, x: (x1 + x2) / 2 * Q, y: -(y1 + y2) / 2 * Q, isOpen: false, isLocked: false, isSecret: false,
        path: { handle0: { x: (x1 - (x1 + x2) / 2) * Q, y: -(y1 - (y1 + y2) / 2) * Q }, handle1: { x: (x2 - (x1 + x2) / 2) * Q, y: -(y2 - (y1 + y2) / 2) * Q } } });
    } catch (e) { return null; }
  }
  function paredes(a, msg) {
    var s = st(); s.paredes = s.paredes || {};
    var pg = paginaAtual(msg);
    if (!a.mapa) {
      gm("Iluminação dinâmica", "Monta paredes e portas do mapa na página " + (pg ? "<b>" + esc(pg.get("name")) + "</b>" : "dos jogadores") +
        " (ou na do token selecionado), ajusta o tamanho e liga a iluminação.<br>" +
        Object.keys(todosMapas()).map(function (k) { return botao(todosMapas()[k].titulo, "!h25gm paredes --mapa " + k) + " " +
          botao("portas como parede", "!h25gm paredes --mapa " + k + " --portas parede"); }).join("<br>") +
        "<br>" + botao("Apagar as paredes desta página", "!h25gm paredes --mapa apagar"));
      return;
    }
    if (!pg) { gm("Iluminação dinâmica", "Não achei a página: selecione um token nela."); return; }
    (s.paredes[pg.id] || []).forEach(function (id) { var o = getObj("path", id) || getObj("door", id); if (o) o.remove(); });
    s.paredes[pg.id] = [];
    if (a.mapa === "apagar") { gm("Iluminação dinâmica", "Paredes e portas desta página removidas."); return; }
    var m = todosMapas()[a.mapa]; if (!m) { gm("Iluminação dinâmica", "Mapa desconhecido: " + esc(a.mapa)); return; }
    var ids = s.paredes[pg.id], semPorta = 0;
    m.paredes.forEach(function (sg) { ids.push(segmento(pg, sg[0], sg[1], sg[2], sg[3]).id); });
    m.portas.forEach(function (sg) {
      var d = a.portas === "parede" ? null : porta(pg, sg[0], sg[1], sg[2], sg[3]);
      if (d) ids.push(d.id); else { semPorta++; ids.push(segmento(pg, sg[0], sg[1], sg[2], sg[3]).id); }
    });
    pg.set({ width: m.w, height: m.h, dynamic_lighting_enabled: true, explorer_mode: "basic",
      daylight_mode_enabled: m.luz > 0, daylightModeOpacity: m.luz });
    if (m.grade) pg.set({ grid_type: m.grade });
    gm("Iluminação dinâmica: " + esc(m.titulo), m.paredes.length + " paredes e " + m.portas.length + " porta(s) " +
      (semPorta ? "(" + semPorta + " como parede: a API deste jogo não cria portas) " : "") + "na página <b>" + esc(pg.get("name")) +
      "</b>, ajustada para " + m.w + " × " + m.h + ". Luz ambiente " + Math.round(m.luz * 100) + "%.<br>" +
      "<i>Ligue os tokens (botão Ligar tokens) para dar visão aos personagens dos jogadores. Se as portas aparecerem fora do lugar, refaça com 'portas como parede'.</i>");
  }

  // ------------------------------------------------------------ chat
  on("chat:message", function (msg) {
    if (msg.type !== "api" || !/^!h25gm\b/.test(msg.content)) return;
    if (!playerIsGM(msg.playerid)) { sendChat("H25", "/w \"" + msg.who + "\" As ferramentas do Narrador são só para o Narrador."); return; }
    var cmd = (msg.content.split(/\s+/)[1] || "").toLowerCase(), a = args(msg.content), s = st();
    try {
      switch (cmd) {
        case "duelo": duelo(a); break;
        case "fimduelo": fimDuelo(); break;
        case "arrebatamento": arrebatamento(a); break;
        case "pnj": pnj(a, msg); break;
        case "tokens": tokens(msg); break;
        case "listas": listas(); break;
        case "add": if (s[a.lista] && a.texto) s[a.lista].push(a.texto); listas(); break;
        case "del": if (s[a.lista]) s[a.lista].splice(parseInt(a.i, 10), 1); listas(); break;
        case "virada": virada(); break;
        case "aventura": aventura(); break;
        case "imortal": imortal(a); break;
        case "flashback": flashback(); break;
        case "relogios": relogios(!!a.publico); break;
        case "rel": rel(a); break;
        case "exposicao": exposicao(a); break;
        case "sementes": sementes(); break;
        case "sem": sem(a); break;
        case "diarios": diarios(); break;
        case "linha": linha(a); break;
        case "trilha": trilha(a); break;
        case "marcadores": marcadoresMenu(a); break;
        case "legenda": legendaMarcadores(); break;
        case "fx": fxTeste(msg); break;
        case "sessao": sessao(a); break;
        case "paredes": paredes(a, msg); break;
        default: menu();
      }
    } catch (e) { gm("Erro", esc(e.message)); log("H25 narrador: " + e.stack); }
  });

  // cartas de Truques: qualquer jogador
  on("chat:message", function (msg) {
    if (msg.type !== "api" || !/^!h25t\b/.test(msg.content)) return;
    try { truques(msg); } catch (e) { log("H25 truques: " + e.stack); }
  });
  // registro da sessão: rolagens da ficha e frases da mesa
  on("chat:message", function (msg) {
    var x = sess(); if (!x.aberta) return;
    if (msg.rolltemplate === "h25") {
      var nome = (String(msg.content).match(/\{\{name=([^}]*)\}\}/) || [])[1] || msg.who;
      if (nome) x.rolagens[nome] = (x.rolagens[nome] || 0) + 1;
    }
    if (msg.type === "api" && /^!h25nota\b/.test(msg.content)) {
      var frase = msg.content.replace(/^!h25nota\s*/, "").trim();
      if (frase) { anotar("frase", "<b>" + esc(msg.who.replace(/ \(GM\)$/, "")) + "</b>: " + esc(frase)); sendChat("H25", "/w \"" + msg.who.replace(/ \(GM\)$/, "") + "\" Guardado no resumo da sessão.", null, { noarchive: true }); }
    }
  });
  on("change:attribute", function (obj, prev) {
    if (!sess().aberta) return;
    var n = String(obj.get("name") || ""), c = getObj("character", obj.get("_characterid")), quem = c ? esc(c.get("name")) : "?";
    var antes = prev && prev.current, agora = obj.get("current");
    if (/^repeating_condicoes_.+_nome$/.test(n) && agora && agora !== antes) anotar("condicao", quem + " recebe a Condição <b>" + esc(agora) + "</b>.");
    if (n === "humanidade" && antes !== undefined && String(antes) !== String(agora)) anotar("humanidade", quem + ": Humanidade de " + antes + " para " + agora + ".");
    if (n === "vit_restante" && String(agora) === "0" && String(antes) !== "0") anotar("morte", quem + " cai (Vitalidade zerada).");
    if (n === "vit_restante" && String(antes) === "0" && String(agora) !== "0") anotar("morte", quem + " volta.");
  });
  on("destroy:attribute", function (obj) {
    if (!sess().aberta) return;
    if (/^repeating_condicoes_.+_nome$/.test(String(obj.get("name") || ""))) {
      var c = getObj("character", obj.get("_characterid")); anotar("condicao", (c ? esc(c.get("name")) : "?") + " resolve <b>" + esc(obj.get("current")) + "</b>.");
    }
  });

  // marcadores seguem a ficha
  on("change:attribute", function (obj) {
    var n = String(obj.get("name") || "");
    if (/^st_|^em_duelo$|^agitacao$|^quickening$|^repeating_condicoes_/.test(n)) sincronizar(obj.get("_characterid"));
  });
  on("destroy:attribute", function (obj) { if (/^repeating_condicoes_/.test(String(obj.get("name") || ""))) sincronizar(obj.get("_characterid")); });
  on("change:graphic:represents", function (g) { if (g.get("represents")) sincronizar(g.get("represents")); });

  on("ready", function () { st(); trilhas(); marcas(); log("H25 narrador pronto. Digite !h25gm"); });
  return { T: T, rolar: rolar, args: args };
}());
if (typeof module !== "undefined") module.exports = H25Narrador;
