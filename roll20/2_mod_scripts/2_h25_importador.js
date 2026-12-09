// =====================================================================
// H25 · Importador do Highlander: O Guerreiro Imortal (Edição de Crônicas)
// Mod (API) script para Roll20 Pro. Precisa do script h25_dados.js no mesmo jogo.
//
// Comandos (só o Narrador):
//   !h25 importar   cria handouts, tabelas roláveis e PNJs que ainda não existem
//   !h25 recriar    apaga tudo que o importador criou (prefixo "H25") e cria de novo
//   !h25 apagar     apaga tudo que o importador criou
//   !h25 ajuda      mostra estes comandos
// =====================================================================
/* global on, sendChat, playerIsGM, findObjs, createObj, getObj, log, H25_DADOS */
var H25Importador = H25Importador || (function () {
  "use strict";
  var PREFIXO_PNJ = "H25 · ";
  var URL_HANDOUT = "http://journal.roll20.net/handout/";

  function msg(t) { sendChat("H25", "/w gm " + t, null, { noarchive: true }); }

  function gerarRowId() {
    // mesmo formato do generateRowID dos sheet workers
    // sem "_": o "_" separa as partes do nome do atributo
    var chars = "-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    var t = new Date().getTime(), s = "";
    for (var i = 0; i < 8; i++) { s = chars.charAt(t % chars.length) + s; t = Math.floor(t / chars.length); }
    for (var j = 0; j < 12; j++) s += chars.charAt(Math.floor(Math.random() * chars.length));
    return s;
  }

  function existe(tipo, nome) { return findObjs({ _type: tipo, name: nome })[0]; }

  function apagar() {
    var n = 0;
    findObjs({ _type: "handout" }).forEach(function (o) { if (o.get("name").indexOf("H25 · ") === 0) { o.remove(); n++; } });
    findObjs({ _type: "rollabletable" }).forEach(function (o) {
      if (o.get("name").indexOf("H25-") === 0) {
        findObjs({ _type: "tableitem", _rollabletableid: o.id }).forEach(function (i) { i.remove(); });
        o.remove(); n++;
      }
    });
    findObjs({ _type: "character" }).forEach(function (o) {
      if (o.get("name").indexOf(PREFIXO_PNJ) === 0) {
        findObjs({ _type: "attribute", _characterid: o.id }).forEach(function (a) { a.remove(); });
        o.remove(); n++;
      }
    });
    return n;
  }

  function criarHandouts() {
    var ids = [], novos = [], criados = 0;
    // 1º passo: cria (notes só pode ser definido depois de criar)
    H25_DADOS.handouts.forEach(function (h) {
      var o = existe("handout", h.nome);
      var novo = !o;
      if (novo) { o = createObj("handout", { name: h.nome, inplayerjournals: h.visivel === false ? "" : "all", archived: false }); criados++; }
      ids.push(o); novos.push(novo);
    });
    // 2º passo: escreve o texto com os links entre capítulos
    H25_DADOS.handouts.forEach(function (h, i) {
      if (!novos[i]) return;
      var html = h.html.replace(/@@CAP:(\d+)@@/g, function (m, k) { return URL_HANDOUT + ids[+k].id; });
      ids[i].set("notes", html);
    });
    // índice
    var nomeIndice = "H25 · Índice";
    if (!existe("handout", nomeIndice)) {
      var lista = H25_DADOS.handouts.map(function (h, i) {
        if (!/^H25 · \d+ · /.test(h.nome)) return "";
        return '<li><a href="' + URL_HANDOUT + ids[i].id + '">' + h.nome.replace(/^H25 · \d+ · /, "") + "</a></li>";
      }).join("");
      var tabs = Object.keys(H25_DADOS.tabelas).map(function (t) { return "<li><code>[[1t[" + t + "]]]</code></li>"; }).join("");
      var idx = createObj("handout", { name: nomeIndice, inplayerjournals: "all", archived: false });
      idx.set("notes", "<h1>Highlander: O Guerreiro Imortal</h1><p><i>Edição de Crônicas, v" + H25_DADOS.versao +
        "</i></p><h2>Capítulos</h2><ul>" + lista + "</ul><h2>Tabelas roláveis</h2><p>Digite no chat:</p><ul>" + tabs + "</ul>");
      criados++;
    }
    return criados;
  }

  function criarTabelas() {
    var criadas = 0;
    Object.keys(H25_DADOS.tabelas).forEach(function (nome) {
      if (existe("rollabletable", nome)) return;
      var t = createObj("rollabletable", { name: nome, showplayers: true });
      H25_DADOS.tabelas[nome].forEach(function (item) {
        createObj("tableitem", { _rollabletableid: t.id, name: item, weight: 1 });
      });
      criadas++;
    });
    return criadas;
  }

  function attr(cid, nome, valor, max) {
    var o = { _characterid: cid, name: nome, current: String(valor) };
    if (max !== undefined) o.max = String(max);
    createObj("attribute", o);
  }

  function criarPNJs() {
    var criados = 0;
    H25_DADOS.pnjs.forEach(function (p) {
      var nome = PREFIXO_PNJ + p.nome;
      if (existe("character", nome)) return;
      var c = createObj("character", { name: nome, inplayerjournals: "", controlledby: "", archived: false });
      c.set("bio", "<p><b>" + p.nivel + ".</b> " + p.bio + "</p>");
      c.set("gmnotes", "Criado pelo importador H25. Paradas do livro: O Narrador, Alguns exemplos.");
      attr(c.id, "conceito", p.nivel);
      Object.keys(p.attrs).forEach(function (k) { attr(c.id, k, p.attrs[k]); });
      p.armas.forEach(function (a) {
        var r = "repeating_armas_" + gerarRowId() + "_";
        Object.keys(a).forEach(function (k) { attr(c.id, r + k, a[k]); });
      });
      p.profs.forEach(function (a) {
        var r = "repeating_proficiencias_" + gerarRowId() + "_";
        Object.keys(a).forEach(function (k) { attr(c.id, r + k, a[k]); });
      });
      gravarRepetiveis(c.id, p.repeating);
      p.meritos.forEach(function (m) {
        var r = "repeating_meritos_" + gerarRowId() + "_";
        attr(c.id, r + "nome", m[0]); attr(c.id, r + "pontos", m[1]);
      });
      criados++;
    });
    return criados;
  }

  function gravarRepetiveis(cid, rep) {
    Object.keys(rep || {}).forEach(function (secao) {
      rep[secao].forEach(function (linha) {
        var r = "repeating_" + secao + "_" + gerarRowId() + "_";
        Object.keys(linha).forEach(function (k) { attr(cid, r + k, linha[k]); });
      });
    });
  }

  // Personagens prontos: visíveis para todos e nunca apagados pelo importador (os jogadores vão usá-los).
  function criarPJs() {
    var criados = 0, links = [];
    (H25_DADOS.pjs || []).forEach(function (p) {
      var c = existe("character", p.nome);
      if (!c) {
        c = createObj("character", { name: p.nome, inplayerjournals: "all", controlledby: "", archived: false });
        c.set("bio", p.bio);
        c.set("gmnotes", "Personagem pronto do H25. Para entregar a um jogador: Edit → Can Be Edited & Controlled By.");
        Object.keys(p.attrs).forEach(function (k) { attr(c.id, k, p.attrs[k]); });
        gravarRepetiveis(c.id, p.repeating);
        criados++;
      }
      links.push('<li><a href="http://journal.roll20.net/character/' + c.id + '"><b>' + p.nome + "</b></a> · " + p.caminho + ". " + p.resumo + "</li>");
    });
    var nome = "H25 · Personagens prontos";
    if (H25_DADOS.pjs && !existe("handout", nome)) {
      var h = createObj("handout", { name: nome, inplayerjournals: "all", archived: false });
      h.set("notes", "<h1>Personagens prontos</h1><p>Lisboa, dias de hoje. No último ano, dois estudiosos imortais foram " +
        "encontrados sem cabeça em arquivos da cidade. Cada um destes imortais tem um motivo para se importar.</p><ul>" +
        links.join("") + "</ul><p>Escolha um e peça ao Narrador para passar a ficha para você.</p>");
      criados++;
    }
    return criados;
  }

  function importar() {
    if (typeof H25_DADOS === "undefined") { msg("Falta o script <b>h25_dados.js</b> neste jogo."); return; }
    var h = criarHandouts(), t = criarTabelas(), p = criarPNJs(), j = criarPJs();
    msg("Importação concluída: " + h + " handouts, " + t + " tabelas, " + p + " PNJs e os personagens prontos (" + j + " objetos novos). " +
        "Abra cada ficha uma vez para ela calcular Defesa, Vitalidade e Iniciativa.");
  }

  on("chat:message", function (m) {
    if (m.type !== "api" || m.content.indexOf("!h25") !== 0) return;
    if (!playerIsGM(m.playerid)) { sendChat("H25", "/w \"" + m.who + "\" Só o Narrador pode usar o importador."); return; }
    var cmd = (m.content.split(/\s+/)[1] || "ajuda").toLowerCase();
    if (cmd === "importar") importar();
    else if (cmd === "recriar") { msg(apagar() + " objetos H25 apagados."); importar(); }
    else if (cmd === "apagar") msg(apagar() + " objetos H25 apagados.");
    else msg("<b>H25</b>: <code>!h25 importar</code> · <code>!h25 recriar</code> · <code>!h25 apagar</code>");
  });

  on("ready", function () { log("H25 importador pronto. Use !h25 importar"); });
  return { importar: importar, apagar: apagar };
}());
if (typeof module !== "undefined") module.exports = H25Importador;
