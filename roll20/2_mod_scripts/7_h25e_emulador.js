// =====================================================================
// H25E · Emulador de Narrador para Highlander H25 (Edição de Crônicas)
// Mod (API) script para Roll20 Pro. Precisa de h25e_dados.js (gerado do manuscrito) colado antes.
// Funciona com a ficha H25 (lê atributos, Defesa e Vitalidade), mas não depende dela.
//
// Todos os comandos são abertos a todos os jogadores: não há Narrador.
// Digite !emu para o menu.
// =====================================================================
/* global on, sendChat, findObjs, createObj, getObj, log, state, randomInteger, H25E_DADOS */
var H25E = H25E || (function () {
  "use strict";

  var D = (typeof H25E_DADOS !== "undefined") ? H25E_DADOS : null;
  var VERSAO = "1.0";
  var CHANCES = [["quase_impossivel", "Quase impossível", 0], ["improvavel", "Improvável", 1], ["equilibrado", "Equilibrado", 2],
    ["provavel", "Provável", 3], ["muito_provavel", "Muito provável", 5], ["quase_certo", "Quase certo", 7]];
  var PULSO = { calmo: [1, 1], agitado: [2, 1], febre: [3, 2] };
  var NIVEIS = {
    capanga: { nome: "Capanga", ataque: 4, defesa: 1, vit: 5, fdv: 0 },
    profissional: { nome: "Profissional", ataque: 6, defesa: 2, vit: 7, fdv: 2 },
    vilao: { nome: "Vilão", ataque: 8, defesa: 3, vit: 9, fdv: 4 },
    nemesis: { nome: "Nêmesis", ataque: 10, defesa: 4, vit: 11, fdv: 6 }
  };
  var BRIO = { selvagem: 3, agressivo: 2, classico: 1, trapaceiro: 0, paciente: -1 };
  var PERFIL_NOME = { agressivo: "Agressivo", classico: "Clássico", paciente: "Paciente", trapaceiro: "Trapaceiro", selvagem: "Selvagem" };
  var POSTURA_PERFIL = { "Caçador de cabeças": "agressivo", "Vingador": "agressivo", "Mercenário": "trapaceiro", "Político": "trapaceiro",
    "Cauteloso": "paciente", "Recluso": "paciente", "Cansado": "paciente", "Mestre": "classico", "Herói": "classico", "Louco": "selvagem" };
  var NOME_ATTR = { inteligencia: "Inteligência", raciocinio: "Raciocínio", determinacao: "Determinação", forca: "Força", destreza: "Destreza",
    vigor: "Vigor", presenca: "Presença", manipulacao: "Manipulação", autocontrole: "Autocontrole", erudicao: "Erudição", oficios: "Ofícios",
    investigacao: "Investigação", ocultismo: "Ocultismo", politica: "Política", ciencias: "Ciências", esportes: "Esportes", armas_brancas: "Armas Brancas",
    empatia: "Empatia", intimidacao: "Intimidação", persuasao: "Persuasão", socializacao: "Socialização", manha: "Manha", labia: "Lábia" };

  // ------------------------------------------------------------ estado
  function st() {
    var s = state.H25E = state.H25E || {};
    s.v = VERSAO;
    s.roda = s.roda || []; s.guardiao = s.guardiao || "";
    if (s.tensao === undefined) s.tensao = 2;
    s.pulso = s.pulso || "agitado";
    s.exposicao = s.exposicao || 0;
    s.fios = s.fios || []; s.elenco = s.elenco || [];
    s.cena = s.cena || { aberta: false, n: 0, extra: false };
    s.registro = s.registro || []; s.sessao = s.sessao || 1;
    return s;
  }
  function av() { return st().aventura; }
  function mod() { var a = av(); return a && D ? D.modulos[a.mod] : null; }

  // ------------------------------------------------------------ saída
  function esc(t) { return String(t === undefined ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  var CX = "background:#f4ecdc;border:1px solid #b9a47f;border-left:4px solid #6b2a1e;padding:4px 7px;font-family:Georgia,serif;color:#2a2218;";
  var TT = "background:#6b2a1e;color:#f4ecdc;margin:-4px -7px 4px;padding:3px 7px;font-weight:bold;";
  var BT = "background:#39424e;color:#f4ecdc;border:0;padding:1px 6px;margin:1px;display:inline-block;font-size:12px;";
  var SUB = "color:#6b5a40;font-size:11px;";
  function botao(rotulo, cmd) { return '<a style="' + BT + '" href="!emu ' + cmd + '">' + rotulo + "</a>"; }
  function caixa(titulo, corpo) { return '<div style="' + CX + '"><div style="' + TT + '">' + titulo + "</div>" + corpo + "</div>"; }
  function todos(titulo, corpo) { sendChat("Emulador", "/direct " + caixa(titulo, corpo)); }
  function para(quem, titulo, corpo) { sendChat("Emulador", '/w "' + String(quem).replace(/"/g, "") + '" ' + caixa(titulo, corpo), null, { noarchive: true }); }
  function nota(t) { return '<div style="' + SUB + '">' + t + "</div>"; }
  function anotar(t) { var s = st(); s.registro.push("[" + (s.cena.n || 0) + "] " + t.replace(/<[^>]+>/g, "")); if (s.registro.length > 300) s.registro.shift(); }

  // ------------------------------------------------------------ dados
  function d(n) { return randomInteger(n); }
  function rolar(n) {
    // parada do H25: 8+ é sucesso, 10 de novo; parada 0 ou menos vira dado de sorte (só 10; 1 é falha dramática)
    var dados = [], s = 0;
    if (n <= 0) { var v = d(10); return { sucessos: v === 10 ? 1 : 0, dramatica: v === 1, dados: [v], sorte: true, tem7: v === 7 }; }
    for (var i = 0; i < n; i++) {
      var x = d(10); dados.push(x); if (x >= 8) s++;
      while (x === 10) { x = d(10); dados.push(x); if (x >= 8) s++; }
    }
    return { sucessos: s, dramatica: false, dados: dados, sorte: false, tem7: dados.indexOf(7) >= 0 };
  }
  function fmt(r) { return r.dados.map(function (x) { return x >= 8 ? "<b>" + x + "</b>" : x; }).join(" ") + (r.sorte ? " (dado de sorte)" : ""); }
  function naTabela(tab, v) {
    for (var i = 0; i < tab.length; i++) if (tab[i][0] !== null && v >= tab[i][0] && v <= tab[i][1]) return tab[i];
    return null;
  }
  function rolarTab(nome, faces) { var v = d(faces), l = naTabela(D.tabelas[nome], v); return { v: v, l: l || [v, v, "?"] }; }
  function sortearPeso(lista) {
    var ativos = lista.filter(function (x) { return x.peso > 0; }), tot = 0;
    ativos.forEach(function (x) { tot += x.peso; });
    if (!tot) return null;
    var r = d(tot);
    for (var i = 0; i < ativos.length; i++) { r -= ativos[i].peso; if (r <= 0) return ativos[i]; }
    return ativos[ativos.length - 1];
  }
  function args(conteudo) {
    var o = {};
    conteudo.split(/\s+--/).slice(1).forEach(function (p) {
      var i = p.indexOf(" "); var k = i < 0 ? p : p.slice(0, i); o[k.trim()] = i < 0 ? true : p.slice(i + 1).trim().replace(/^"|"$/g, "");
    });
    return o;
  }
  function inteiro(v, p) { var n = parseInt(v, 10); return isNaN(n) ? p : n; }

  // ------------------------------------------------------------ ficha
  function personagem(id) {
    if (!id) return null;
    var g = getObj("graphic", id);
    if (g && g.get("represents")) return getObj("character", g.get("represents"));
    return getObj("character", id);
  }
  function attr(cid, nome, padrao) {
    var o = findObjs({ _type: "attribute", _characterid: cid, name: nome })[0];
    return o ? o.get("current") : padrao;
  }
  function attrN(cid, nome, padrao) { var v = parseInt(attr(cid, nome, ""), 10); return isNaN(v) ? padrao : v; }
  function paradaDaFicha(cid, expr, mod) {
    var partes = String(expr || "").split("+").map(function (x) { return x.trim(); }).filter(Boolean), n = 0, txt = [];
    partes.forEach(function (p) { var v = attrN(cid, p, 0); n += v; txt.push((NOME_ATTR[p] || p) + " " + v); });
    var pen = attrN(cid, "pen_ferimento", 0); if (pen < 0) { n += pen; txt.push("ferimentos " + pen); }
    var t = txt.join(" + ");
    if (mod) { n += mod; t += (mod > 0 ? " + " + mod : " − " + (-mod)); }
    return { n: n, txt: t.replace(/\+ -/g, "− ") };
  }
  function parada(a, msg) {
    // --dados N, ou --quem <token/personagem> --parada a+b [--mod n]
    var m = inteiro(a.mod, 0);
    if (a.dados !== undefined && a.dados !== true && a.dados !== "") return { n: inteiro(a.dados, 0) + m, txt: a.dados + (m ? (m > 0 ? " + " + m : " − " + (-m)) : "") + " dados", quem: msg.who };
    var c = personagem(a.quem) || personagem(msg.selected && msg.selected[0] && msg.selected[0]._id);
    if (!c) return null;
    var p = paradaDaFicha(c.id, a.parada, m); p.quem = c.get("name"); return p;
  }

  // ------------------------------------------------------------ a Roda
  function naRoda(quem) {
    var s = st(), q = String(quem || "").replace(/ \(GM\)$/, "").toLowerCase();
    for (var i = 0; i < s.roda.length; i++) if (s.roda[i].toLowerCase() === q) return i;
    return -1;
  }
  function proximo(quem) { var s = st(), i = naRoda(quem); return s.roda.length ? s.roda[(i < 0 ? 0 : i + 1) % s.roda.length] : "o próximo na Roda"; }
  function anterior(quem) { var s = st(), i = naRoda(quem); return s.roda.length ? s.roda[(i <= 0 ? s.roda.length : i) - 1] : "o anterior na Roda"; }

  function mesa(a) {
    var s = st();
    if (a.roda) s.roda = a.roda.split(",").map(function (x) { return x.trim(); }).filter(Boolean);
    if (a.guardiao) s.guardiao = a.guardiao;
    if (a.pulso && PULSO[a.pulso]) { s.pulso = a.pulso; s.tensao = Math.max(s.tensao, PULSO[a.pulso][1]); }
    var corpo = "<b>Roda:</b> " + (s.roda.length ? s.roda.map(function (n, i) { return (i + 1) + ". " + esc(n); }).join(" → ") + " → (volta)" : "<i>não definida</i>") +
      "<br><b>Guardião:</b> " + (esc(s.guardiao) || "<i>não definido</i>") + "<br><b>Pulso:</b> " + s.pulso + " · <b>Tensão:</b> " + s.tensao +
      " · <b>Exposição:</b> " + s.exposicao + "<br>" + botao("Definir a Roda", "mesa --roda ?{Nomes dos jogadores, na ordem, separados por vírgula}") +
      botao("Guardião", "mesa --guardiao ?{Quem é o Guardião?}") + botao("Pulso", "mesa --pulso ?{Pulso|Calmo,calmo|Agitado,agitado|Febre,febre}");
    todos("A mesa", corpo + nota("Use os nomes que aparecem no chat do Roll20: é assim que o script sabe quem é o próximo e o anterior."));
    publicarMesa();
  }

  // ------------------------------------------------------------ oráculo
  function encontro() {
    var n = st().tensao, dd = [];
    for (var i = 0; i < n; i++) dd.push(d(10));
    return { dados: dd, piora: dd.indexOf(1) >= 0, eventos: dd.filter(function (x) { return x === 10; }).length };
  }
  var GRAUS = ["Não, e…", "Não", "Não, mas…", "Sim, mas…", "Sim", "Sim, e…"];
  function oraculo(a, msg) {
    var ch = CHANCES.filter(function (c) { return c[0] === a.chance; })[0] || CHANCES[2];
    var r = rolar(ch[2] || 0), g;
    if (ch[2] === 0) g = r.dados[0] === 10 ? 4 : (r.dados[0] === 7 ? 2 : 1);
    else g = r.sucessos >= 3 ? 5 : (r.sucessos >= 1 ? 4 : (r.tem7 ? 2 : 1));
    var e = encontro(), base = GRAUS[g];
    if (e.piora) g = g === 4 ? 3 : (g === 5 ? 4 : (g === 2 ? 1 : (g === 1 ? 0 : g)));
    var corpo = (a.pergunta ? "<i>" + esc(a.pergunta) + "</i><br>" : "") + "<b>" + ch[1] + "</b>: " + fmt(r) +
      "<br>Encontro (Tensão " + st().tensao + "): " + (e.dados.length ? e.dados.map(function (x) { return x === 1 || x === 10 ? "<b>" + x + "</b>" : x; }).join(" ") : "—") +
      '<div style="font-size:18px;margin:4px 0"><b>' + GRAUS[g] + "</b></div>" + (e.piora ? nota("O 1 do Encontro piorou a resposta (era " + base + ").") : "") +
      nota("Quem perguntou (" + esc(msg.who) + ") interpreta; a mesa veta.");
    todos("Oráculo", corpo);
    anotar("Oráculo: " + (a.pergunta || "") + " → " + GRAUS[g]);
    if (e.eventos) evento({ foco: e.eventos >= 2 ? 9 : undefined }, msg);
  }

  // ------------------------------------------------------------ palavras, eventos, geradores
  function palavras(tipo) {
    if (tipo === "descritor") return rolarTab("descritor", 20).l[2];
    return rolarTab("acao", 20).l[2] + " + " + rolarTab("tema", 20).l[2];
  }
  function mundoMortalGuerra() {
    var a = av(), m = mod();
    if (!a || !a.guerra || !m.periodos) return null;
    var p = m.periodos[Math.min(a.guerra.periodo, m.periodos.length - 1)], txt = p[5] || "", v = d(10), achou = null;
    txt.replace(/(\d+)(?:–(\d+))? ([^;]+)/g, function (x, i, f, t) { if (v >= +i && v <= +(f || i)) achou = t.trim(); });
    return achou ? "(guerra, " + v + ") " + achou : null;
  }
  function evento(a, msg) {
    var s = st(), f = inteiro(a.foco, 0) || d(10), linha = naTabela(D.tabelas.eventos, f), extra = "", alvo = null;
    if (f === 1 || f === 2) { alvo = sortearPeso(s.fios); extra = alvo ? "Fio: <b>" + esc(alvo.t) + "</b>" : "Lista de Fios vazia: criem um Fio novo."; if (alvo) alvo.andou = true; }
    if (f === 3) { var pes = s.fios.filter(function (x) { return x.pessoal && x.peso > 0; }); alvo = pes.length ? pes[d(pes.length) - 1] : null; extra = alvo ? "Fio pessoal: <b>" + esc(alvo.t) + "</b>" : "Sorteiem um personagem."; if (alvo) alvo.andou = true; }
    if (f === 4 || f === 5) { alvo = sortearPeso(s.elenco); extra = alvo && (f === 4 || d(2) === 1) ? "Elenco: <b>" + esc(alvo.t) + "</b>" : "Alguém novo: " + botao("Gerar mortal", "gerar --o mortal") + botao("Gerar imortal", "gerar --o imortal"); if (alvo) alvo.andou = true; }
    var foco8comoMortal = f === 8 && s.exposicao <= 1;
    if (f === 6 || foco8comoMortal) extra += (extra ? "<br>" : "") + "Mundo mortal: " + esc(mundoMortalGuerra() || rolarTab("mundo_mortal", 10).l[2]) + (s.exposicao >= 3 ? " <i>(Exposição 3+: é sobre o grupo)</i>" : "");
    if (f === 7) extra = "Observadores: " + esc(rolarTab("observadores", 10).l[2]);
    if (f === 8 && !foco8comoMortal) extra = "Caçadores: " + esc(rolarTab("cacadores", 10).l[2]);
    if (f === 9) extra = "Todos os imortais em cena sentem o Pressentimento. " + botao("Imortal novo", "gerar --o imortal");
    if (f === 10) extra = "Um eco do passado. " + botao("Montar flashback", "gerar --o flashback");
    var corpo = "<b>" + f + ". " + (linha ? linha[2] : "") + "</b><br>" + (linha ? nota(linha[3]) : "") + (extra ? extra + "<br>" : "") +
      "Palavras: <b>" + esc(palavras()) + "</b>" + nota("Quem rolou interpreta; a mesa veta.");
    todos("Evento", corpo);
    var A0 = av();
    if (A0) {
      var M0 = mod();
      if ((f === 1 || f === 2) && alvo && alvo.q === M0.perguntas[0].id) relogioMudar(1, false, "Evento no Fio principal da aventura");
      if (A0.mod === "lisboa" && f === 7 && !A0.revelado.informante) relogioMudar(1, false, "Os Observadores: o informante passou mais um endereço");
      if (A0.guerra && A0.guerra.ano && f === 4 && alvo && /Tariq|Volkov|Nadia/.test(alvo.t)) colheitaMudar(1, "Alguém age: " + alvo.t);
    }
    anotar("Evento " + f + " " + (linha ? linha[2] : "") + (alvo ? " (" + alvo.t + ")" : ""));
    gatilhosEvento(f);
    if (f === 9 && a.tensao !== false) { /* nada automático: o Jogo se aproxima não muda a Tensão */ }
    publicarMesa();
  }
  function gerar(a) {
    var o = a.o || "mortal", t = "", corpo = "";
    if (o === "palavras") { t = "Palavras do Oráculo"; corpo = "<b>" + esc(palavras()) + "</b><br>Descritor: " + esc(palavras("descritor")); }
    else if (o === "complicacao") { var c = rolarTab("complicacoes", 20); t = "Complicação"; corpo = "<b>" + c.v + ". " + esc(c.l[2]) + "</b>" + nota(esc(c.l[3])); }
    else if (o === "mortal") {
      t = "Mortal"; var nv = rolarTab("nivel_mortal", 10);
      corpo = "<b>Nível:</b> " + esc(nv.l[2]) + "<br><b>Ocupação:</b> " + esc(rolarTab("ocupacao", 20).l[2]) + "<br><b>Postura:</b> " + esc(rolarTab("postura", 10).l[2]) +
        "<br><b>Esconde:</b> " + esc(rolarTab("esconde", 10).l[2]) + "<br><b>Perfil de luta:</b> " + PERFIL_NOME[perfilMortal()];
    } else if (o === "imortal") {
      t = "Imortal"; var na = rolarTab("nascido", 10), nivel = na.v >= 9 ? "Profissional" : (na.v <= 4 ? "Vilão" : (d(10) <= 6 ? "Profissional" : "Vilão"));
      var pj = rolarTab("postura_jogo", 10), es = rolarTab("estilo", 10);
      corpo = "<b>Nascido em:</b> " + esc(na.l[2]) + " <i>(" + esc(na.l[3]) + ")</i><br><b>Nível:</b> " + nivel + "<br><b>Primeira morte:</b> " + esc(rolarTab("primeira_morte", 10).l[2]) +
        "<br><b>Estilo:</b> " + esc(es.l[2]) + " (" + esc(es.l[3]) + ")<br><b>Postura diante do Jogo:</b> " + esc(pj.l[2]) + " — " + esc(pj.l[3]) +
        "<br><b>Quer agora:</b> " + esc(rolarTab("desejo", 10).l[2]) + "<br><b>Perfil de luta:</b> " + PERFIL_NOME[POSTURA_PERFIL[pj.l[2]] || "classico"] +
        nota("O Nêmesis nunca sai no sorteio (Capítulo II).");
    } else if (o === "lugar") { t = "Lugar"; corpo = "<b>" + esc(rolarTab("lugares", 20).l[2]) + "</b>, " + esc(palavras("descritor")).toLowerCase(); }
    else if (o === "arena") {
      t = "Arena"; var cab = ["Vantagem", "Penalidade", "Perigo", "Relógio"];
      corpo = cab.map(function (c, i) { return "<b>" + c + ":</b> " + esc(naTabela(D.tabelas.arenas, d(10))[2 + i]); }).join("<br>");
    } else if (o === "flashback") {
      t = "Flashback"; corpo = "<b>Quando:</b> " + esc(rolarTab("fb_quando", 10).l[2]) + "<br><b>Situação:</b> " + esc(rolarTab("fb_situacao", 10).l[2]) +
        "<br><b>A ponte:</b> " + esc(rolarTab("fb_ponte", 10).l[2]) + nota("Sem dados do Encontro no passado. O flashback acrescenta, nunca contradiz.");
    } else if (o === "mundo") { t = "O mundo mortal"; corpo = esc(mundoMortalGuerra() || rolarTab("mundo_mortal", 10).l[2]); }
    else if (o === "observadores") { t = "Observadores"; corpo = esc(rolarTab("observadores", 10).l[2]); }
    else if (o === "cacadores") { t = "Caçadores"; corpo = esc(rolarTab("cacadores", 10).l[2]); }
    else { t = "Geradores"; corpo = "Opções: mortal, imortal, lugar, arena, flashback, palavras, complicacao, mundo, observadores, cacadores."; }
    todos(t, corpo);
  }
  function perfilMortal() { var v = d(10); return v <= 4 ? "selvagem" : (v <= 7 ? "agressivo" : (v <= 9 ? "trapaceiro" : "paciente")); }

  function complicacao(a, msg) {
    var s = st(), v = d(10), sim = v <= s.tensao;
    var corpo = "d10 = " + v + " contra a Tensão " + s.tensao + ": <b>" + (sim ? "Complicação 1" : "sem Complicação") + "</b>";
    if (sim) { var c = rolarTab("complicacoes", 20); corpo += "<br>Sugestão: " + esc(c.l[2]) + nota(esc(c.l[3])); }
    corpo += nota("Anuncia: " + esc(proximo(a.quem || msg.who)) + " (o próximo na Roda depois de quem rola).");
    todos("Complicação?", corpo);
  }

  // ------------------------------------------------------------ Tensão, Exposição, cenas
  function mudarTensao(n, porque) {
    var s = st(), min = (PULSO[s.pulso] || [2, 1])[1], antes = s.tensao;
    s.tensao = Math.max(min, Math.min(5, s.tensao + n));
    return antes !== s.tensao ? "Tensão " + antes + " → <b>" + s.tensao + "</b>" + (porque ? " (" + porque + ")" : "") : "Tensão fica em " + s.tensao;
  }
  function tensao(a) {
    var s = st(), t;
    if (/^=/.test(a.mudar || "")) { s.tensao = Math.max(1, Math.min(5, inteiro(a.mudar.slice(1), s.tensao))); t = "Tensão = <b>" + s.tensao + "</b>"; }
    else t = mudarTensao(inteiro(a.mudar, 0));
    todos("Tensão", t); publicarMesa();
  }
  function exposicao(a) {
    var s = st(), n = inteiro(a.mudar, 0), antes = s.exposicao, t;
    s.exposicao = Math.max(0, Math.min(5, s.exposicao + n));
    t = "Exposição " + antes + " → <b>" + s.exposicao + "</b>";
    if (s.exposicao > antes && !s.cena.extra) { s.cena.extra = true; t += "<br>" + mudarTensao(1, "a Exposição subiu"); }
    todos("Exposição", t); anotar(t); publicarMesa();
  }
  function cena(a, msg) {
    var s = st();
    if (a.abrir !== undefined) {
      if (a.envelope && av() && (!av().env[a.envelope] || av().env[a.envelope].st !== "aberto"))
        return todos("Cena", "O envelope " + esc(a.envelope) + " não está aberto. " + botao("Abrir o envelope", "env --abrir " + a.envelope));
      s.cena = { aberta: true, n: (s.cena.n || 0) + 1, extra: false, quem: msg.who, env: a.envelope || "" };
      var corpo = (a.abrir !== true ? "<i>" + esc(a.abrir) + "</i><br>" : "");
      if (a.envelope) corpo += "Cena de envelope: sem rolagem de cena alterada ou interrompida.";
      else {
        var v = d(10);
        corpo += "d10 = " + v + " contra a Tensão " + s.tensao + ": <b>" + (v > s.tensao ? "a cena começa como esperado" : (v % 2 ? "cena alterada" : "cena interrompida")) + "</b>";
        if (v <= s.tensao && v % 2) corpo += nota("Perguntem ao oráculo sobre o detalhe mais óbvio. " ) + botao("Palavras", "gerar --o palavras");
        if (v <= s.tensao && !(v % 2)) { corpo += nota("O Evento acontece com quem propôs a cena (" + esc(msg.who) + ")."); }
        todos("Cena " + s.cena.n, corpo + "<br>" + botao("Fechar a cena", "cena --fechar ?{Os personagens controlaram a cena?|Sim,sim|Mais ou menos,meio|Não; a cena os arrastou,nao}"));
        anotar("Cena " + s.cena.n + " aberta por " + msg.who + (a.abrir !== true ? ": " + a.abrir : ""));
        if (v <= s.tensao && !(v % 2)) evento({}, msg);
        return;
      }
      todos("Cena " + s.cena.n, corpo + "<br>" + botao("Fechar a cena", "cena --fechar ?{Os personagens controlaram a cena?|Sim,sim|Mais ou menos,meio|Não; a cena os arrastou,nao}"));
      anotar("Cena " + s.cena.n + " (envelope " + a.envelope + ")");
      return;
    }
    if (a.fechar !== undefined) {
      var linhas = [];
      linhas.push(mudarTensao(a.fechar === "sim" ? -1 : (a.fechar === "nao" ? 1 : 0), a.fechar === "sim" ? "os personagens controlaram" : (a.fechar === "nao" ? "a cena os arrastou" : "")));
      if (a.extra && !s.cena.extra) { s.cena.extra = true; linhas.push(mudarTensao(1, a.extra)); }
      var env = s.cena.env;
      s.cena.aberta = false;
      todos("Fim da cena " + (s.cena.n || ""), linhas.join("<br>") + nota("Atualizem as listas; anotem uma linha no registro."));
      anotar("Cena " + s.cena.n + " fechada: " + a.fechar + ". Tensão " + s.tensao);
      var A = av();
      if (A && !env) {
        var emJogo = Object.keys(A.env).filter(function (id) { return A.env[id].st === "aberto"; });
        if (emJogo.length) todos("Envelopes em jogo", "Algum deles terminou nesta cena? " + emJogo.map(function (id) { return botao("Concluir " + id, "env --fechar " + id); }).join(""));
      }
      if (A) {
        if (env && A.env[env] && A.env[env].st === "aberto") fecharEnvelope(env, true);
        var n = 1; if (s.tensao === 5) n++;
        relogioMudar(n, false, s.tensao === 5 ? "fim de cena, e a Tensão está em 5" : "fim de cena");
        if (A.guerra && A.guerra.ano && s.tensao === 5) guerraMudar(1, "cena com a Tensão em 5");
      }
      publicarMesa();
    }
  }

  // ------------------------------------------------------------ listas
  function lista(nome, a) {
    var s = st(), L = s[nome], rot = nome === "fios" ? "Fio" : "Elenco";
    if (a.add) {
      if (nome === "fios" && !a.pessoal && L.filter(function (x) { return x.peso > 0 && !x.pessoal; }).length >= 10) {
        var menor = L.filter(function (x) { return x.peso > 0 && !x.pessoal; }).sort(function (p, q) { return p.peso - q.peso; })[0];
        if (menor) { menor.peso = 0; todos("Fios", "Dez Fios ativos: <b>" + esc(menor.t) + "</b> adormece."); }
      }
      L.push({ t: a.add, peso: Math.max(0, Math.min(3, inteiro(a.peso, 1))), pessoal: !!a.pessoal, andou: true });
    }
    var i = inteiro(a.i, -1);
    if (i >= 0 && L[i]) {
      if (a.peso !== undefined && !a.add) { L[i].peso = Math.max(L[i].pessoal ? 1 : 0, Math.min(3, /^[+-]/.test(a.peso) ? L[i].peso + inteiro(a.peso, 0) : inteiro(a.peso, L[i].peso))); L[i].andou = true; }
      if (a.andou) L[i].andou = true;
      if (a.del) L.splice(i, 1);
    }
    var corpo = L.length ? L.map(function (x, k) {
      return (x.peso ? "" : "<span style='color:#999'>") + "<b>" + x.peso + "</b> · " + esc(x.t) + (x.pessoal ? " <i>(pessoal)</i>" : "") + (x.peso ? "" : " (adormecido)</span>") +
        " " + botao("+", nome + " --i " + k + " --peso +1") + botao("−", nome + " --i " + k + " --peso -1") + botao("andou", nome + " --i " + k + " --andou") + botao("×", nome + " --i " + k + " --del");
    }).join("<br>") : "<i>vazia</i>";
    todos(rot === "Fio" ? "Fios" : "Elenco", corpo + "<br>" + botao("Novo", nome + " --add ?{" + rot + "} --peso ?{Peso|1|2|3}") +
      (nome === "fios" ? botao("Novo Fio pessoal", "fios --add ?{Fio pessoal} --peso 2 --pessoal") : ""));
    publicarMesa();
  }
  function fimSessao() {
    var s = st(), linhas = [];
    ["fios", "elenco"].forEach(function (nome) {
      s[nome].forEach(function (x) {
        if (!x.andou && x.peso > 0) { var min = x.pessoal ? 1 : 0; if (x.peso > min) { x.peso--; linhas.push(esc(x.t) + " esfria para " + x.peso + (x.peso ? "" : " (adormece)")); } }
        x.andou = false;
      });
    });
    var ho = createObj("handout", { name: "H25E · Sessão " + s.sessao, inplayerjournals: "all", archived: false });
    ho.set("notes", "<h3>Sessão " + s.sessao + "</h3><p>" + s.registro.map(esc).join("<br>") + "</p>");
    s.registro = []; s.sessao++;
    var A = av();
    if (A && A.guerra && A.guerra.ano) linhas.push(guerraMudar(1, "fim de sessão", true));
    todos("Fim da sessão", (linhas.length ? linhas.join("<br>") : "Nenhum Fio esfriou.") + nota("O registro virou o handout “H25E · Sessão " + (s.sessao - 1) + "”. Batidas pelo Capítulo I."));
    publicarMesa();
  }

  // ------------------------------------------------------------ handout da mesa (visível a todos)
  function handout(nome) {
    var h = findObjs({ _type: "handout", name: nome })[0];
    if (!h) h = createObj("handout", { name: nome, inplayerjournals: "all", archived: false });
    return h;
  }
  function publicarMesa() {
    var s = st(), A = av(), m = mod(), h = handout("H25E · Mesa");
    var html = "<h3>A mesa</h3><p><b>Roda:</b> " + esc(s.roda.join(" → ")) + "<br><b>Guardião:</b> " + esc(s.guardiao) + "<br><b>Pulso:</b> " + s.pulso +
      " · <b>Tensão:</b> " + s.tensao + " · <b>Exposição:</b> " + s.exposicao + "</p>";
    html += "<h4>Fios</h4><p>" + s.fios.map(function (x) { return x.peso + " · " + esc(x.t) + (x.pessoal ? " (pessoal)" : ""); }).join("<br>") + "</p>";
    html += "<h4>Elenco</h4><p>" + s.elenco.map(function (x) { return x.peso + " · " + esc(x.t); }).join("<br>") + "</p>";
    if (A && m) {
      html += "<h4>" + esc(m.nome) + "</h4><p><b>Relógio:</b> " + A.relogio + "/" + m.relogio.max + "</p><p>" + Object.keys(m.envelopes).map(function (id) {
        return "<b>" + id + "</b> " + esc(m.envelopes[id].titulo) + ": " + ({ fechado: "fechado", disponivel: "aberto (a mesa pode ir)", aberto: "em jogo", concluido: "concluído" })[A.env[id].st];
      }).join("<br>") + "</p>";
      html += "<p><b>Pistas:</b> " + m.perguntas.map(function (q) { return esc(q.fio) + " " + pistasDe(q.id).length + (q.exige ? "/" + q.exige : ""); }).join("<br>") + "</p>";
      if (A.guerra) html += "<p><b>Relógio da guerra:</b> " + esc(m.periodos[A.guerra.periodo][0]) + ", " + A.guerra.seg + "/" + m.guerra.segmentos +
        "<br><b>Plano da Colheita:</b> estágio " + A.guerra.estagio + ", " + A.guerra.cseg + "/" + m.guerra.colheita_segmentos + "</p>";
    }
    h.set("notes", html);
  }

  // ------------------------------------------------------------ aventura: início, envelopes
  function aventura(a, msg) {
    var s = st();
    if (a.iniciar) {
      var m = D.modulos[a.iniciar];
      if (!m) return todos("Aventura", "Módulo desconhecido. Use: " + Object.keys(D.modulos).join(", "));
      if (s.aventura && !a.confirmo) return todos("Aventura", "Já há uma aventura em curso (" + esc(D.modulos[s.aventura.mod].nome) + "). " + botao("Recomeçar mesmo assim", "aventura --iniciar " + a.iniciar + " --confirmo"));
      var sorteio = {};
      m.perguntas.forEach(function (q) { sorteio[q.id] = d(q.candidatos.length); });
      var env = {};
      Object.keys(m.envelopes).forEach(function (id) { env[id] = { st: "fechado", vezes: 0 }; });
      s.aventura = { mod: a.iniciar, sorteio: sorteio, env: env, relogio: 0, pistas: [], extra: {}, revelado: {}, segredos: {}, batidas: 0, fila: [] };
      if (m.guerra) s.aventura.guerra = { periodo: 0, seg: 0, estagio: 1, cseg: 0, ano: false, sementes: {} };
      s.pulso = m.pulso || s.pulso; s.tensao = m.tensao || s.tensao; s.exposicao = 0;
      m.perguntas.forEach(function (q) { s.fios.push({ t: q.fio, peso: q.peso, pessoal: false, andou: true, q: q.id }); });
      m.elenco.forEach(function (e) { if (!s.elenco.some(function (x) { return x.t === e[0]; })) s.elenco.push({ t: e[0], peso: e[1], andou: true }); });
      todos(esc(m.nome), "Respostas sorteadas e guardadas em segredo: " + m.perguntas.map(function (q) { return "<i>" + esc(q.fio) + "</i>"; }).join(", ") +
        ".<br>Fios e Elenco do módulo nas listas. Tensão " + s.tensao + ", Pulso " + s.pulso + ".<br>Agora cada jogador rola o gancho de entrada e cria o Fio pessoal (peso 2)." +
        "<br>" + botao("Fio pessoal", "fios --add ?{Fio pessoal} --peso 2 --pessoal") + botao("Envelopes", "aventura"));
      anotar("Aventura iniciada: " + m.nome);
      gatilhos({ tipo: "inicio" });
      publicarMesa();
      return;
    }
    var A = av(); if (!A) return todos("Aventura", "Nenhuma aventura em curso. " + Object.keys(D.modulos).map(function (k) { return botao(D.modulos[k].nome, "aventura --iniciar " + k); }).join(""));
    var M = mod();
    var corpo = "<b>Relógio:</b> " + A.relogio + "/" + M.relogio.max + " " + botao("+1", "relogio --mudar 1") + botao("−1", "relogio --mudar -1") + "<br>";
    corpo += Object.keys(M.envelopes).map(function (id) {
      var e = M.envelopes[id], es = A.env[id];
      var b = es.st === "disponivel" ? botao("Ir", "env --abrir " + id) : (es.st === "aberto" ? botao("Reler", "env --ler " + id) : (es.st === "fechado" ? botao("Gatilho cumprido?", "env --abrir " + id) : ""));
      return "<b>" + id + "</b> " + esc(e.titulo) + " <i>[" + ({ fechado: "fechado", disponivel: "aberto", aberto: "em jogo", concluido: "concluído" })[es.st] + "]</i> " + b +
        (es.st === "fechado" ? '<div style="' + SUB + '">Gatilho: ' + e.gatilho + "</div>" : "");
    }).join("<br>");
    corpo += "<br><b>Pistas:</b> " + M.perguntas.map(function (q) { return esc(q.fio) + " " + pistasDe(q.id).length + (q.exige ? "/" + q.exige : ""); }).join("; ");
    corpo += "<br>" + botao("Lista de Pistas", "pistas") + botao("Acusar", "acusar") + botao("Rolagem que revela a verdade", "revelar");
    if (A.guerra) corpo += botao("Relógio da guerra", "guerra");
    todos(esc(M.nome), corpo);
  }
  function gatilhos(ev) {
    // confere todos os gatilhos com um acontecimento: inicio, fechar X, relogio N, pistas q N, evento foco, segredo X
    var A = av(), M = mod(); if (!A) return;
    var abrir = [];
    Object.keys(M.envelopes).forEach(function (id) {
      var e = M.envelopes[id], es = A.env[id];
      function bate(g) {
        if (g.tipo !== ev.tipo) return false;
        if (g.tipo === "fechar" || g.tipo === "segredo") return g.env === ev.env;
        if (g.tipo === "relogio") return A.relogio >= g.n;
        if (g.tipo === "pistas") return g.q === ev.q && pistasDe(g.q).length >= g.n;
        if (g.tipo === "evento") return g.foco === ev.foco;
        return true;
      }
      if (es.st === "fechado" || es.st === "disponivel") {
        var ja = ev.tipo === "relogio" || ev.tipo === "evento" || ev.tipo === "fechar" || ev.tipo === "inicio" || e.interrompe;
        if ((e.abre || []).some(bate) && ja) abrir.push(id);
        else if (es.st === "fechado" && (e.abre || []).some(bate)) { es.st = "disponivel"; todos("Envelope aberto", "<b>" + id + ". " + esc(e.titulo) + "</b>: o gatilho se cumpriu. A mesa sabe que a cena existe e vai até ela quando quiser. " + botao("Ir", "env --abrir " + id)); }
        else if (es.st === "fechado" && (e.disponivel || []).some(bate)) { es.st = "disponivel"; todos("Envelope aberto", "<b>" + id + ". " + esc(e.titulo) + "</b>: a mesa sabe que a cena existe e vai até ela quando quiser. " + botao("Ir", "env --abrir " + id)); }
      }
    });
    if (ev.tipo === "fechar" || ev.tipo === "segredo") {
      var e2 = M.envelopes[ev.env] || {};
      ((ev.tipo === "fechar" ? e2.fechar_disponibiliza : e2.segredo_disponibiliza) || []).forEach(function (id) {
        if (A.env[id].st === "fechado") { A.env[id].st = "disponivel"; todos("Envelope aberto", "<b>" + id + ". " + esc(M.envelopes[id].titulo) + "</b> está disponível. " + botao("Ir", "env --abrir " + id)); }
      });
    }
    abrir.sort(function (x, y) { return (parseInt(x.replace(/\D/g, ""), 10) || 0) - (parseInt(y.replace(/\D/g, ""), 10) || 0); });
    abrir.forEach(function (id, k) {
      if (k === 0) abrirEnvelope(id, { auto: true, interrompe: ev.tipo === "relogio" || ev.tipo === "evento" || !!M.envelopes[id].interrompe });
      else { A.env[id].st = "disponivel"; todos("Envelope na fila", "<b>" + id + ". " + esc(M.envelopes[id].titulo) + "</b> abriu junto; vem depois. " + botao("Ir", "env --abrir " + id)); }
    });
    publicarMesa();
  }
  function gatilhosEvento(foco) { if (av()) gatilhos({ tipo: "evento", foco: foco }); }
  function trocarRotulos(html) {
    var A = av(), M = mod();
    M.perguntas.forEach(function (q) {
      var nome = A.revelado[q.id] ? "<b>" + esc(q.candidatos[A.sorteio[q.id] - 1]) + "</b>" : "<i>[" + esc(q.rotulo.replace(/[[\]]/g, "")) + ": ainda em segredo]</i>";
      html = html.split(esc(q.rotulo)).join(nome).split(q.rotulo).join(nome);
    });
    return html;
  }
  function renderEnvelope(id) {
    var A = av(), M = mod(), e = M.envelopes[id], h = [];
    e.partes.forEach(function (p) {
      if (p.html) h.push(p.html);
      else if (p.uso === "abrir") h.push(p.var[String(A.sorteio[p.q])]);
      else if (p.uso === "revelacao") h.push(A.revelado[p.q] ? p.var[String(A.sorteio[p.q])] : nota("(O trecho do culpado aparece depois da rolagem que revela a verdade.)") + botao("Rolagem que revela a verdade", "revelar --q " + p.q + " --quem @{selected|token_id} --parada ?{Parada|Raciocínio + Investigação,raciocinio+investigacao|Inteligência + Investigação,inteligencia+investigacao|Raciocínio + Empatia,raciocinio+empatia} --mod ?{Modificador|0}"));
      else if (p.uso.indexOf("pista:") === 0) {
        var pid = p.uso.slice(6), pi = M.pistas[pid];
        if (pi.tipo === "derivada") h.push(nota("(Esta Pista sai junto com outra, se a rolagem render o bastante.)"));
        else if (pi.tipo === "conversa") h.push(botao("Conversar a sós", "conversa --com ?{Com quem?|" + M.perguntas[0].candidatos.map(function (c, i) { return c + "," + (i + 1); }).join("|") + "}"));
        else h.push(botaoPista(pid));
      } else if (p.uso === "inocente" || p.uso === "acusar") { if (p.uso === "acusar") h.push(botao("Acusar", "acusar --q " + p.q + " --c ?{Quem?|" + qDe(p.q).candidatos.map(function (c, i) { return c + "," + (i + 1); }).join("|") + "}")); }
    });
    Object.keys(M.pistas).forEach(function (pid) { var pi = M.pistas[pid]; if (pi.env === id && pi.grupo === null) h.push(botaoPista(pid)); });
    if (e.segredo && e.segredo.length) {
      h.push("<p><b>Segredo.</b> " + e.segredo[0].cond + "</p>" + (A.segredos[id] ? renderSegredo(id) : botao("A condição se cumpriu: revelar", "segredo --env " + id + " --cumpriu")));
    }
    (e.botoes || []).forEach(function (b) { h.push(botao(b[0], b[1])); });
    if (e.final) h.push(nota("Este é o envelope Final."));
    return trocarRotulos(h.join(""));
  }
  function renderSegredo(id) {
    var A = av(), e = mod().envelopes[id];
    return trocarRotulos(e.segredo.slice(1).map(function (p) { return p.html || (p.var ? p.var[String(A.sorteio[p.q])] : ""); }).join(""));
  }
  function botaoPista(pid) {
    var pi = mod().pistas[pid];
    if (pi.tipo === "manual") return botao(pi.rotulo, "pista --id " + pid + " --elementos ?{Elementos (sucessos da rolagem final)|1}");
    var ops = (pi.paradas || []).map(function (p) { return (NOME_ATTR[p[0]] || p[0]) + " + " + (NOME_ATTR[p[1]] || p[1]) + "," + p[0] + "+" + p[1]; }).join("|");
    return botao("Pista: " + pi.rotulo, "pista --id " + pid + " --quem @{selected|token_id} --parada ?{Parada|" + ops + "} --mod ?{Modificador|0}" +
      " --aceito ?{Se falhar, aceita falha dramática por uma Batida?|Não,0|Sim,1}");
  }
  function qDe(id) { return mod().perguntas.filter(function (q) { return q.id === id; })[0]; }
  function abrirEnvelope(id, o) {
    var A = av(), M = mod(), e = M.envelopes[id], es = A.env[id];
    o = o || {};
    if (!e) return todos("Envelope", "Envelope " + esc(id) + " não existe.");
    if (es.st === "concluido" && !(e.repetivel && es.vezes < e.repetivel)) return todos("Envelope", "O envelope " + id + " já foi concluído.");
    if (es.st === "fechado" && !o.confirmo && !o.auto) {
      return todos("Envelope " + id + " fechado", "Gatilho: " + e.gatilho + "<br>Só abra se o gatilho se cumpriu. " + botao("Cumpriu: abrir", "env --abrir " + id + " --confirmo"));
    }
    es.st = "aberto"; es.vezes++;
    var h = handout("H25E · Envelope " + id + ": " + e.titulo);
    h.set("notes", "<h3>Envelope " + id + ": " + esc(e.titulo) + "</h3>" + renderEnvelope(id).replace(/<a style="[^"]*" href="[^"]*">([^<]*)<\/a>/g, "[$1]"));
    todos("Envelope " + id + ": " + esc(e.titulo), (o.interrompe ? "<b>Abre já e é a próxima cena</b>: interrompe o plano da mesa. O holofote fica com quem propôs a cena que não aconteceu.<br>" : "") +
      renderEnvelope(id) + "<br>" + botao("Abrir a cena", "cena --abrir --envelope " + id) + botao("Concluir o envelope", "env --fechar " + id));
    anotar("Envelope " + id + " aberto: " + e.titulo);
    publicarMesa();
  }
  function fecharEnvelope(id, silencio) {
    var A = av(), M = mod(); if (!A.env[id]) return;
    if (A.env[id].st === "concluido") return;
    A.env[id].st = (M.envelopes[id].repetivel && A.env[id].vezes < M.envelopes[id].repetivel) ? "disponivel" : "concluido";
    if (!silencio) todos("Envelope " + id, "Concluído.");
    (M.envelopes[id].revela || []).forEach(function (q) {
      if (!A.revelado[q]) { A.revelado[q] = true; M.envelopes[id].partes.forEach(function (x) { if (x.uso === "revelacao" && x.q === q) todos("A verdade", x.var[String(A.sorteio[q])]); }); }
    });
    gatilhos({ tipo: "fechar", env: id });
    if (A.guerra && id === "B7") { A.guerra.ano = true; todos("O ano de 1975", "O cenário acabou; começa o ano. " + botao("Relógio da guerra", "guerra")); abrirSementes(); }
  }
  function env(a) {
    if (!av()) return todos("Envelope", "Nenhuma aventura em curso.");
    if (a.abrir) abrirEnvelope(a.abrir, { confirmo: !!a.confirmo });
    else if (a.fechar) fecharEnvelope(a.fechar);
    else if (a.ler) todos("Envelope " + a.ler + ": " + esc(mod().envelopes[a.ler].titulo), renderEnvelope(a.ler));
  }
  function segredo(a) {
    var A = av(), M = mod(), id = a.env, e = M.envelopes[id];
    if (!e || !e.segredo.length) return;
    if (!a.cumpriu) return todos("Segredo do envelope " + id, "Condição: " + e.segredo[0].cond + "<br>" + botao("A condição se cumpriu", "segredo --env " + id + " --cumpriu"));
    if (A.segredos[id]) return todos("Segredo do envelope " + id, renderSegredo(id));
    A.segredos[id] = true;
    var extra = "";
    if (e.segredo_da) {
      var g = e.segredo_da;
      if (g.elemento) { A.extra[g.q] = (A.extra[g.q] || 0) + g.elemento; extra = "+" + g.elemento + " elemento para a rolagem que revela a verdade sobre <i>" + esc(qDe(g.q).fio) + "</i>."; }
      if (g.nova) { A.pistas.push({ id: "segredo:" + id, q: g.q, elementos: g.nova, falsa: false, desfeita: false, texto: "Segredo do envelope " + id }); extra = "Uma Pista inteira, com " + g.nova + " elemento(s), sobre <i>" + esc(qDe(g.q).fio) + "</i>."; }
    }
    todos("Segredo do envelope " + id, renderSegredo(id) + (extra ? nota(extra) : ""));
    anotar("Segredo do envelope " + id + " revelado");
    gatilhos({ tipo: "segredo", env: id });
    if (e.segredo_da && e.segredo_da.nova) gatilhos({ tipo: "pistas", q: e.segredo_da.q });
  }

  // ------------------------------------------------------------ Pistas
  function pistasDe(q) { var A = av(); return A ? A.pistas.filter(function (p) { return p.q === q && !p.desfeita; }) : []; }
  function textoPista(pid, num) {
    var M = mod(), pi = M.pistas[pid], e = M.envelopes[pi.env];
    var parte = e.partes.concat(e.segredo).filter(function (p) { return p.uso === "pista:" + pid; })[0];
    return parte ? parte.var[String(num)] : "";
  }
  function proximoCandidato(q, n) { var t = qDe(q).candidatos.length; return n % t + 1; }
  function pista(a, msg) {
    var A = av(), M = mod(); if (!A) return;
    var pi = M.pistas[a.id]; if (!pi) return todos("Pista", "Pista desconhecida.");
    if (["aberto", "concluido"].indexOf(A.env[pi.env].st) < 0) return todos("Pista", "Essa Pista é do envelope " + esc(pi.env) + ", que ainda não foi aberto.");
    var verdade = A.sorteio[pi.q], q = qDe(pi.q);
    var antiga = A.pistas.filter(function (x) { return x.id === a.id && !x.desfeita; })[0], tent = 0;
    if (antiga && !antiga.incompleta) return todos("Pista já obtida", antiga.mostrado || ("<b>" + esc(pi.rotulo) + "</b>: já está com o grupo."));
    if (pi.tipo === "manual") {
      var el = Math.max(1, inteiro(a.elementos, 1));
      A.pistas.push({ id: a.id, q: pi.q, elementos: el, falsa: false, desfeita: false, texto: pi.rotulo });
      todos("Pista", "<b>" + esc(pi.rotulo) + "</b>: " + el + " elemento(s) sobre <i>" + esc(q.fio) + "</i>.");
      gatilhos({ tipo: "pistas", q: pi.q }); return;
    }
    if (antiga) { tent = antiga.tent || 1; a.mod = String(inteiro(a.mod, 0) - tent); }
    var p = parada(a, msg);
    if (!p) return todos("Pista", "Selecione o token do personagem, ou use --dados N.");
    if (antiga) A.pistas.splice(A.pistas.indexOf(antiga), 1);
    var idx = A.pistas.length;
    var res, rolagens = 0, total = 0;
    if (pi.tipo === "prolongada") {
      res = { sucessos: 0, dramatica: false };
      while (total < pi.alvo && rolagens < 10) {
        var r = rolar(p.n); rolagens++;
        if (r.dramatica) { res.dramatica = true; break; }
        total += r.sucessos;
      }
      res.sucessos = total >= pi.alvo ? Math.max(1, total - pi.alvo + 1) : 0;
      res.falhou = total < pi.alvo && !res.dramatica;
    } else { res = rolar(p.n); res.falhou = res.sucessos === 0 && !res.dramatica; }
    if (res.falhou && a.aceito === "1") { res.dramatica = true; res.falhou = false; A.batidas++; }
    var num = verdade, falsa = false, elementos = res.sucessos + (pi.base || 0);
    if (res.dramatica && pi.falsa) { num = proximoCandidato(pi.q, verdade); falsa = true; elementos = 1 + d(2) - 1 + (pi.base || 0); }
    var corpo = "<b>" + esc(pi.rotulo) + "</b> · " + esc(p.quem) + " (" + esc(p.txt) + ")" + (pi.tipo === "prolongada" ? ", " + rolagens + " rolagem(ns)" : "") +
      nota("Rolagem às cegas: os dados não aparecem." + (tent ? " Nova tentativa: −" + tent + " por uso anterior." : ""));
    if (res.falhou) {
      corpo += "<br><b>Pista incompleta.</b> " + esc(proximo(msg.who)) + " anuncia a Complicação ou o custo de confirmá-la.<br>" + textoPista(a.id, num);
      A.pistas.push({ id: a.id, q: pi.q, elementos: 1, falsa: false, desfeita: false, incompleta: true, texto: pi.rotulo });
    } else if (res.dramatica && !pi.falsa) {
      corpo += "<br>A Pista não rende nada agora; vira uma Complicação na revelação.";
      A.pistas.push({ id: a.id, q: pi.q, elementos: 0, falsa: true, desfeita: false, texto: pi.rotulo, semTexto: true });
    } else {
      corpo += "<br><b>" + elementos + " elemento(s).</b><br>" + textoPista(a.id, num);
      A.pistas.push({ id: a.id, q: pi.q, elementos: elementos, falsa: falsa, desfeita: false, texto: pi.rotulo });
    }
    if (pi.extra && (falsa || res.sucessos >= pi.extra.min) && !A.pistas.some(function (x) { return x.id === pi.extra.pista && !x.desfeita; })) {
      var px = M.pistas[pi.extra.pista], vx = A.sorteio[px.q], nx = falsa ? proximoCandidato(px.q, vx) : vx;
      corpo += "<br><b>E mais:</b> " + textoPista(pi.extra.pista, nx);
      A.pistas.push({ id: pi.extra.pista, q: px.q, elementos: 1, falsa: falsa, desfeita: false, texto: px.rotulo });
      gatilhos({ tipo: "pistas", q: px.q });
    }
    if (A.pistas[idx]) { A.pistas[idx].mostrado = trocarRotulos(corpo); A.pistas[idx].tent = tent + 1; }
    todos("Pista", trocarRotulos(corpo));
    anotar("Pista " + pi.rotulo + " por " + p.quem);
    gatilhos({ tipo: "pistas", q: pi.q });
    publicarMesa();
  }
  function conversa(a, msg) {
    var A = av(), M = mod(); if (!A || !M.pistas.conversa) return;
    var pi = M.pistas.conversa, q = qDe(pi.q), com = inteiro(a.com, 0), verdade = A.sorteio[pi.q];
    if (!com || com > q.candidatos.length) return;
    A.conversas = A.conversas || {};
    if (A.conversas[com]) return todos("Conversa", esc(q.candidatos[com - 1]) + " já falou a sós com o grupo neste cenário.");
    if (a.dados === undefined && !a.quem && !(msg.selected && msg.selected.length)) {
      return todos("Conversa a sós com " + esc(q.candidatos[com - 1]), "Manobra Social. " + botao("Rolar", "conversa --com " + com + " --quem @{selected|token_id} --parada ?{Parada|" +
        pi.paradas.map(function (p) { return NOME_ATTR[p[0]] + " + " + NOME_ATTR[p[1]] + "," + p[0] + "+" + p[1]; }).join("|") + "} --mod ?{Modificador|0}"));
    }
    var p = parada(a, msg); if (!p) return todos("Conversa", "Selecione o token do personagem.");
    var r = rolar(p.n); A.conversas[com] = true;
    var corpo = "<b>A sós com " + esc(q.candidatos[com - 1]) + "</b> · " + esc(p.quem) + " (" + esc(p.txt) + ")" + nota("Rolagem às cegas.");
    if (!r.sucessos) corpo += "<br>Ele não diz nada que sirva.";
    else {
      var mente = com === verdade && r.sucessos < 5, num = mente ? proximoCandidato(pi.q, verdade) : verdade;
      corpo += "<br>" + textoPista("conversa", num);
      A.pistas.push({ id: "conversa:" + com, q: pi.q, elementos: r.sucessos, falsa: mente, desfeita: false, texto: "Conversa com " + q.candidatos[com - 1] });
    }
    todos("Conversa", corpo);
    anotar("Conversa a sós com " + q.candidatos[com - 1]);
    gatilhos({ tipo: "pistas", q: pi.q });
  }
  function listaPistas(a) {
    var A = av(), M = mod(); if (!A) return;
    if (a.desfazer !== undefined) { var x = A.pistas[inteiro(a.desfazer, -1)]; if (x) x.desfeita = true; }
    var corpo = A.pistas.length ? A.pistas.map(function (p, i) {
      return (p.desfeita ? "<s>" : "") + esc(p.texto) + " → <i>" + esc(qDe(p.q).fio) + "</i>, " + p.elementos + " elem." + (p.incompleta ? " (incompleta)" : "") + (p.desfeita ? "</s> (desfeita)" : " " + botao("Desfazer", "pistas --desfazer " + i));
    }).join("<br>") : "<i>nenhuma ainda</i>";
    todos("Pistas", corpo + nota("“Desfazer” é para quando o grupo gasta uma cena ou outra Pista desmanchando uma confusão: uma Pista contaminada desfeita deixa de contar."));
  }

  // ------------------------------------------------------------ acusar, revelar, resolver
  function acusar(a, msg) {
    var A = av(), M = mod(); if (!A) return;
    if (!a.q) return todos("Acusar", M.perguntas.filter(function (q) { return q.exige && !A.revelado[q.id]; }).map(function (q) {
      return "<i>" + esc(q.fio) + "</i> " + botao("Acusar", "acusar --q " + q.id + " --c ?{Quem?|" + q.candidatos.map(function (c, i) { return c + "," + (i + 1); }).join("|") + "}");
    }).join("<br>"));
    var q = qDe(a.q), c = inteiro(a.c, 0), verdade = A.sorteio[a.q];
    var envAcusa = Object.keys(M.envelopes).filter(function (id) { return M.envelopes[id].partes.some(function (p) { return p.q === a.q && p.uso === "acusar"; }); })[0];
    if (envAcusa) {
      var partes = M.envelopes[envAcusa].partes;
      if (c === verdade) {
        A.revelado[a.q] = true;
        if (A.env[envAcusa].st !== "aberto") abrirEnvelope(envAcusa, { auto: true });
        todos("A acusação acerta", partes.filter(function (p) { return p.uso === "acusar"; })[0].var[String(c)]);
      } else {
        todos("A acusação erra", partes.filter(function (p) { return p.uso === "inocente"; })[0].var[String(c)] + nota("O verdadeiro fica sabendo."));
        relogioMudar(1, false, "acusação errada");
      }
      anotar("Acusação: " + q.candidatos[c - 1] + (c === verdade ? " (certa)" : " (errada)"));
      return;
    }
    if (!podeAcusar()) return todos("Acusar", "Ainda não: a acusação antes da hora só vale depois do envelope " + esc(M.acusar.desde) + ".");
    todos("Acusar: " + esc(q.candidatos[c - 1]), "Para acusar, façam a rolagem que revela a verdade. " + botao("Rolar", "revelar --q " + a.q + " --c " + c + " --quem @{selected|token_id} --parada ?{Parada|Raciocínio + Investigação,raciocinio+investigacao|Inteligência + Investigação,inteligencia+investigacao|Raciocínio + Empatia,raciocinio+empatia} --mod ?{Modificador|0}"));
  }
  function podeAcusar() {
    var A = av(), M = mod(), desde = M.acusar && M.acusar.desde;
    return !desde || !A.env[desde] || A.env[desde].st !== "fechado";
  }
  function revelar(a, msg) {
    var A = av(), M = mod(); if (!A) return;
    if (!a.q) return acusar({}, msg);
    var q = qDe(a.q), c = inteiro(a.c, 0), verdade = A.sorteio[a.q];
    if (c && !podeAcusar()) return todos("Acusar", "Ainda não: a acusação antes da hora só vale depois do envelope " + esc(M.acusar.desde) + ".");
    var ps = pistasDe(a.q), verdadeiras = ps.filter(function (p) { return !p.falsa; }), contaminadas = ps.filter(function (p) { return p.falsa; });
    var elementos = verdadeiras.reduce(function (t, p) { return t + p.elementos; }, 0) + (A.extra[a.q] || 0);
    var faltam = Math.max(0, (q.exige || 0) - ps.length), comps = faltam + contaminadas.length;
    var p = parada(a, msg); if (!p) return todos("Revelar", "Selecione o token do personagem, ou use --dados N.");
    var r = rolar(p.n + elementos);
    var corpo = "<b>" + esc(q.fio) + "</b>" + (c ? " · acusação: <b>" + esc(q.candidatos[c - 1]) + "</b>" : "") + "<br>" + esc(p.quem) + ": " + esc(p.txt) + " + " + elementos + " elemento(s) → " + fmt(r) + " = <b>" + r.sucessos + " sucesso(s)</b>" +
      "<br>Complicações: <b>" + comps + "</b>; " + esc(proximo(msg.who)) + " anuncia, e os sucessos quitam uma por ponto.";
    if (c && c !== verdade) {
      corpo += "<br><br><b>A acusação não se sustenta.</b> " + esc(q.candidatos[c - 1]) + " não é a resposta. " + esc(M.acusar.erro_texto) + " Relógio +" + M.acusar.erro_relogio + ".";
      todos("A rolagem que revela a verdade", corpo);
      anotar("Acusação errada: " + q.fio + " ≠ " + q.candidatos[c - 1]);
      relogioMudar(M.acusar.erro_relogio, false, "acusação errada");
      return;
    }
    A.revelado[a.q] = true;
    corpo += "<br><br>A verdade: <b>" + esc(q.candidatos[verdade - 1]) + "</b>.";
    if (contaminadas.length) corpo += "<br>Eram falsas: " + contaminadas.map(function (x) { return esc(x.texto); }).join(", ") + ".";
    if (A.batidas) { corpo += "<br>Batidas guardadas por falhas dramáticas aceitas: <b>" + A.batidas + "</b>."; A.batidas = 0; }
    if (c) {
      A.condicoesGrupo = true;
      var fin = Object.keys(M.envelopes).filter(function (id) { return M.envelopes[id].final; })[0];
      corpo += "<br><b>A acusação acertou.</b> O Final vem nas condições do grupo.";
      if (fin && A.env[fin].st === "fechado") { A.env[fin].st = "disponivel"; corpo += " " + botao("Ir ao envelope " + fin, "env --abrir " + fin); }
    }
    Object.keys(M.envelopes).forEach(function (id) {
      if (A.env[id].st !== "aberto") return;
      M.envelopes[id].partes.forEach(function (x) { if (x.uso === "revelacao" && x.q === a.q) corpo += "<br>" + x.var[String(verdade)]; });
    });
    todos("A rolagem que revela a verdade", corpo);
    anotar("Revelação: " + q.fio + " = " + q.candidatos[verdade - 1]);
    publicarMesa();
  }
  function resolver(a) {
    var A = av(); if (!A || !a.q) return;
    var q = qDe(a.q); A.revelado[a.q] = true;
    todos("Revelado", "<i>" + esc(q.fio) + "</i>: <b>" + esc(q.candidatos[A.sorteio[a.q] - 1]) + "</b>." + nota("O Fio está resolvido; a rolagem que revela a verdade deixa de ser necessária para ela."));
    anotar("Revelado: " + q.fio + " = " + q.candidatos[A.sorteio[a.q] - 1]);
  }

  // ------------------------------------------------------------ relógio da aventura
  function relogioMudar(n, silencio, porque) {
    var A = av(), M = mod(); if (!A || !n) return;
    var antes = A.relogio; A.relogio = Math.max(0, Math.min(M.relogio.max, A.relogio + n));
    if (!silencio || A.relogio !== antes) todos("Relógio da aventura", antes + " → <b>" + A.relogio + "</b>/" + M.relogio.max + (porque ? " (" + esc(porque) + ")" : ""));
    for (var k = antes + 1; k <= A.relogio; k++) {
      var mc = M.relogio.marcos[String(k)];
      if (mc && mc.texto) todos("Relógio em " + k, esc(mc.texto));
    }
    if (A.relogio > antes) gatilhos({ tipo: "relogio" });
    publicarMesa();
  }

  // ------------------------------------------------------------ Beirute: guerra, sementes, Colheita
  function abrirSementes() {
    var A = av(), M = mod(), G = A.guerra, s = st();
    Object.keys(M.guerra.sementes_periodos).forEach(function (n) {
      var per = M.guerra.sementes_periodos[n];
      if (per.indexOf(G.periodo) >= 0 && !G.sementes[n]) {
        var linha = M.sementes[inteiro(n, 1) - 1];
        G.sementes[n] = "aberta";
        s.fios.push({ t: "Semente " + n + " (" + linha[0].replace(/<[^>]+>/g, "") + "): " + linha[2].replace(/<[^>]+>/g, ""), peso: 1, andou: true, semente: n });
        todos("Semente " + n + ": " + linha[0], "<b>Fio:</b> " + linha[2] + "<br><b>Elenco:</b> " + linha[3] + "<br><b>Complicação pronta:</b> " + linha[4] + nota("Se ninguém for, ao fim do período: " + linha[5]));
      }
    });
  }
  function fecharSementes(periodo) {
    var A = av(), M = mod(), G = A.guerra, s = st();
    Object.keys(G.sementes).forEach(function (n) {
      if (G.sementes[n] !== "aberta") return;
      var per = M.guerra.sementes_periodos[n], ultimo = per[per.length - 1];
      if (ultimo === periodo || ultimo === "pre") {
        G.sementes[n] = "passou";
        s.fios = s.fios.filter(function (f) { return f.semente !== n; });
        todos("Semente " + n + " passou", M.sementes[inteiro(n, 1) - 1][5] + nota("Vira um Evento de foco Eco do passado na próxima sessão."));
        if (/plano dela avança/.test(M.sementes[inteiro(n, 1) - 1][5])) colheitaMudar(1, "semente " + n);
      }
    });
  }
  function guerraMudar(n, porque, texto) {
    var A = av(), M = mod(); if (!A || !A.guerra) return "";
    var G = A.guerra, saida = "Relógio da guerra +" + n + (porque ? " (" + porque + ")" : "");
    G.seg += n;
    while (G.seg >= M.guerra.segmentos && G.periodo < M.periodos.length - 1) {
      G.seg -= M.guerra.segmentos;
      fecharSementes(G.periodo);
      G.periodo++;
      var p = M.periodos[G.periodo], s = st();
      s.pulso = M.guerra.pulso[G.periodo] || s.pulso; s.tensao = Math.max(s.tensao, PULSO[s.pulso][1]);
      todos("Novo período: " + p[0], "<b>Pulso:</b> " + p[1] + "<br><b>Cruzar a cidade:</b> " + p[2] + "<br><b>Solo Sagrado:</b> " + p[3] + "<br><b>Quem vigia:</b> " + p[4] +
        nota("Leiam a abertura do período no módulo."));
      abrirSementes();
      colheitaMudar(1, "mudança de período");
    }
    if (G.periodo >= M.periodos.length - 1) G.seg = Math.min(G.seg, M.guerra.segmentos);
    if (!texto) todos("Relógio da guerra", esc(saida) + ": " + esc(M.periodos[G.periodo][0]) + ", " + G.seg + "/" + M.guerra.segmentos);
    publicarMesa();
    return saida;
  }
  function colheitaMudar(n, porque) {
    var A = av(), M = mod(), G = A.guerra; if (!G) return;
    G.cseg = Math.max(0, G.cseg + n);
    if (G.cseg >= M.guerra.colheita_segmentos && G.estagio <= 4) {
      var linha = M.colheita[G.estagio - 1];
      todos("O plano da Colheita: " + linha[0], "<b>Quando enche:</b> " + linha[2]);
      G.estagio = Math.min(5, G.estagio + 1); G.cseg = 0;
    } else todos("O plano da Colheita", "Estágio " + G.estagio + ": " + G.cseg + "/" + M.guerra.colheita_segmentos + (porque ? " (" + esc(porque) + ")" : ""));
    publicarMesa();
  }
  function guerra(a) {
    var A = av(), M = mod(); if (!A || !A.guerra) return todos("Guerra", "Só no módulo de Beirute.");
    if (a.avancar) return guerraMudar(inteiro(a.avancar, 1), a.porque || "");
    if (a.colheita) return colheitaMudar(inteiro(a.colheita, 1), a.porque || "");
    if (a.jogar) { A.guerra.sementes[a.jogar] = "jogada"; st().fios.forEach(function (f) { if (f.semente === a.jogar) f.peso = Math.max(f.peso, 2); }); return todos("Semente " + a.jogar, "Em jogo: montem como aventura do zero (Capítulo IV), com a pergunta da semente e um relógio de 6."); }
    var G = A.guerra, p = M.periodos[G.periodo];
    var corpo = "<b>Período:</b> " + p[0] + " · " + G.seg + "/" + M.guerra.segmentos + " " + botao("+1", "guerra --avancar 1") +
      "<br><b>Pulso:</b> " + p[1] + " · <b>Cruzar:</b> " + p[2] + "<br><b>Solo Sagrado:</b> " + p[3] + " · <b>Vigia:</b> " + p[4] +
      "<br><b>Colheita:</b> estágio " + G.estagio + ", " + G.cseg + "/" + M.guerra.colheita_segmentos + " " + botao("+1", "guerra --colheita 1") + botao("−1", "guerra --colheita -1") +
      "<br><b>Sementes abertas:</b> " + (Object.keys(G.sementes).filter(function (n) { return G.sementes[n] === "aberta"; }).map(function (n) { return n + ". " + M.sementes[n - 1][0] + " " + botao("Jogar", "guerra --jogar " + n); }).join("; ") || "nenhuma") +
      (G.ano ? "" : nota("O relógio da guerra só anda depois do cenário (envelope B7)."));
    todos("Beirute 1975", corpo);
  }

  // ------------------------------------------------------------ duelo (Capítulo III)
  function duelo(a, msg) {
    var s = st();
    if (a.fim) { s.duelo = null; return todos("Duelo", "Fim do duelo. O Fôlego volta inteiro."); }
    if (!a.oponente && !a.nivel) {
      if (s.duelo) return estadoDuelo();
      var M = mod(), ops = M ? M.fichas.filter(function (f) { return f.ataque; }).map(function (f) { return f.nome + "," + f.nome; }).join("|") : "";
      return todos("Duelo", (ops ? botao("Oponente do módulo", "duelo --oponente ?{Oponente|" + ops + "} --pj @{target|Personagem|token_id} --tipo ?{Tipo|Duelo entre imortais,duelo|Briga com mortais,briga}") : "") +
        botao("Oponente por nível", "duelo --nivel ?{Nível|Profissional,profissional|Vilão,vilao|Nêmesis,nemesis|Capanga,capanga} --perfil ?{Perfil|Agressivo,agressivo|Clássico,classico|Paciente,paciente|Trapaceiro,trapaceiro|Selvagem,selvagem} --nome ?{Nome|Oponente} --dano ?{Dano da arma|2} --pj @{target|Personagem|token_id} --tipo ?{Tipo|Duelo entre imortais,duelo|Briga com mortais,briga}"));
    }
    var op;
    if (a.oponente) {
      var f = (mod() ? mod().fichas : []).filter(function (x) { return x.nome === a.oponente; })[0];
      if (!f) return todos("Duelo", "Ficha não encontrada: " + esc(a.oponente));
      var nv = NIVEIS[(f.nivel.toLowerCase().indexOf("nêmesis") >= 0 ? "nemesis" : (f.nivel.toLowerCase().indexOf("vil") >= 0 ? "vilao" : (f.nivel.toLowerCase().indexOf("capanga") >= 0 ? "capanga" : "profissional")))];
      op = { nome: f.nome, perfil: f.perfil || "classico", ataque: f.ataque, dano: f.dano, defesa: f.defesa, vit: f.vit, fdv: nv.fdv, estocada: f.estocada, arma: f.arma };
    } else {
      var n2 = NIVEIS[a.nivel] || NIVEIS.profissional;
      op = { nome: a.nome || n2.nome, perfil: a.perfil || "classico", ataque: n2.ataque, dano: inteiro(a.dano, 2), defesa: n2.defesa, vit: n2.vit, fdv: n2.fdv, estocada: false, arma: "lâmina" };
    }
    var briga = a.tipo === "briga";
    var c = personagem(a.pj);
    var pj = c ? { nome: c.get("name"), cid: c.id, tok: getObj("graphic", a.pj) ? a.pj : "", defesa: attrN(c.id, "defesa_armado", attrN(c.id, "defesa", 2)), vit: attrN(c.id, "vitalidade", 7) }
      : { nome: "Personagem", cid: "", tok: "", defesa: inteiro(a.defesa, 2), vit: inteiro(a.vit, 7) };
    op.folego = briga ? 0 : op.vit; op.danoVit = 0; op.fdvGasta = 0; op.derrotado = false; op.brios = 0; op.contra = false; op.manobra = ""; op.esperar = false;
    pj.folego = briga ? 0 : pj.vit; pj.danoVit = 0; pj.fintado = false;
    var iv = d(10), il = naTabela(D.tabelas.intencao, iv);
    op.intencao = briga ? il[3] : il[2]; op.cabeca = !briga && iv <= 7;
    s.duelo = { op: op, pj: pj, briga: briga, turno: 0 };
    barras();
    todos(briga ? "Briga" : "Duelo", "<b>" + esc(op.nome) + "</b> (" + PERFIL_NOME[op.perfil] + ", ataque " + op.ataque + ", dano " + op.dano + ", Defesa " + op.defesa + ", Vitalidade " + op.vit + ") contra <b>" + esc(pj.nome) + "</b> (Defesa " + pj.defesa + ", Vitalidade " + pj.vit + ")." +
      "<br><b>Intenção dele</b> (d10 = " + iv + "): " + esc(op.intencao) + (briga ? "" : "<br>Fôlego: " + op.folego + " e " + pj.folego + ". O oponente põe no máximo 2 sucessos no dano" + (op.perfil === "selvagem" ? ", exceto o Selvagem, que põe tudo." : ".")) +
      nota("Quem rola os dados do oponente: " + esc(anterior(msg.who)) + " (o anterior na Roda).") + "<br>" + botao("Novo turno: manobra", "manobra"));
    anotar((briga ? "Briga" : "Duelo") + ": " + op.nome + " × " + pj.nome);
  }
  function barras() {
    var D2 = st().duelo; if (!D2) return;
    if (D2.pj.tok) { var g = getObj("graphic", D2.pj.tok); if (g) g.set({ bar3_value: D2.pj.folego, bar3_max: D2.pj.vit }); }
  }
  function estadoDuelo() {
    var D2 = st().duelo; if (!D2) return todos("Duelo", "Nenhum duelo em curso.");
    var o = D2.op, p = D2.pj;
    todos("Duelo, turno " + D2.turno, "<b>" + esc(o.nome) + "</b>: Fôlego " + o.folego + "/" + o.vit + ", Vitalidade " + (o.vit - o.danoVit) + "/" + o.vit + (o.derrotado ? " · Derrotado" : "") + ", FdV " + (o.fdv - o.fdvGasta) +
      "<br><b>" + esc(p.nome) + "</b>: Fôlego " + p.folego + "/" + p.vit + ", dano na Vitalidade " + p.danoVit + "<br>Manobra do turno: <b>" + esc(o.manobra || "—") + "</b><br>" +
      botao("Novo turno", "manobra") + botao("Oponente ataca", "ataque --mod ?{Modificador|0}") + botao("Acertei o oponente", "acerto --sucessos ?{Sucessos do seu ataque} --dano ?{Dano da sua arma|2} --direto ?{Estocada secreta ou Garganta Cortada?|Não,0|Sim,1}") +
      botao("Fim", "duelo --fim"));
  }
  function manobra(a, msg) {
    var D2 = st().duelo; if (!D2) return todos("Duelo", "Nenhum duelo em curso.");
    D2.turno++;
    if (D2.briga && D2.turno === 4) {
      var t = rolarTab("tres_turnos", 10);
      todos("Três turnos e fim", "d10 = " + t.v + ": a briga acaba porque " + esc(t.l[2].replace(/^…/, "")));
    }
    var col = D.tabelas.manobra_perfis.indexOf(D2.op.perfil), v = d(10), l = naTabela(D.tabelas.manobra, v);
    var m = l[2 + Math.max(0, col)];
    if (D2.op.contra) { m = "Ataque com Contra-ataque"; v = "Esquiva no turno anterior"; D2.op.contra = false; }
    D2.op.manobra = m; D2.op.esperar = m === "Esperar a abertura";
    todos("Turno " + D2.turno + ": " + esc(D2.op.nome), (typeof v === "number" ? "d10 = " + v : esc(v)) + ": <b>" + esc(m) + "</b>" + nota(explicaManobra(m)) + "<br>" + botao("Oponente ataca", "ataque --mod ?{Modificador|0}") +
      botao("Acertei o oponente", "acerto --sucessos ?{Sucessos do seu ataque} --dano ?{Dano da sua arma|2} --direto ?{Estocada secreta ou Garganta Cortada?|Não,0|Sim,1}") + botao("Estado", "duelo"));
  }
  function explicaManobra(m) {
    var o = st().duelo.op;
    if (m === "Esquiva") return "Defesa dobrada e rolada contra cada ataque. Ele não ataca neste turno.";
    if (m === "Esperar a abertura") return "Adia até ser atacado; +1 de Defesa contra o primeiro ataque (o script desconta). Se ninguém atacar, ataca no fim do turno.";
    if (m === "Ataque com tudo") return o.fdv - o.fdvGasta > 0 ? "Gasta 1 de Força de Vontade: +3 dados." : "Sem Força de Vontade: é um Ataque.";
    if (m === "Alvo específico") return "Mira o braço da espada (−2), ou o pescoço (−3) se o alvo já está Derrotado.";
    if (m === "Falar") return "Tenta uma Amarração. Se travar as lâminas, o próximo na Roda depois do alvo inventa a fala dele.";
    if (m === "Estocada") return o.estocada ? "Estocada secreta, se tiver Força de Vontade: vai direto à Vitalidade." : "Sem estocada secreta: Ataque com tudo.";
    if (m === "Truque sujo") return "Areia, chute baixo, refém: parada secundária, impõe Atordoado ou Caído em vez de dano.";
    if (m === "Usar a arena") return "Usa a vantagem ou o perigo da arena (Repelir para o perigo, cortar a luz). Sem nada a usar, é um Ataque.";
    if (m === "Ataque com Finta") return "O primeiro sucesso extra vai para Finta.";
    return "Ataque comum; sucessos extras pela ordem de Truques do perfil.";
  }
  function aloca(s, perfil, m, op, duelo) {
    // s sucessos (s >= 1). Um Truque por ataque. Num duelo, no máximo 2 sucessos no dano (menos o Selvagem).
    var extras = s - 1, exc = s >= 5, truque = null, custo = 0;
    function tenta(nome, c) { if (!truque && extras >= c) { truque = nome; custo = c; } }
    if (m === "Alvo no pescoço") tenta("Garganta Cortada", 1);
    if (m === "Falar" && extras >= 2) return { truque: "Amarração (as lâminas travam; sem dano)", dmgS: 0, amarracao: true };
    if (m === "Ataque com Finta") tenta("Finta", 1);
    if (m === "Usar a arena") tenta("Repelir (para o perigo da arena)", 1);
    if (/Contra-ataque/.test(m)) tenta("Contra-ataque", 1);
    if (exc) {
      if (perfil === "agressivo") tenta("Derrubar", 2);
      if (perfil === "classico") tenta("Desarmar", 2);
      if (perfil === "paciente") tenta("Amarração", 2);
      if (perfil === "trapaceiro") tenta("Desarmar", 2);
      if (perfil === "selvagem") tenta("Garganta Cortada", 3);
    }
    if (perfil === "classico") tenta("Finta", 1);
    if (perfil === "paciente") tenta("Cambalear", 1);
    if (perfil === "trapaceiro") tenta("Finta", 1);
    var dmgS = s - custo;
    if (truque === "Amarração") return { truque: "Amarração (as lâminas travam; sem dano)", dmgS: 0, amarracao: true };
    var perdidos = 0;
    if (duelo && perfil !== "selvagem" && dmgS > 2) {
      var sobra = dmgS - 2; dmgS = 2;
      if (!truque) { truque = "Cambalear"; sobra--; }
      perdidos = Math.max(0, sobra);
    }
    return { truque: truque, dmgS: dmgS, perdidos: perdidos, garganta: truque === "Garganta Cortada" };
  }
  function ataque(a, msg) {
    var D2 = st().duelo; if (!D2) return todos("Duelo", "Nenhum duelo em curso.");
    var o = D2.op, p = D2.pj, m = o.manobra || "Ataque", linhas = [], pool = o.ataque + inteiro(a.mod, 0), direto = false;
    if (m === "Esquiva") return todos(esc(o.nome), "Está em Esquiva: não ataca neste turno.");
    if (m === "Estocada" && !(o.estocada && o.fdv - o.fdvGasta > 0 && !o.estocadaUsada)) m = "Ataque com tudo";
    if (m === "Ataque com tudo") { if (o.fdv - o.fdvGasta > 0) { o.fdvGasta++; pool += 3; linhas.push("Gasta 1 de Força de Vontade: +3."); } else m = "Ataque"; }
    if (m === "Estocada") { o.fdvGasta++; o.estocadaUsada = true; direto = true; linhas.push("<b>Estocada secreta</b> (1 de Força de Vontade): vai direto à Vitalidade."); }
    if (m === "Alvo específico") { var pesc = p.danoVit > 0; pool -= pesc ? 3 : 2; linhas.push(pesc ? "Mira o pescoço (−3)." : "Mira o braço da espada (−2)."); }
    if (o.derrotado) { if (o.fdv - o.fdvGasta > 0) { o.fdvGasta++; linhas.push("Derrotado: paga 1 de Força de Vontade para atacar."); } else return todos(esc(o.nome), "Derrotado e sem Força de Vontade: rende-se."); }
    var truqueSujo = m === "Truque sujo";
    if (truqueSujo) pool -= 2;
    var defesa = p.defesa - (p.fintado ? 1 : 0); if (p.fintado) linhas.push("A Finta do turno anterior tira 1 da sua Defesa."); p.fintado = false;
    pool -= defesa;
    var r = rolar(pool);
    var corpo = "<b>" + esc(m) + "</b>: " + o.ataque + " − Defesa " + defesa + (pool !== o.ataque - defesa ? " (ajustes)" : "") + " = " + pool + " dados → " + fmt(r) + " = <b>" + r.sucessos + "</b>";
    o.contra = false;
    if (!r.sucessos) {
      todos(esc(o.nome) + " ataca", (linhas.length ? linhas.join("<br>") + "<br>" : "") + corpo + "<br>Erra." + nota("Se a sua Defesa ou Esquiva zerou o ataque, você pode usar Contra-ataque no turno seguinte."));
      return;
    }
    if (truqueSujo) { todos(esc(o.nome) + " ataca", corpo + "<br><b>Truque sujo:</b> você fica " + (d(2) === 1 ? "Atordoado" : "Caído") + ". Sem dano."); return; }
    var mAl = (m === "Alvo específico" && p.danoVit > 0) ? "Alvo no pescoço" : m, antesV = p.danoVit;
    var al = aloca(r.sucessos, o.perfil, mAl, o, !D2.briga);
    var dano = al.amarracao ? 0 : al.dmgS + o.dano;
    if (al.truque === "Finta") p.fintado = true;
    corpo += "<br>" + (al.truque ? "Truque: <b>" + esc(al.truque) + "</b>. " : "") + (al.perdidos ? al.perdidos + " sucesso(s) se perdem (o oponente prefere técnica). " : "");
    if (al.amarracao) corpo += "<br>As lâminas travam. Cada um pode dizer uma fala; a fala dele quem inventa é " + esc(proximo(p.nome)) + ". " + botao("Palavras", "gerar --o palavras");
    else corpo += "<br>Dano: " + al.dmgS + " + " + o.dano + " (arma) = <b>" + dano + "</b>. " + aplicar(p, dano, direto || al.garganta, true);
    if (m === "Alvo específico" && mAl !== "Alvo no pescoço" && !al.amarracao) {
      var vig = p.cid ? attrN(p.cid, "vigor", 2) : 2, noV = p.danoVit - antesV;
      corpo += "<br>" + (noV > vig ? "<b>Braço Inutilizado</b>: o dano na Vitalidade (" + noV + ") passou do Vigor (" + vig + "), e a arma cai." : "Mirou o braço: o dano na Vitalidade (" + noV + ") não passou do Vigor (" + vig + "), sem efeito extra.");
    }
    if (al.garganta) corpo += "<br>Garganta Cortada: não fala, −2 em Físicas, 1 de dano letal por turno até regenerar. Nunca decapita.";
    todos(esc(o.nome) + " ataca", (linhas.length ? linhas.join("<br>") + "<br>" : "") + corpo);
    barras();
    if (p.vit - p.danoVit <= 0) todos("Indefeso", quandoGanha());
  }
  function aplicar(alvo, dano, direto, ehPj) {
    var noF = 0, noV = 0;
    if (!direto && alvo.folego > 0) { noF = Math.min(alvo.folego, dano); alvo.folego -= noF; }
    noV = dano - noF; alvo.danoVit += noV;
    var t = (noF ? noF + " ao Fôlego (resta " + alvo.folego + ")" : "") + (noF && noV ? ", " : "") + (noV ? "<b>" + noV + " na Vitalidade</b>" : "") + ".";
    if (ehPj && noV) t += " Marque " + noV + " de dano letal na ficha" + (alvo.danoVit === noV ? ": é o primeiro ferimento, e vem o Derrotado." : ".");
    return t;
  }
  function quandoGanha() {
    var o = st().duelo.op;
    if (o.cabeca) return "<b>" + esc(o.nome) + "</b> ergue a lâmina. O momento é de quem joga o personagem: as últimas palavras, ou o Último Indulto (Mutilado). " +
      "Se a mesa achar que este era um duelo que o personagem não escolheu, o oponente vai embora, e a cena vira um Fio de peso 3.";
    return "A Intenção dele não era a cabeça: " + esc(o.intencao) + " Ele leva o que veio buscar e vai embora; fica um Fio de peso 1.";
  }
  function acerto(a, msg) {
    var D2 = st().duelo; if (!D2) return todos("Duelo", "Nenhum duelo em curso.");
    var o = D2.op, S = inteiro(a.sucessos, 0), arma = inteiro(a.dano, 0), direto = a.direto === "1" || a.direto === true, linhas = [];
    if (o.manobra === "Esquiva") {
      var dr = rolar(o.defesa * 2); S -= dr.sucessos;
      linhas.push("Esquiva de " + esc(o.nome) + ": " + (o.defesa * 2) + " dados → " + fmt(dr) + " = " + dr.sucessos + " a menos.");
      if (S <= 0) { o.contra = true; return todos("Acerto", linhas.join("<br>") + "<br>A Esquiva zera o ataque. No próximo turno ele vem com Contra-ataque."); }
    }
    if (o.esperar) { o.esperar = false; S -= 1; linhas.push("Ele esperava a abertura: +1 de Defesa contra este ataque (1 sucesso a menos)."); if (S <= 0) { o.contra = true; return todos("Acerto", linhas.join("<br>") + "<br>Nenhum sucesso passa."); } }
    var metade = Math.floor(o.fdv / 2);
    if (o.derrotado && o.perfil !== "selvagem" && o.fdv - o.fdvGasta > 0 && (o.fdvDef || 0) < metade && S + arma >= o.folego + (o.vit - o.danoVit)) {
      o.fdvGasta++; o.fdvDef = (o.fdvDef || 0) + 1; S -= 2;
      linhas.push("Derrotado, " + esc(o.nome) + " gasta 1 de Força de Vontade em +2 de Defesa (2 sucessos a menos).");
      if (S <= 0) return todos("Acerto", linhas.join("<br>") + "<br>Ele apara no limite: nenhum sucesso passa.");
    }
    var dano = S + arma, antesV = o.danoVit;
    linhas.push("Dano: " + S + " + " + arma + " = <b>" + dano + "</b>. " + aplicar(o, dano, direto, false));
    var brio = [];
    if (antesV === 0 && o.danoVit > 0) { o.derrotado = true; brio.push("primeiro ferimento: <b>Derrotado</b>"); }
    if (antesV * 2 < o.vit && o.danoVit * 2 >= o.vit) brio.push("metade da Vitalidade");
    var corpo = linhas.join("<br>");
    if (o.vit - o.danoVit <= 0) corpo += "<br><b>" + esc(o.nome) + " está indefeso.</b> O golpe final é de quem lutou com ele.";
    else if (brio.length && o.brios < 2) {
      o.brios++;
      var v = d(10), ajuste = (BRIO[o.perfil] || 0) + (o.cabeca ? 2 : 0) + (a.relogio ? -2 : 0), tot = v + ajuste;
      var res = (tot <= 1 ? "se rende, ajoelha e oferece o pescoço." : (tot <= 3 ? "foge: usa a saída da arena, se houver; senão, tenta Repelir e correr." : (tot <= 5 ? "negocia: oferece algo para parar a luta." : "continua; cada ação violenta custa Força de Vontade, e sem ela se rende.")));
      corpo += "<br>Brio (" + brio.join(", ") + "): d10 = " + v + " " + (ajuste >= 0 ? "+" : "−") + " " + Math.abs(ajuste) + " = <b>" + tot + "</b>: " + esc(o.nome) + " " + res +
        nota("Quem rola os dados dele é " + esc(anterior(msg.who)) + ".");
    }
    todos("Acerto em " + esc(o.nome), corpo);
  }

  // ------------------------------------------------------------ menu
  function menu() {
    var A = av();
    todos("Emulador H25", "<b>Mesa</b> " + botao("Roda e Guardião", "mesa") + botao("Fios", "fios") + botao("Elenco", "elenco") + botao("Tensão +1", "tensao --mudar 1") + botao("−1", "tensao --mudar -1") +
      botao("Exposição +1", "exposicao --mudar 1") + "<br><b>Perguntar</b> " + botao("Oráculo", "oraculo --chance ?{Chance|Equilibrado,equilibrado|Quase impossível,quase_impossivel|Improvável,improvavel|Provável,provavel|Muito provável,muito_provavel|Quase certo,quase_certo} --pergunta ?{Pergunta}") +
      botao("Palavras", "gerar --o palavras") + botao("Evento", "evento") + botao("Complicação?", "comp") +
      "<br><b>Cenas</b> " + botao("Abrir cena", "cena --abrir ?{O que a cena quer?}") + botao("Fechar cena", "cena --fechar ?{Os personagens controlaram a cena?|Sim,sim|Mais ou menos,meio|Não; a cena os arrastou,nao}") + botao("Fim da sessão", "sessao --fim") +
      "<br><b>Gerar</b> " + ["mortal", "imortal", "lugar", "arena", "flashback", "complicacao"].map(function (o) { return botao(o, "gerar --o " + o); }).join("") +
      "<br><b>Luta</b> " + botao("Duelo", "duelo") + botao("Novo turno", "manobra") + botao("Estado", "duelo") +
      "<br><b>Aventura</b> " + (A ? botao("Envelopes", "aventura") + botao("Pistas", "pistas") : Object.keys(D.modulos).map(function (k) { return botao(D.modulos[k].nome, "aventura --iniciar " + k); }).join("")) +
      (A && A.guerra ? botao("Beirute 1975", "guerra") : ""));
  }

  on("chat:message", function (msg) {
    if (msg.type !== "api" || !/^!emu(\s|$)/.test(msg.content)) return;
    try {
      if (!D) return sendChat("Emulador", "/direct " + caixa("Emulador H25", "Falta o script h25e_dados.js (cole-o antes deste)."));
      var partes = msg.content.split(/\s+/), cmd = partes[1] || "", a = args(msg.content);
      switch (cmd) {
        case "": menu(); break;
        case "mesa": mesa(a); break;
        case "oraculo": oraculo(a, msg); break;
        case "evento": evento(a, msg); break;
        case "gerar": gerar(a); break;
        case "comp": complicacao(a, msg); break;
        case "tensao": tensao(a); break;
        case "exposicao": exposicao(a); break;
        case "cena": cena(a, msg); break;
        case "fios": lista("fios", a); break;
        case "elenco": lista("elenco", a); break;
        case "sessao": if (a.fim) fimSessao(); break;
        case "aventura": aventura(a, msg); break;
        case "env": env(a); break;
        case "segredo": segredo(a); break;
        case "pista": pista(a, msg); break;
        case "pistas": listaPistas(a); break;
        case "conversa": conversa(a, msg); break;
        case "acusar": acusar(a, msg); break;
        case "revelar": revelar(a, msg); break;
        case "resolver": resolver(a); break;
        case "relogio": relogioMudar(inteiro(a.mudar, 0), false, "à mão"); break;
        case "guerra": guerra(a); break;
        case "duelo": duelo(a, msg); break;
        case "manobra": manobra(a, msg); break;
        case "ataque": ataque(a, msg); break;
        case "acerto": acerto(a, msg); break;
        default: todos("Emulador H25", "Comando desconhecido: " + esc(cmd) + ". Digite !emu para o menu.");
      }
    } catch (e) {
      log("H25E erro: " + (e.stack || e));
      sendChat("Emulador", "/direct " + caixa("Erro no emulador", esc(e.message || e)));
    }
  });
  on("ready", function () { st(); log("H25E emulador " + VERSAO + " pronto. Digite !emu"); });

  return { versao: VERSAO, _aloca: aloca, _rolar: rolar };
})();
