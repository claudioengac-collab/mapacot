// ============================================================================
// MAPACOT — MAPA AUTOMÁTICO (v=18) — MOTOR (sem tela)
// ----------------------------------------------------------------------------
// ARQUIVO NOVO. Não altera nenhuma função dos outros arquivos: só LÊ as que já existem
// (normalizeBusca, wordScore, ConfUn, MapacotRobo) e entrega ao mapa pelos caminhos de sempre.
//
// PARTE 1 — LEITOR DE PDF POR POSIÇÃO (Fase 1 do estudo): reconstrói cada linha da tabela do
//           orçamento pela posição (x, y) de cada texto, e não pela ordem em que o PDF guardou os
//           textos. Confere quantidade × unitário = total de cada linha e MARCA (nunca corrige
//           sozinho) as que não fecham. Lê a unidade onde ela está (coluna própria).
// PARTE 2 — FORNECEDOR: lê o EMITENTE do PDF (razão social e CNPJ), ignora o comprador e procura
//           o fornecedor no cadastro.
// PARTE 3 — CASAMENTO linha do PDF × insumo do mapa, e estado de cada célula (semáforo).
//
// REGRAS (decididas com o Claudio — não mudar sem avisar):
//  1. Nada entra no mapa antes do Aplicar. O sistema só SUGERE; ele confirma.
//  2. Medida/número diferente nunca é aceito sozinho e nunca é aprendido.
//  3. A conta (× ou ÷) é sempre dele. Nunca converte unidade sozinho.
//  4. Leitura que não fecha a conta é MARCADA, nunca corrigida em silêncio.
// ============================================================================
var MapaAutoMotor = (function () {
  'use strict';

  // ─────────────────────────────────────────────────────────────────
  // 0. UTILIDADES
  // ─────────────────────────────────────────────────────────────────
  function semAcento(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function minusc(s) { return semAcento(s).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function maiusc(s) { return semAcento(s).toUpperCase().replace(/\s+/g, ' ').trim(); }
  function limparTxt(s) { return String(s == null ? '' : s).replace(/[​-‍﻿­]/g, '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim(); }
  // número no formato brasileiro: "1.151,44" -> 1151.44 ; "0,0000" -> 0 ; "-105,90" -> -105.9 ; "4" -> 4
  var NUM_BR = /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?$/;
  function ehNumeroBR(s) { return NUM_BR.test(String(s).trim()); }
  function numeroBR(s) {
    var t = String(s).trim();
    if (!NUM_BR.test(t)) return null;
    return parseFloat(t.replace(/\./g, '').replace(',', '.'));
  }
  function arred2(x) { return Math.round(x * 100) / 100; }
  var CNPJ_RE = /\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/g;
  function soDigitos(s) { return String(s || '').replace(/\D/g, ''); }

  // ─────────────────────────────────────────────────────────────────
  // 1. LEITOR POR POSIÇÃO
  //    Entrada:  paginas = [{ w, h, items: [{ s, x, y, w }] }]   (x, y do pdf.js; y cresce para CIMA)
  //    Saída:    { layout: 'conhecido'|'desconhecido', linhas: [...], emitente: {...}, comprador: {...},
  //                totalDocumento, somaLinhas, motivoIA }
  // ─────────────────────────────────────────────────────────────────
  var TOL_Y = 3.5;

  function agruparLinhas(items, tol) {
    tol = tol == null ? TOL_Y : tol;
    var it = items.filter(function (t) { return limparTxt(t.s) !== ''; })
      .map(function (t) { return { s: limparTxt(t.s), x: t.x, y: t.y, w: t.w || 0 }; })
      .sort(function (a, b) { return (b.y - a.y) || (a.x - b.x); });
    var R = [];
    it.forEach(function (t) {
      var r = null;
      for (var i = R.length - 1; i >= 0; i--) { if (Math.abs(R[i].y - t.y) <= tol) { r = R[i]; break; } if (R[i].y - t.y > tol * 4) break; }
      if (!r) { r = { y: t.y, t: [] }; R.push(r); }
      r.t.push(t);
    });
    R.forEach(function (r) { r.t.sort(function (a, b) { return a.x - b.x; }); });
    R.sort(function (a, b) { return b.y - a.y; });
    return R;
  }
  function textoDaLinha(r) { return r.t.map(function (t) { return t.s; }).join(' '); }

  // papéis das colunas, pelo texto do cabeçalho (sem acento, minúsculo)
  function papelDoCabecalho(label) {
    var l = minusc(label).replace(/\s+/g, ' ');
    if (!l) return 'x';
    if (/total/.test(l)) return 'total';
    if (/descri/.test(l)) return 'desc';
    if (/quant|^qtd|^qtde|^qt\b|^qtd\./.test(l)) return 'qtd';
    if (/com impostos|pre[cç]o com/.test(l)) return 'unit_imp';
    if (/^(un|und|unid|um|med)\.?$|^unidade|^medida|^un\b.*medida/.test(l)) return 'unid';
    if (/^desc(onto)?\.?( unit\.?)?$|^desconto/.test(l)) return 'descv';
    if (/unit|^pr unit|^vl\.? ?unit|valor un/.test(l)) return 'unit';
    if (/^pre[cç]o( r\$)?$|^valor$/.test(l)) return 'unit_alt';
    if (/^produto$/.test(l)) return 'desc_alt';
    return 'x';
  }

  // Monta as células do cabeçalho a partir de uma faixa de linhas em volta da linha-semente
  function celulasDoCabecalho(R, ri) {
    var seed = R[ri];
    var itens = [];
    for (var k = Math.max(0, ri - 3); k <= Math.min(R.length - 1, ri + 3); k++) {
      var dy = R[k].y - seed.y; // >0 acima
      if (dy <= 10 && dy >= -6) R[k].t.forEach(function (t) { itens.push({ s: t.s, x: t.x, w: t.w, y: R[k].y }); });
    }
    itens.sort(function (a, b) { return a.x - b.x || b.y - a.y; });
    var cels = [];
    itens.forEach(function (t) {
      var cx = t.x + t.w / 2, alvo = null;
      for (var i = 0; i < cels.length; i++) {
        var c = cels[i];
        if (Math.abs((c.x0 + c.x1) / 2 - cx) <= 18 && c.ys.indexOf(t.y) < 0) { alvo = c; break; }
      }
      if (!alvo) { alvo = { x0: t.x, x1: t.x + t.w, partes: [], ys: [] }; cels.push(alvo); }
      alvo.partes.push({ s: t.s, y: t.y }); alvo.ys.push(t.y);
      alvo.x0 = Math.min(alvo.x0, t.x); alvo.x1 = Math.max(alvo.x1, t.x + t.w);
    });
    cels.forEach(function (c) {
      c.partes.sort(function (a, b) { return b.y - a.y; });
      c.label = c.partes.map(function (p) { return p.s; }).join(' ');
      c.papel = papelDoCabecalho(c.label);
    });
    // "Produto" só serve de descrição se não houver nenhuma coluna "Descrição"
    var temDesc = cels.some(function (c) { return c.papel === 'desc'; });
    cels.forEach(function (c) { if (c.papel === 'desc_alt') c.papel = temDesc ? 'x' : 'desc'; });
    // "Preço R$" só serve de unitário se não houver coluna de unitário mais clara
    var temUnit = cels.some(function (c) { return c.papel === 'unit'; });
    cels.forEach(function (c) { if (c.papel === 'unit_alt') c.papel = temUnit ? 'x' : 'unit'; });
    return cels;
  }

  function cabecalhoValido(cels) {
    var p = {}; cels.forEach(function (c) { p[c.papel] = (p[c.papel] || 0) + 1; });
    return !!(p.desc && p.qtd && p.total && (p.unit || p.unit_imp));
  }

  function achaCabecalho(R) {
    for (var i = 0; i < R.length; i++) {
      var txtPapeis = R[i].t.map(function (t) { return papelDoCabecalho(t.s); }).filter(function (p) { return p !== 'x'; });
      if (txtPapeis.length < 2) continue;
      var cels = celulasDoCabecalho(R, i);
      if (cabecalhoValido(cels)) return { idx: i, y: R[i].y, cels: cels };
    }
    return null;
  }

  function sobreposicao(a0, a1, b0, b1) { return Math.max(0, Math.min(a1, b1) - Math.max(a0, b0)); }

  // Em qual célula do cabeçalho cai este texto?
  function celulaDoTexto(t, cels, numerico) {
    var x0 = t.x, x1 = t.x + (t.w || 0), melhor = null, ov = 0;
    cels.forEach(function (c) {
      var o = sobreposicao(x0, x1, c.x0, c.x1);
      if (o > ov) { ov = o; melhor = c; }
    });
    if (melhor) return melhor;
    if (!numerico) return null;
    // número sem sobreposição: o cabeçalho numérico mais próximo pela borda direita (número alinhado à direita)
    var best = null, dist = 1e9;
    cels.forEach(function (c) {
      if (['qtd', 'unit', 'unit_imp', 'total', 'descv'].indexOf(c.papel) < 0) return;
      var d = Math.abs(x1 - c.x1);
      if (d < dist) { dist = d; best = c; }
    });
    return dist <= 30 ? best : null;
  }

  var PAPEIS_NUM = { qtd: 1, unit: 1, unit_imp: 1, total: 1, descv: 1 };
  var NAO_PRODUTO_RE = /^(c[oó]d\.?\s*(barras|ref)|obs\b|obs:|ce-|total|sub[\s-]?total|pagamento|vendedor|observa|frete|desconto|acr[eé]scimo|valor total|informa[cç][oõ]es|forma de pagamento|prazo|condi[cç])/i;

  function lerLinhasDaPagina(R, cab, aposY) {
    var linhas = [];
    var ultima = null;
    for (var i = 0; i < R.length; i++) {
      var r = R[i];
      if (r.y >= aposY - 0.01 && aposY !== Infinity) continue; // acima/igual ao cabeçalho
      var desc = [], v = {}, unid = null, ignorados = [], temNumeroForaDeColuna = false;
      r.t.forEach(function (t) {
        var numerico = ehNumeroBR(t.s);
        var c = celulaDoTexto(t, cab.cels, numerico);
        var papel = c ? c.papel : null;
        if (numerico && papel && PAPEIS_NUM[papel]) {
          if (v[papel] === undefined) v[papel] = { val: numeroBR(t.s), txt: t.s };
          return;
        }
        // número+unidade colados na coluna da quantidade ("200,000 MT")
        var colado = /^(-?[\d.]+,\d+)\s*([A-Za-z]{1,4})$/.exec(t.s);
        if (colado && papel === 'qtd') { v.qtd = { val: numeroBR(colado[1]), txt: colado[1] }; unid = colado[2].toUpperCase(); return; }
        if (papel === 'unid') { if (!unid) unid = t.s.replace(/\.$/, '').toUpperCase(); return; }
        if (numerico) { temNumeroForaDeColuna = true; return; } // número solto (sequência, código): nunca é descrição
        if (papel === 'desc' || papel === null) { desc.push(t.s); return; }
        if (papel === 'x') { ignorados.push(t.s); return; }
        ignorados.push(t.s);
      });
      var texto = limparTxt(desc.join(' ')).replace(/\s+[.\-]+$/, '');
      var unitCol = v.unit || v.unit_imp;
      var ehLinha = texto && /[A-Za-zÀ-ÿ]{2,}/.test(texto) && v.qtd && v.total && unitCol && !NAO_PRODUTO_RE.test(texto);
      if (ehLinha) {
        var mc = /^(\d{1,10})\s*-\s+(\S.*)$/.exec(texto);
        var extra = limparTxt(ignorados.join(' '));
        ultima = {
          codigo: mc ? mc[1] : null, descricaoOriginal: texto,
          descricao: mc ? mc[2] : texto, extra: extra || null, qtd: v.qtd.val, qtdTxt: v.qtd.txt, unid: unid,
          unitario: unitCol.val, unitarioTxt: unitCol.txt, total: v.total.val, totalTxt: v.total.txt,
          desconto: v.descv ? v.descv.val : 0, descontoTxt: v.descv ? v.descv.txt : null,
          y: r.y, avisos: []
        };
        linhas.push(ultima);
        continue;
      }
      // continuação da descrição (quebra de linha da descrição): só texto, só coluna de descrição, logo abaixo
      if (ultima && texto && !Object.keys(v).length && !unid && !NAO_PRODUTO_RE.test(texto) && (ultima.y - r.y) <= 16 && ignorados.length === 0) {
        ultima.descricao = limparTxt(ultima.descricao + ' ' + texto);
        ultima.y = r.y;
        continue;
      }
      if (!texto || NAO_PRODUTO_RE.test(texto) || Object.keys(v).length) { if (!/^(c[oó]d\.?\s*barras|obs)/i.test(texto)) ultima = ultima && (ultima.y - r.y) <= 16 && !Object.keys(v).length ? ultima : null; }
    }
    return linhas;
  }

  // Confere a conta da linha. Devolve { ok, motivo, liquido }
  function conferirConta(l) {
    var q = l.qtd, u = l.unitario, t = l.total, d = l.desconto || 0;
    if (!(q > 0) || !(u >= 0) || !(t >= 0)) return { ok: false, motivo: 'valores' };
    var tol = Math.max(0.0111, q * 0.0051, t * 0.002);
    var base = q * u;
    var cand = [base];
    if (d) { cand.push(base - d, base * (1 - d / 100), q * (u - d)); }
    for (var i = 0; i < cand.length; i++) { if (Math.abs(cand[i] - t) <= tol) return { ok: true, comDesconto: i > 0 }; }
    return { ok: false, motivo: 'conta' };
  }

  // ── LEITURA POR IA (Fase 2) ───────────────────────────────────────────────────
  // Transforma o JSON que a função de IA devolveu nas MESMAS linhas do leitor grátis. A IA só COPIA o que está impresso
  // (quantidade, unidade, unitário, desconto, total, emitente); quem refaz quantidade × unitário = total, o desconto e a soma é este código.
  // Aceita a resposta nova (versao 2) e a antiga (só descrição, unidade e preço). Não faz rede e não altera o que recebe.
  // Número que vem do JSON vale como está (27.1 = R$ 27,10); texto segue o padrão brasileiro ("27,10", "1.420").
  function numIA(v) {
    if (typeof v === 'number') return isFinite(v) ? v : NaN;
    if (v === null || v === undefined) return NaN;
    var t = String(v).replace(/R\$|\s/g, '');
    if (t === '' || !/^-?[\d.,]+$/.test(t)) return NaN;
    if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    var n = parseFloat(t);
    return isNaN(n) ? NaN : n;
  }
  function leituraDeIA(parsed, itens) {
    parsed = parsed || {}; itens = itens || parsed.itens || [];
    var v2 = parsed.versao === 2, linhas = [], naoFecha = 0, soma = 0, comTotal = 0;
    itens.forEach(function (oi) {
      if (!oi || !oi.descricao) return;
      var q = numIA(oi.qtd); if (!(q > 0)) q = null;
      var un = numIA(v2 && oi.unitario != null ? oi.unitario : oi.preco);
      var tot = v2 && oi.total != null ? numIA(oi.total) : NaN;
      var desc = v2 ? numIA(oi.desconto) : NaN; if (!(desc > 0)) desc = 0;
      var l = { n: linhas.length + 1, pagina: 1, codigo: '', descricao: String(oi.descricao), descricaoOriginal: String(oi.descricao), qtd: q, qtdTxt: q === null ? '' : String(q).replace('.', ','), unid: oi.unidade ? String(oi.unidade) : '', unitario: un, total: isNaN(tot) ? null : tot, desconto: desc, contaOk: null, comDesconto: false, avisos: [], origem: 'ia' };
      if (v2 && l.qtd > 0 && l.unitario >= 0 && l.total !== null) {
        var cf = conferirConta(l);
        l.contaOk = cf.ok; l.comDesconto = !!cf.comDesconto;
        if (!cf.ok) { l.avisos.push('A conta quantidade × unitário = total não fecha nesta linha.'); naoFecha++; }
        if (l.desconto) l.avisos.push('O PDF traz desconto nesta linha.');
      }
      if (l.total !== null) { soma += l.total; comTotal++; }
      linhas.push(l);
    });
    var patch = { linhas: linhas, layout: 'ia', motivoIA: null, temColunaUnidade: linhas.some(function (l) { return !!l.unid; }), somaConfere: null, linhasSemConta: naoFecha };
    var emitente = null, comprador = null;
    if (v2) {
      var td = numIA(parsed.total_documento), todas = linhas.length > 0 && comTotal === linhas.length;
      patch.somaLinhas = todas ? arred2(soma) : null;
      patch.totalDocumento = isNaN(td) ? null : [td];
      patch.somaConfere = todas && !isNaN(td) ? Math.abs(td - patch.somaLinhas) <= 0.05 : null;
      var e0 = parsed.emitente || {}, c0 = parsed.comprador || {};
      emitente = { cnpj: e0.cnpj || null, razao: e0.razao || null, fantasia: e0.fantasia || null, numero: e0.numero || null, data: e0.data || null };
      comprador = { cnpj: c0.cnpj || null, razao: c0.nome || null };
      // o comprador conhecido nunca é fornecedor (mesma lista do leitor grátis)
      var dEm = soDigitos(emitente.cnpj);
      if ((dEm && COMPRADORES_CNPJ.some(function (c) { return soDigitos(c) === dEm; })) || COMPRADORES_NOME.test(maiusc((emitente.razao || '') + ' ' + (emitente.fantasia || '')))) {
        emitente = { cnpj: null, razao: null, fantasia: null, numero: emitente.numero, data: emitente.data };
      }
    }
    return { patch: patch, emitente: emitente, comprador: comprador, versao: v2 ? 2 : 1 };
  }

  // ── EMITENTE (quem emitiu o orçamento) e COMPRADOR (quem pediu) ───────────────
  var COMPRADORES_CNPJ = ['23.864.271/0001-90']; // PINHEIRO ENGENHARIA IMP EXP LTDA (comprador de todos os PDFs)
  var COMPRADORES_NOME = /PINHEIRO ENGENHARIA/i;
  var ROTULO_COMPRADOR = /cliente|destinat|solicitante|sacado/i;
  var SUFIXO_EMPRESA = /\b(LTDA|S\/A|S\.A\.?|EIRELI|EPP|ME|CIA|COMERCIO|COMERCIAL|IMPORTACAO|REPRESENTACOES|INDUSTRIA|DISTRIBUIDORA|MATERIAIS|ATACADO)\b/i;

  function lerCabecalhoDoDocumento(paginas, yCabecalho) {
    var pg = paginas[0]; if (!pg) return { emitente: {}, comprador: {} };
    var R = agruparLinhas(pg.items);
    var limite = yCabecalho == null ? -1e9 : yCabecalho;
    var topo = R.filter(function (r) { return r.y > limite; });
    var cnpjs = [], i, j;
    for (i = 0; i < topo.length; i++) {
      var tx = textoDaLinha(topo[i]);
      var m, re = new RegExp(CNPJ_RE.source, 'g');
      while ((m = re.exec(tx))) {
        var contexto = [i - 2, i - 1, i].map(function (k) { return k >= 0 ? textoDaLinha(topo[k]) : ''; }).join(' ');
        var ehComprador = COMPRADORES_CNPJ.indexOf(m[0]) >= 0 || (ROTULO_COMPRADOR.test(contexto) && !/razão social|raz[aã]o social|fantasia|estabelecimento/i.test(topo[i].t[0] ? topo[i].t[0].s : ''));
        if (/CNPJ\/CPF|CPF\/CNPJ/i.test(tx) && !ehComprador) ehComprador = ROTULO_COMPRADOR.test(contexto);
        cnpjs.push({ cnpj: m[0], linha: i, comprador: ehComprador });
      }
    }
    var emit = null, comp = null;
    cnpjs.forEach(function (c) { if (!c.comprador && !emit) emit = c; if (c.comprador && !comp) comp = c; });
    var emitente = { cnpj: emit ? emit.cnpj : null, razao: null, fantasia: null };
    var comprador = { cnpj: comp ? comp.cnpj : null, nome: null };
    // 1) "Razão Social: ..." (AGRO BOI)
    for (i = 0; i < topo.length && !emitente.razao; i++) {
      var ts = topo[i].t;
      for (j = 0; j < ts.length; j++) {
        if (/^raz[aã]o social:?$/i.test(minusc(ts[j].s).replace(/^raz.o/, 'razao')) || /^razao social:?$/i.test(minusc(ts[j].s))) {
          var val = ts.slice(j + 1).filter(function (t) { return !/:$/.test(t.s); })[0];
          if (val) { emitente.razao = limparTxt(val.s); }
          break;
        }
      }
    }
    var iniComprador = topo.length;
    for (i = 0; i < topo.length; i++) { if (ROTULO_COMPRADOR.test(textoDaLinha(topo[i]).slice(0, 40)) && !/fantasia|raz/i.test(textoDaLinha(topo[i]).slice(0, 10))) { iniComprador = i; break; } }
    for (i = 0; i < iniComprador; i++) {
      var tf = topo[i].t;
      for (j = 0; j < tf.length; j++) {
        if (/^fantasia:?$/i.test(minusc(tf[j].s)) && tf[j + 1] && !emitente.fantasia) { emitente.fantasia = limparTxt(tf[j + 1].s); }
      }
    }
    // 2) primeira linha do topo com cara de nome de empresa (antes do bloco do comprador)
    if (!emitente.razao) {
      for (i = 0; i < topo.length; i++) {
        var linha = textoDaLinha(topo[i]);
        if (ROTULO_COMPRADOR.test(linha) && !/^.{0,3}(cnpj)/i.test(linha)) break;
        if (/^(documento|n[aã]o [eé]|or[cç]amento|cota[cç][aã]o|p[aá]gina|emiss|n[ºo°]?\s*or)/i.test(minusc(linha))) continue;
        if (/cnpj|endere|fone|e-?mail|munic|cidade|bairro|cep|inscri|vendedor|data|validade/i.test(minusc(linha).slice(0, 14))) continue;
        if (SUFIXO_EMPRESA.test(maiusc(linha)) && linha.length > 6 && linha.length < 140) { emitente.razao = linha.replace(/\s*CNPJ:.*$/i, ''); break; }
      }
    }
    // 3) linha logo acima do CNPJ do emitente
    if (!emitente.razao && emit) {
      var acima = topo[emit.linha - 1];
      if (acima) { var ta = textoDaLinha(acima); if (ta.length > 3 && !/cota[cç][aã]o|or[cç]amento/i.test(ta)) emitente.razao = ta; }
    }
    if (emitente.razao) emitente.razao = limparTxt(emitente.razao);
    // comprador (apenas informativo)
    var linhaComp = null;
    topo.forEach(function (r) { var t = textoDaLinha(r); if (!linhaComp && COMPRADORES_NOME.test(t)) linhaComp = t; });
    if (linhaComp) { var mm = /PINHEIRO ENGENHARIA[A-Z.\s]*?LTDA/i.exec(linhaComp); comprador.nome = mm ? limparTxt(mm[0]) : 'PINHEIRO ENGENHARIA'; }
    // número e data do orçamento (somente quando estiverem escritos no PDF; nunca inventa)
    var numero = null, data = null, flat = topo.map(textoDaLinha).join(' | ');
    function valorAbaixo(rotuloRe, valorRe) {
      for (var a = 0; a < topo.length; a++) {
        for (var b = 0; b < topo[a].t.length; b++) {
          var rot = topo[a].t[b];
          if (!rotuloRe.test(minusc(rot.s))) continue;
          for (var k = a + 1; k < Math.min(topo.length, a + 3); k++) {
            for (var q = 0; q < topo[k].t.length; q++) {
              var c = topo[k].t[q];
              if (Math.abs(c.x - rot.x) <= 25 && valorRe.test(c.s) && (topo[a].y - topo[k].y) <= 30) return c.s.match(valorRe)[0];
            }
          }
        }
      }
      return null;
    }
    var mn = /Or[cç]amento\s*(?:de Venda)?\s*n[ºo°]?\.?\s*:?\s*\|?\s*(\d{4,})/i.exec(flat) || /N[ºo°]\s*Or[cç]amento\s*[|:\s]*\|?\s*(\d{4,})/i.exec(flat) || /DAV:?\s*0*(\d{4,})/i.exec(flat);
    if (mn) numero = mn[1];
    if (!numero) numero = valorAbaixo(/^(n[ºo°]?\s*)?or[cç]amento( de venda)?$/, /^\d{4,}$/);
    var md = /(?:Emiss[aã]o|Data(?: Or[cç]amento| de Emiss[aã]o)?|Data)\s*:?\s*\|?\s*(\d{2}\/\d{2}\/\d{4})/i.exec(flat);
    if (md) data = md[1];
    if (!data) data = valorAbaixo(/^data( or[cç]amento| de emiss[aã]o)?$|^emiss[aã]o$/, /^\d{2}\/\d{2}\/\d{4}$/);
    emitente.numero = numero; emitente.data = data;
    return { emitente: emitente, comprador: comprador };
  }

  function somaDoDocumento(R) {
    // total do documento escrito no PDF (para conferir a soma das linhas): "SubTotal", "Total", "TOTAL LÍQUIDO"…
    var achados = [];
    R.forEach(function (r) {
      for (var i = 0; i < r.t.length; i++) {
        if (/^(sub[\s-]?total|total( bruto| geral| l[ií]quido| produtos)?|vl\.? total)$/i.test(minusc(r.t[i].s).replace(/:$/, ''))) {
          for (var j = i + 1; j < r.t.length; j++) { if (ehNumeroBR(r.t[j].s)) { achados.push({ rotulo: r.t[i].s, valor: numeroBR(r.t[j].s) }); break; } }
        }
      }
    });
    return achados;
  }

  function lerPDF(paginas) {
    var res = { layout: 'desconhecido', linhas: [], emitente: {}, comprador: {}, motivoIA: null, totalDocumento: null, somaLinhas: 0, paginas: paginas.length };
    var temTexto = paginas.some(function (p) { return p.items && p.items.some(function (t) { return limparTxt(t.s) !== ''; }); });
    if (!temTexto) { res.motivoIA = 'sem_texto'; return res; }
    var cab = null, todas = [], cabPrimeira = null, docTotal = null;
    paginas.forEach(function (pg, pi) {
      var R = agruparLinhas(pg.items);
      var c = achaCabecalho(R);
      if (c) { cab = c; if (!cabPrimeira) cabPrimeira = c; }
      if (!cab) return;
      var aposY = c ? c.y : Infinity;
      // linhas da página (abaixo do cabeçalho; sem cabeçalho nesta página usa o da anterior)
      var linhas = lerLinhasDaPagina(R, cab, c ? aposY : Infinity);
      linhas.forEach(function (l) { l.pagina = pi + 1; todas.push(l); });
      var st = somaDoDocumento(R); if (st.length) docTotal = (docTotal || []).concat(st);
    });
    var dadosCab = lerCabecalhoDoDocumento(paginas, cabPrimeira ? cabPrimeira.y : null);
    res.emitente = dadosCab.emitente; res.comprador = dadosCab.comprador;
    if (!cabPrimeira || !todas.length) { res.motivoIA = 'layout'; return res; }
    res.layout = 'conhecido';
    var temUnidadeColuna = cabPrimeira.cels.some(function (c) { return c.papel === 'unid'; });
    res.temColunaUnidade = temUnidadeColuna;
    var naoFecha = 0, soma = 0;
    todas.forEach(function (l, i) {
      l.n = i + 1;
      var cf = conferirConta(l);
      l.contaOk = cf.ok; l.comDesconto = !!cf.comDesconto;
      if (!cf.ok) { l.avisos.push('A conta quantidade × unitário = total não fecha nesta linha.'); naoFecha++; }
      if (l.desconto && l.desconto !== 0) l.avisos.push('O PDF traz desconto nesta linha.');
      soma += l.total;
    });
    // compatibilidade com o que já foi ensinado pelo leitor antigo, que grudava a coluna de referência na descrição
    todas.forEach(function (l) { if (l.extra) l.descricaoComRef = limparTxt(l.descricao + ' ' + l.extra); });
    res.linhas = todas; res.somaLinhas = arred2(soma);
    // a soma das linhas deve bater com algum dos totais escritos no rodapé do PDF (conferência independente)
    res.totalDocumento = docTotal ? docTotal.map(function (d) { return d.valor; }) : null;
    res.somaConfere = docTotal ? docTotal.some(function (d) { return Math.abs(d.valor - res.somaLinhas) <= 0.05; }) : null;
    res.linhasSemConta = naoFecha;
    if (naoFecha) res.motivoIA = 'conta';
    return res;
  }


  // ─────────────────────────────────────────────────────────────────
  // 2. FORNECEDOR: quem é o emitente do PDF no cadastro?
  // ─────────────────────────────────────────────────────────────────
  var ABREV = { MAT: 'MATERIAL', MATS: 'MATERIAIS', CONSTR: 'CONSTRUCAO', COM: 'COMERCIO', COML: 'COMERCIAL', IMP: 'IMPORTACAO', EXP: 'EXPORTACAO',
    IND: 'INDUSTRIA', DIST: 'DISTRIBUIDORA', REP: 'REPRESENTACOES', REPRES: 'REPRESENTACOES', ELET: 'ELETRICOS', FERR: 'FERRAGENS', MAQ: 'MAQUINAS', PROD: 'PRODUTOS', SERV: 'SERVICOS' };
  var SEM_VALOR = { LTDA: 1, ME: 1, EPP: 1, EIRELI: 1, SA: 1, S: 1, A: 1, E: 1, DE: 1, DA: 1, DO: 1, DAS: 1, DOS: 1, EM: 1, CNPJ: 1, FILIAL: 1 };
  function tokensForn(nome) {
    var t = maiusc(nome).replace(/&/g, ' E ').replace(/[^A-Z0-9\s]/g, ' ');
    var out = [], vistos = {};
    t.split(/\s+/).filter(Boolean).forEach(function (w) {
      w = ABREV[w] || w;
      if (SEM_VALOR[w] || vistos[w]) return;
      vistos[w] = 1; out.push(w);
    });
    return out;
  }
  function casaToken(a, b) { return a === b || (a.length >= 3 && b.length >= 3 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)); }
  var GENERICAS = { IMPORTACAO: 1, EXPORTACAO: 1, COMERCIO: 1, COMERCIAL: 1, MATERIAL: 1, MATERIAIS: 1, CONSTRUCAO: 1, DISTRIBUIDORA: 1, INDUSTRIA: 1,
    REPRESENTACOES: 1, PRODUTOS: 1, SERVICOS: 1, MAQUINAS: 1, FERRAGENS: 1, ELETRICOS: 1, EMPRESA: 1, ATACADO: 1 };
  function pesoTok(t) { return GENERICAS[t] ? 0.35 : 1; }
  function somaPesos(A) { return A.reduce(function (a, t) { return a + pesoTok(t); }, 0); }
  // quanto de cada nome aparece no outro (as palavras genéricas pesam menos; "AGRO"+"BOI" casa com "AGROBOI")
  function pontuarForn(A, B) {
    if (!A.length || !B.length) return 0;
    var usadosB = {}, casado = 0, i, j;
    for (i = 0; i < A.length; i++) {
      var ok = false;
      if (i + 1 < A.length) {
        var junto = A[i] + A[i + 1];
        for (j = 0; j < B.length; j++) { if (!usadosB[j] && junto === B[j]) { usadosB[j] = 1; casado += pesoTok(A[i]) + pesoTok(A[i + 1]); i++; ok = true; break; } }
        if (ok) continue;
      }
      for (j = 0; j < B.length && !ok; j++) { if (!usadosB[j] && casaToken(A[i], B[j])) { usadosB[j] = 1; casado += Math.min(pesoTok(A[i]), pesoTok(B[j])); ok = true; } }
    }
    var cobA = casado / somaPesos(A), cobB = casado / somaPesos(B);
    return (cobA + cobB) / 2;
  }
  function chaveCnpj(cnpj) { return 'CNPJ::' + soDigitos(cnpj); }
  // Devolve { estado: 'reconhecido'|'confirmar'|'nao_achou', sugestao, candidatos:[{nome,motivo,score}], motivo }
  function reconhecerFornecedor(emit, cadastro, memCnpj) {
    emit = emit || {}; cadastro = cadastro || []; memCnpj = memCnpj || {};
    var res = { estado: 'nao_achou', sugestao: null, candidatos: [], motivo: '', viaCnpj: false };
    var nomesA = []; if (emit.razao) nomesA.push(tokensForn(emit.razao)); if (emit.fantasia) nomesA.push(tokensForn(emit.fantasia));
    if (emit.cnpj && memCnpj[chaveCnpj(emit.cnpj)]) {
      var lembrado = memCnpj[chaveCnpj(emit.cnpj)];
      var existe = cadastro.filter(function (n) { return maiusc(n) === maiusc(lembrado); })[0];
      if (existe) { res.estado = 'reconhecido'; res.sugestao = existe; res.viaCnpj = true; res.motivo = 'CNPJ ' + emit.cnpj + ' já ensinado'; res.candidatos = [{ nome: existe, motivo: 'CNPJ lembrado', score: 1 }]; return res; }
    }
    if (!nomesA.length) { res.motivo = 'O PDF não traz o nome do emitente.'; return res; }
    var cands = [];
    for (var i = 0; i < cadastro.length; i++) {
      var B = tokensForn(cadastro[i]); if (!B.length) continue;
      var melhor = 0, viaFant = false;
      nomesA.forEach(function (A, ai) { var sc = pontuarForn(A, B); if (sc > melhor) { melhor = sc; viaFant = ai === 1; } });
      if (melhor >= 0.45) cands.push({ nome: cadastro[i], score: melhor, viaFantasia: viaFant, igual: false });
    }
    var tkA = nomesA[0];
    cands.forEach(function (c) {
      var B = tokensForn(c.nome);
      c.igual = !c.viaFantasia && tkA.length === B.length && pontuarForn(tkA, B) === 1;
      c.motivo = c.igual ? 'mesma razão social do PDF' : (c.score >= 0.8 ? 'só muda abreviação, acento ou detalhe' : (c.viaFantasia ? 'parecido com o nome fantasia do PDF' : 'parecido com o nome do PDF'));
    });
    cands.sort(function (a, b) { return b.score - a.score || (a.igual ? -1 : 1) - (b.igual ? -1 : 1) || a.nome.length - b.nome.length; });
    res.candidatos = cands.slice(0, 6);
    if (!cands.length) { res.motivo = 'Nenhum fornecedor parecido no cadastro.'; return res; }
    res.sugestao = cands[0].nome;
    var fortes = cands.filter(function (c) { return c.score >= 0.7; });
    if (fortes.length === 1 && fortes[0].score >= 0.8) { res.estado = 'reconhecido'; res.motivo = cands[0].motivo; }
    else { res.estado = 'confirmar'; res.motivo = 'No seu cadastro há ' + (fortes.length > 1 ? 'mais de um parecido' : 'só um nome parecido'); res.candidatos = (fortes.length ? fortes : cands).slice(0, 6); }
    return res;
  }
  // busca em todo o cadastro de fornecedores: pedaços de palavras em qualquer ordem, sem acento nem maiúscula
  function buscarFornecedores(cadastro, termo, max) {
    var tk = maiusc(termo).replace(/[^A-Z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
    var achados = [];
    if (!tk.length) return { total: 0, lista: [] };
    for (var i = 0; i < (cadastro || []).length; i++) {
      var n = maiusc(cadastro[i]).replace(/[^A-Z0-9\s]/g, ' ');
      var ok = tk.every(function (t) { return n.indexOf(t) >= 0; });
      if (ok) achados.push({ nome: cadastro[i], ini: n.indexOf(tk[0]) === 0 ? 0 : 1 });
    }
    achados.sort(function (a, b) { return a.ini - b.ini || a.nome.length - b.nome.length; });
    return { total: achados.length, lista: achados.slice(0, max || 8).map(function (a) { return a.nome; }) };
  }

  // ─────────────────────────────────────────────────────────────────
  // 3. CASAMENTO linha do PDF × insumo do mapa, e SEMÁFORO de cada célula
  // ─────────────────────────────────────────────────────────────────
  function Robo() { return (typeof MapacotRobo !== 'undefined') ? MapacotRobo : null; }
  function sufixoMedida(n) { return n.replace(/(\d)(LTS?|LITROS?)$/, '$1L').replace(/(\d)(MTS?|METROS?)$/, '$1M').replace(/(\d)KGS$/, '$1KG'); }
  function numIgualAprox(a, b) {
    a = sufixoMedida(a); b = sufixoMedida(b);
    if (a === b) return true;
    if (a.charAt(0) === 'T' || b.charAt(0) === 'T') return false;
    var ma = /^([\d,]+)(.*)$/.exec(a), mb = /^([\d,]+)(.*)$/.exec(b);
    if (!ma || !mb) return false;
    if (ma[1].replace(/^0+(?=\d)/, '') !== mb[1].replace(/^0+(?=\d)/, '')) return false;
    return ma[2] === '' || mb[2] === '' || ma[2] === mb[2];
  }
  // medida diferente: o texto do PDF tem uma medida que o insumo não tem E o insumo tem outra que o PDF não tem
  function medidaDiferente(textoPdf, nomeInsumo) {
    var R = Robo(); if (!R) return null;
    var q = R.tokensDe(textoPdf).nums, c = R.tokensDe(nomeInsumo).nums;
    var faltam = q.filter(function (n) { return !c.some(function (m) { return numIgualAprox(n, m); }); });
    var extras = c.filter(function (m) { return !q.some(function (n) { return numIgualAprox(n, m); }); });
    if (faltam.length && extras.length) return { pdf: faltam, mapa: extras };
    return null;
  }
  function chaveTexto(t) { var R = Robo(); var u = String(t == null ? '' : t).trim().toUpperCase(); return R ? (R.tokensDe(u).seq || u) : u; }

  // placar só pelas palavras (sem números/medidas): mesma cabeça e pelo menos metade das palavras em comum
  function soPalavras(a, b) {
    var pa = maiusc(a).replace(/[^A-Z\s]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 2; });
    var pb = maiusc(b).replace(/[^A-Z\s]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 2; });
    if (!pa.length || !pb.length || pa[0] !== pb[0]) return 0;
    var c = pa.filter(function (w) { return pb.indexOf(w) >= 0; }).length;
    var sc = c / Math.max(pa.length, pb.length);
    return sc >= 0.5 ? sc : 0;
  }
  // ─────────────────────────────────────────────────────────────────
  // 3b. FASE 4 — CASAR DE FORMA MAIS ESPERTA (SÓ SUGESTÃO: vira CONFIRMAR; nunca CERTO sozinho)
  //   (a) limpeza do texto do fornecedor: tira referência, C.A., códigos de modelo e separa medidas coladas ("10CMX10MT")
  //   (b) pelo que o INSUMO DO MAPA exige: marca, cor ou palavra a mais no PDF não atrapalha; palavra do insumo que falta, sim
  //   (c) pelo "parecido com o que você já ensinou" (o histórico dele faz de dicionário de apelidos)
  //   Medida/número diferente continua virando MEDIDA DIFERENTE (nunca entra sozinho). Só roda onde o casamento antigo não achou nada.
  // ─────────────────────────────────────────────────────────────────
  // Apelidos (só os 100% seguros; o resto o sistema aprende do que ele ensinou). Vale para os dois lados da comparação.
  var APELIDOS = { CARRO: 'CARRINHO', CARROS: 'CARRINHO', PLUGUE: 'PLUG', PLUGUES: 'PLUG' };
  function apelido(w) { return Object.prototype.hasOwnProperty.call(APELIDOS, w) ? APELIDOS[w] : w; }
  var RE_MEDIDA_TOK = /^\d+(?:[.,]\d+)?(?:MM|CM|M|MT|MTS|L|LT|LTS|KG|KGS|G|GR|W|V|A|KW|HP|POL|ML|M2|M3|K|KGF|PSI|BAR|AWG)?$/;
  var RE_DIMENSAO_TOK = /^\d+(?:[.,]\d+)?[A-Z]{0,3}(?:X\d+(?:[.,]\d+)?[A-Z]{0,3})+$/;   // 19X33, 100X075MM, 150X150X50, 2440X1220, 10CMX10MT
  // Devolve { texto, tirou:[...] }: o mesmo texto sem referência/código (a medida fica sempre).
  function limparTextoFornecedor(txt) {
    var t = maiusc(String(txt == null ? '' : txt));
    t = t.replace(/(\d(?:[.,]\d+)?[A-Z]{1,3}|["'])\s*X\s*(?=\d)/g, '$1 X ');      // 10CMX10MT → 10CM X 10MT
    t = t.replace(/([A-Z0-9])-(?=[A-Z0-9])/g, '$1 ');                               // M5801B-220V → M5801B 220V
    t = t.replace(/(["”″])(?=[A-Z0-9])/g, '$1 ');                                   // 4.1/2"M0901B → 4.1/2" M0901B
    var tk = t.split(' ').filter(Boolean), out = [], tirou = [];
    for (var i = 0; i < tk.length; i++) {
      var w = tk[i], prox = tk[i + 1] || '', ant = tk[i - 1] || '';
      if (/^(REF|COD|CODIGO|MOD|MODELO|SKU)\.?:?$/.test(w)) { tirou.push(w + (/\d/.test(prox) ? ' ' + prox : '')); if (/\d/.test(prox)) i++; continue; }
      if (/^(REF|COD|MOD)\.?:?[A-Z0-9\/]*\d/.test(w)) { tirou.push(w); continue; }
      if (/^C\.?A\.?:?$/.test(w) && /^\d[\d.]{2,}$/.test(prox)) { tirou.push(w + ' ' + prox); i++; continue; }
      if (/^\d{3,}[\/]\d+$/.test(w)) { tirou.push(w); continue; }                    // 43301/012
      if (/^\d{4,}$/.test(w) && ant !== 'X' && prox !== 'X') { tirou.push(w); continue; } // 62540, 57402155
      if (/^[A-Z0-9]{4,}$/.test(w) && /[A-Z]/.test(w) && /\d/.test(w) && !RE_MEDIDA_TOK.test(w) && !RE_DIMENSAO_TOK.test(w) && !/^\d+[A-Z]{1,3}$/.test(w) && !/^[A-Z]\d{1,2}$/.test(w)) { tirou.push(w); continue; } // DHP485RF1J, F1730
      out.push(w);
    }
    return { texto: out.join(' '), tirou: tirou };
  }
  function abreviacoesDe(txt) { // palavras escritas abreviadas com ponto ("ESMERILH.", "CORR."): podem ser o começo de uma palavra do insumo
    var r = {}, m, re = /(^|[^A-Z])([A-Z]{3,})\.(?=[A-Z\s]|$)/g, t = maiusc(String(txt == null ? '' : txt));
    while ((m = re.exec(t))) r[m[2]] = 1;
    return r;
  }
  function pecasDe(txt, comLimpeza) {
    var R = Robo(); var lim = comLimpeza ? limparTextoFornecedor(txt) : { texto: maiusc(txt), tirou: [] };
    var tk = R.tokensDe(lim.texto), sig = [], vistos = {};
    tk.sig.forEach(function (w) { var c = apelido(w); if (!vistos[c]) { vistos[c] = 1; sig.push(c); } });
    return { sig: sig, nums: tk.nums, tirou: lim.tirou, abrev: abreviacoesDe(txt), seq: tk.seq, limpo: lim.texto };
  }
  function levCurto(a, b) { // distância de edição 0 ou 1 (ou 2 = "longe")
    if (a === b) return 0; var la = a.length, lb = b.length; if (Math.abs(la - lb) > 1) return 2;
    var i = 0; while (i < la && i < lb && a.charAt(i) === b.charAt(i)) i++;
    if (la === lb) return a.slice(i + 1) === b.slice(i + 1) ? 1 : 2;
    return (la > lb ? a.slice(i + 1) === b.slice(i) : b.slice(i + 1) === a.slice(i)) ? 1 : 2;
  }
  function palavraIgual(t, u, abrev) { // t = palavra do insumo; u = palavra do PDF
    if (t === u) return true;
    if (abrev && abrev[u] && t.length > u.length && t.indexOf(u) === 0) return true;
    if (t.length >= 6 && u.length >= 6 && levCurto(t, u) <= 1) return true;
    return false;
  }
  // Quanto da EXIGÊNCIA do insumo está no texto do PDF. null = não serve.
  function coberturaDoInsumo(L, I) {
    var n = I.sig.length; if (!n) return null;
    var ok = [], i, j;
    for (i = 0; i < n; i++) { ok[i] = false; for (j = 0; j < L.sig.length && !ok[i]; j++) ok[i] = palavraIgual(I.sig[i], L.sig[j], L.abrev); }
    for (i = 0; i + 1 < n; i++) { // "EXTRAFORT" no PDF = "EXTRA FORTE" no insumo
      if (ok[i] || ok[i + 1]) continue;
      var junto = I.sig[i] + I.sig[i + 1];
      for (j = 0; j < L.sig.length; j++) { if (L.sig[j].length >= 7 && levCurto(L.sig[j], junto) <= 1) { ok[i] = ok[i + 1] = true; break; } }
    }
    var w = 0, wt = 0, miss = [], casadas = [];
    for (i = 0; i < n; i++) { var peso = i === 0 ? 2 : 1; wt += peso; if (ok[i]) { w += peso; casadas.push(I.sig[i]); } else miss.push(I.sig[i]); }
    var permite = n <= 3 ? 0 : (n <= 5 ? 1 : 2);
    if (!ok[0] || miss.length > permite) return null;
    var faltantes = I.nums.filter(function (m) { return !L.nums.some(function (q) { return numIgualAprox(q, m); }); });
    var extrasPdf = L.nums.filter(function (q) { return !I.nums.some(function (m) { return numIgualAprox(q, m); }); });
    var score = (w + 1.5 * (I.nums.length - faltantes.length)) / (wt + 1.5 * I.nums.length) - 0.05 * miss.length;
    var sobras = L.sig.filter(function (u) { return !I.sig.some(function (t) { return palavraIgual(t, u, L.abrev); }); });
    return { score: score, faltam: miss, faltantes: faltantes, extrasPdf: extrasPdf, sobras: sobras, casadas: casadas };
  }
  function textoPorque(L, cob) {
    var p = 'Casei pelo que o insumo pede';
    var ign = (L.tirou || []).concat((cob && cob.sobras || []).slice(0, 4));
    if (ign.length) p += '; ignorei no PDF: ' + ign.slice(0, 5).join(', ');
    if (cob && cob.faltam && cob.faltam.length) p += '; não achei no PDF: ' + cob.faltam.join(', ');
    if (cob && cob.faltantes && cob.faltantes.length && !(cob.extrasPdf && cob.extrasPdf.length)) p += '; o PDF não diz a medida (' + cob.faltantes.join(', ') + ')';
    return p + '.';
  }
  // Parecido com algo que ele já ensinou: histórico { texto → insumo } só dos insumos que estão no mapa
  function vizinhoEnsinado(L, hist) {
    var porIns = {}, i;
    for (i = 0; i < hist.length; i++) {
      var H = hist[i], A = L.sig, B = H.p.sig; if (!A.length || !B.length) continue;
      var c = 0; A.forEach(function (w) { if (B.indexOf(w) >= 0) c++; });
      if (!c || A[0] !== B[0] && B.indexOf(A[0]) < 0) continue;              // a palavra-cabeça tem que aparecer
      var sim = 2 * c / (A.length + B.length);
      if (!porIns[H.insumo] || porIns[H.insumo].sim < sim) porIns[H.insumo] = { insumo: H.insumo, sim: sim, texto: H.texto };
    }
    var lista = Object.keys(porIns).map(function (k) { return porIns[k]; }).sort(function (a, b) { return b.sim - a.sim; });
    if (!lista.length || lista[0].sim < 0.6) return null;
    if (lista[1] && lista[1].sim >= lista[0].sim - 0.12) return null;         // dois insumos parecidos: não adivinha
    return lista[0];
  }
  // 2ª passada de Fase 4: só linhas e insumos que o casamento antigo deixou sem par. Escreve em out[] (via 'provavel'/'medida').
  function casarMaisEsperto(linhasPdf, rows, aprendizados, out) {
    var R = Robo(); if (!R || !rows.length) return;
    var livres = [], rowsLivres = [], i;
    var ocupadas = {}; out.forEach(function (o) { if (o.rowId) ocupadas[o.rowId] = 1; });
    out.forEach(function (o, k) { if (!o.rowId && !o.perdeu) livres.push(k); });
    rows.forEach(function (r) { if (!ocupadas[r.id]) rowsLivres.push(r); });
    if (!livres.length || !rowsLivres.length) return;
    var itens = rowsLivres.map(function (r) { return { row: r, p: pecasDe(r.nome, false) }; });
    // histórico ensinado que aponta para insumos que estão (livres) no mapa
    var nomeLivre = {}; rowsLivres.forEach(function (r) { nomeLivre[r.nome] = r; });
    var hist = [];
    Object.keys(aprendizados || {}).forEach(function (k) {
      var ins = aprendizados[k]; if (typeof ins !== 'string' || !nomeLivre[ins] || String(k).indexOf('::') >= 0) return;
      hist.push({ texto: k, insumo: ins, p: pecasDe(k, true) });
    });
    var prop = []; // { k, row, score, tipo, porque, origem }
    livres.forEach(function (k) {
      var desc = linhasPdf[k].descricao, L = pecasDe(desc, true);
      if (!L.sig.length) return;
      var cands = [];
      itens.forEach(function (it) { var cb = coberturaDoInsumo(L, it.p); if (cb) cands.push({ row: it.row, cb: cb }); });
      cands.sort(function (a, b) { return b.cb.score - a.cb.score; });
      var esc = null;
      if (cands.length) {
        var emp = cands.filter(function (c) { return c.cb.score >= cands[0].cb.score - 0.08; });
        if (emp.length === 1) esc = emp[0];
        else { // empate: ganha o insumo mais específico (o que casou todas as palavras do outro e mais alguma); senão é ambíguo
          var esp = emp.filter(function (c) { return emp.every(function (d) { return d === c || (c.cb.casadas.length > d.cb.casadas.length && d.cb.casadas.every(function (t) { return c.cb.casadas.indexOf(t) >= 0; })); }); });
          if (esp.length === 1) esc = esp[0];
        }
      }
      if (esc && esc.cb.score >= 0.55) {
        prop.push({ k: k, row: esc.row, score: esc.cb.score, origem: 'limpeza', porque: textoPorque(L, esc.cb), limpo: L.limpo });
        return;
      }
      if (cands.length) return;                                                  // havia candidatos mas ambíguos/fracos: não adivinha
      var viz = hist.length ? vizinhoEnsinado(L, hist) : null;
      if (viz) prop.push({ k: k, row: nomeLivre[viz.insumo], score: viz.sim * 0.9, origem: 'parecido', porque: 'Parecido com “' + viz.texto + '”, que você já ensinou.', limpo: L.limpo });
    });
    prop.sort(function (a, b) { return b.score - a.score; });
    var linhaUsada = {}, rowUsada = {};
    prop.forEach(function (p) {
      if (linhaUsada[p.k] || rowUsada[p.row.id]) return;
      linhaUsada[p.k] = 1; rowUsada[p.row.id] = 1;
      var o = out[p.k]; o.rowId = p.row.id; o.via = 'provavel'; o.score = p.score; o.forte = false; o.origem = p.origem; o.porque = p.porque;
      var md = medidaDiferente(p.limpo, p.row.nome);                              // com o texto LIMPO: código não vira "medida diferente"
      if (md) { o.via = 'medida'; o.medida = md; }
    });
  }

  // Linhas do PDF × linhas (insumos) da grade. rows: [{id, nome}]. Devolve, por linha do PDF:
  // { linhaIdx, rowId|null, via: 'ensinado'|'igual'|'provavel'|'varios'|'medida'|'nenhum', candidatosRows:[rowId...], score }
  function casarLinhasDoPdf(linhasPdf, rows, aprendizados) {
    var R = Robo(); var out = [];
    var nomes = rows.map(function (r) { return r.nome; });
    var porNome = {}; rows.forEach(function (r) { (porNome[r.nome] = porNome[r.nome] || []).push(r.id); });
    var ctx = R ? R.criarContexto({ insumos: nomes.slice(), aprendizados: aprendizados || {} }) : null;
    linhasPdf.forEach(function (l, idx) {
      var o = { linhaIdx: idx, rowId: null, via: 'nenhum', candidatosRows: [], score: 0 };
      if (ctx && nomes.length) {
        var m = R.casarInsumo(l.descricao, ctx);
        if (l.descricaoComRef && !(m.status === 'certo' && m.via === 'ensinado')) {
          var m2 = R.casarInsumo(l.descricaoComRef, ctx);
          if (m2.status === 'certo' && m2.via === 'ensinado') { m = m2; o.textoAprendido = l.descricaoComRef; }
        }
        var ids = function (nome) { return porNome[nome] || []; };
        if (m.status === 'certo') { o.via = m.via === 'ensinado' ? 'ensinado' : 'igual'; o.rowId = ids(m.oficial)[0] || null; o.score = 1; }
        else if (m.status === 'provavel') { o.via = 'provavel'; o.rowId = ids(m.oficial)[0] || null; o.score = m.score; o.forte = m.forte; }
        else if (m.status === 'numero_diferente') { o.via = 'medida'; o.rowId = ids(m.oficial)[0] || null; o.score = m.score; }
        else if (m.status === 'varios') { o.via = 'varios'; o.candidatosRows = (m.candidatos || []).map(function (c) { return ids(c.nome)[0]; }).filter(Boolean); o.rowId = o.candidatosRows[0] || null; o.score = m.score; }
        if (o.rowId) {
          var row = rows.filter(function (r) { return r.id === o.rowId; })[0];
          var md = row ? medidaDiferente(l.descricao, row.nome) : null;
          if (md && (o.via === 'ensinado' || o.via === 'igual' || o.via === 'provavel' || o.via === 'medida')) { o.via = 'medida'; o.medida = md; }
          else if (!md && o.via === 'medida') { o.via = 'provavel'; } // 4M × 4MT: mesma medida escrita de outro jeito; o Robô via diferença, aqui não há
        }
      }
      out.push(o);
    });
    // uma linha do PDF por insumo: fica a de melhor via/pontuação; as outras ficam sem insumo (aparecem na lista "Escolher linha")
    var ordem = { ensinado: 0, igual: 0, provavel: 1, varios: 2, medida: 3, nenhum: 9 };
    var porRow = {};
    out.forEach(function (o) {
      if (!o.rowId) return;
      var a = porRow[o.rowId];
      if (!a || ordem[o.via] < ordem[a.via] || (ordem[o.via] === ordem[a.via] && o.score > a.score)) porRow[o.rowId] = o;
    });
    out.forEach(function (o) { if (o.rowId && porRow[o.rowId] !== o) { o.perdeu = o.rowId; o.rowId = null; o.via = 'nenhum'; } });
    // Fase 4: linhas e insumos que o casamento antigo deixou sem par (sempre para confirmar)
    if (R && ctx && nomes.length) casarMaisEsperto(linhasPdf, rows, aprendizados, out);
    // 2ª passada (só palpite, SEMPRE para confirmar): insumo ainda sem linha recebe a linha livre mais parecida pelo
    // mesmo placar do "Ler com IA" (palavras em comum, limiar 0,35). Nunca vira CERTO.
    if (typeof wordScore === 'function') {
      rows.forEach(function (row) {
        if (porRow[row.id] || out.some(function (o) { return o.rowId === row.id; })) return;
        var melhor = null, ms = 0;
        out.forEach(function (o, i) {
          if (o.rowId || o.perdeu) return;
          var sc = wordScore(linhasPdf[i].descricao, row.nome);
          if (sc === 0) sc = soPalavras(linhasPdf[i].descricao, row.nome); // medida diferente: o texto ainda pode ser o mesmo item (vira MEDIDA DIFERENTE, nunca entra sozinho)
          if (sc >= 0.35 && sc > ms) { ms = sc; melhor = o; }
        });
        if (melhor) {
          melhor.rowId = row.id; melhor.via = 'palpite'; melhor.score = ms;
          var md = medidaDiferente(linhasPdf[melhor.linhaIdx].descricao, row.nome);
          if (md) { melhor.via = 'medida'; melhor.medida = md; }
        }
      });
    }
    return out;
  }

  // Dois textos aprendidos para o mesmo texto do PDF, com insumos diferentes (ex.: balde 13/08 × 24/11)
  // índice das respostas guardadas por texto normalizado (montado uma vez por lista; cada célula consulta em O(1))
  var _idxAprend = { arr: null, n: -1, idx: null };
  function indiceAprend(aprendLinhas) {
    var arr = aprendLinhas || [];
    if (_idxAprend.arr === arr && _idxAprend.n === arr.length && _idxAprend.idx) return _idxAprend.idx;
    var idx = {};
    arr.forEach(function (a) { var k = chaveTexto(a.texto); (idx[k] = idx[k] || []).push(a); });
    _idxAprend = { arr: arr, n: arr.length, idx: idx };
    return idx;
  }
  function conflitoAprendido(texto, aprendLinhas) {
    var k = chaveTexto(texto), vistos = {}, lista = [];
    (indiceAprend(aprendLinhas)[k] || []).forEach(function (a) { if (!vistos[a.insumo]) { vistos[a.insumo] = 1; lista.push({ insumo: a.insumo, data: a.data }); } });
    return lista.length > 1 ? lista : null;
  }
  function dataCurta(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? m[3] + '/' + m[2] : ''; }
  function dataDoAprendido(texto, insumo, aprendLinhas) {
    var k = chaveTexto(texto), d = null;
    (indiceAprend(aprendLinhas)[k] || []).forEach(function (a) { if (a.insumo === insumo && (!d || a.data > d)) d = a.data; });
    return d;
  }

  // ─────────────────────────────────────────────────────────────────
  // 4. GRADE (insumos × fornecedores) com semáforo — função pura da "sessão"
  //    S = { rows:[{id,pop,nome,qt,unid,detalhe,itemId,resolvida}],
  //          pdfs:[{id,nome,leitura,fornecedor:{nome,ignorado},ov:{rowId:{linhaIdx}},aceitos:{rowId:1},confirmados:{rowId:1},contas:{rowId:{op,n,lembrar,certo}}}],
  //          aprendizados:{TEXTO:insumo}, aprendLinhas:[{texto,insumo,data}], aprendUnidade:{}, memoriaContas:{}, mapa:{fornecedores,precos} }
  // ─────────────────────────────────────────────────────────────────
  function CU() { return (typeof ConfUn !== 'undefined') ? ConfUn : null; }
  function fmtN(n) { return CU() ? CU().fmtN(n) : String(n).replace('.', ','); }
  function fmtPrecoMapa(v) {
    var r = arred2(v);
    if (Math.abs(r - v) < 1e-9) return (typeof fmtBRL === 'function') ? fmtBRL(v) : r.toFixed(2).replace('.', ',');
    var t = (Math.round(v * 10000) / 10000).toFixed(4).replace(/0+$/, ''); var p = t.split('.'); if (p[1].length < 2) p[1] += '0';
    return p[0].replace(/(\d)(?=(\d{3})+$)/g, '$1.') + ',' + p[1];
  }
  function fmtMoeda(v) { return 'R$ ' + ((typeof fmtBRL === 'function') ? fmtBRL(v) : v.toFixed(2).replace('.', ',')); }
  function precoLiquido(l) { return l.comDesconto ? Math.round(l.total / l.qtd * 10000) / 10000 : l.unitario; }

  function grade(S) {
    var cu = CU();
    var colunas = [], g = { colunas: colunas, linhas: [], resumo: { v: 0, a: 0, r: 0, s: 0 } };
    var rowsOk = (S.rows || []);
    (S.pdfs || []).forEach(function (pdf) {
      if (pdf.fornecedor && pdf.fornecedor.ignorado) return;
      var ls = (pdf.leitura && pdf.leitura.linhas) || [];
      var auto = casarLinhasDoPdf(ls, rowsOk.filter(function (r) { return r.resolvida !== false; }), S.aprendizados || {});
      var porRowAuto = {}; auto.forEach(function (o) { if (o.rowId) porRowAuto[o.rowId] = o; });
      var ov = pdf.ov || {};
      var linhasUsadasPorOv = {}; Object.keys(ov).forEach(function (rid) { if (ov[rid] && ov[rid].linhaIdx != null) linhasUsadasPorOv[ov[rid].linhaIdx] = rid; });
      pdf._cels = {};
      rowsOk.forEach(function (row) {
        var a = null, linhaIdx = null, escolhido = false;
        if (row.resolvida === false) { pdf._cels[row.id] = { rowId: row.id, pdfId: pdf.id, estado: 's', chip: 'AGUARDA A LISTA', motivo: 'linha_pendente', usar: false, sub: 'Resolva esta linha da lista antes.', acoes: [] }; return; }
        if (ov[row.id] !== undefined) { linhaIdx = ov[row.id].linhaIdx; escolhido = linhaIdx != null; if (escolhido) a = { via: 'escolha', rowId: row.id, linhaIdx: linhaIdx }; }
        else if (porRowAuto[row.id] && linhasUsadasPorOv[porRowAuto[row.id].linhaIdx] === undefined) { a = porRowAuto[row.id]; linhaIdx = a.linhaIdx; }
        var deixouVazia = !a && ov[row.id] !== undefined && ov[row.id].linhaIdx == null;
        pdf._cels[row.id] = a ? montarCelula(S, pdf, row, ls[linhaIdx], a, escolhido)
          : (deixouVazia ? { rowId: row.id, pdfId: pdf.id, estado: 's', chip: 'DEIXADA VAZIA', motivo: 'vazia', usar: false, sub: 'Você deixou esta célula vazia.', acoes: [{ id: 'desfazer_vazia', rot: 'Voltar ao que o sistema achou' }] }
            : { rowId: row.id, pdfId: pdf.id, estado: 's', chip: 'NÃO COTOU', motivo: 'nenhuma', usar: false, sub: 'Nenhuma linha parecida neste PDF.', acoes: [] });
      });
      colunas.push({ pdfId: pdf.id, nome: pdf.fornecedor && pdf.fornecedor.nome || '', arquivo: pdf.nome });
    });
    // 2ª passada: "outros fornecedores" desta mesma rodada + menor preço
    rowsOk.forEach(function (row) {
      var cels = [];
      (S.pdfs || []).forEach(function (pdf) { if (pdf._cels && pdf._cels[row.id]) cels.push(pdf._cels[row.id]); });
      cels.forEach(function (c) {
        if (!c.linha || !c.vmBase) return;
        var outros = [];
        cels.forEach(function (o) { if (o !== c && o.linha && o.precoPdf > 0 && o.estado !== 's') { var pdfO = (S.pdfs || []).filter(function (p) { return p.id === o.pdfId; })[0]; outros.push({ nome: pdfO && pdfO.fornecedor && pdfO.fornecedor.nome || '', valor: o.precoFinal || o.precoPdf }); } });
        c.outros = outros;
      });
      var usaveis = cels.filter(function (c) { return c.usar && c.precoFinal > 0; });
      if (usaveis.length) { var mn = Math.min.apply(null, usaveis.map(function (c) { return c.precoFinal; })); usaveis.forEach(function (c) { c.menor = c.precoFinal === mn; }); }
      g.linhas.push({ row: row, celulas: (S.pdfs || []).filter(function (p) { return p._cels && p._cels[row.id]; }).map(function (p) { return p._cels[row.id]; }) });
      cels.forEach(function (c) { g.resumo[c.estado] = (g.resumo[c.estado] || 0) + 1; });
    });
    return g;
  }

  function montarCelula(S, pdf, row, l, a, escolhido) {
    var cu = CU(), via = a.via, c = { rowId: row.id, pdfId: pdf.id, linhaIdx: a.linhaIdx, linha: l, via: via, usar: false, acoes: [], sub: '', estado: 'v', chip: 'CERTO', motivo: via, origem: a.origem || null };
    var fornNome = pdf.fornecedor && pdf.fornecedor.nome || '';
    var precoPdf = precoLiquido(l); c.precoPdf = precoPdf; c.precoFinal = precoPdf;
    var temUn = !!(pdf.leitura && pdf.leitura.temColunaUnidade);
    var doc = { temLeitura: true, semUnidade: !temUn };
    var mi = { qt: row.qt, unid: row.unid };
    var oi = { preco: precoPdf, qtd: l.qtd, unidade: l.unid ? l.unid : (temUn ? undefined : null) };
    var vm = cu ? cu.avaliar({ oi: oi, mi: mi, doc: doc, outros: [], aprendUnid: S.aprendUnidade || null }) : null;
    c.vmBase = vm; c.vm = vm;
    // texto da linha "unidade e quantidade"
    if (vm) c.un = textoUnidade(vm, l, temUn);
    // ── o vínculo precisa da sua confirmação? ──
    c.textoAprend = a.textoAprendido || l.descricao;
    var dup = (via === 'ensinado' || via === 'igual') ? conflitoAprendido(c.textoAprend, S.aprendLinhas) : null;
    var dataAnt = dataDoAprendido(c.textoAprend, row.nome, S.aprendLinhas);
    var confirmado = !!(pdf.confirmados && pdf.confirmados[row.id]) || escolhido;
    var aceito = !!(pdf.aceitos && pdf.aceitos[row.id]);
    if (via === 'medida' && !(a.medida == null && escolhido)) {
      var md = a.medida || medidaDiferente(l.descricao, row.nome);
      if (md || via === 'medida') {
        c.medida = md;
        c.motivo = 'medida';
        c.sub = (md ? medidaTxt(md) : 'Medida diferente.') + (dataAnt ? ' Você aceitou isso antes em ' + dataCurta(dataAnt) + '.' : '') + (a.porque ? ' ' + a.porque : '');
        if (!aceito) { c.estado = 'r'; c.chip = 'MEDIDA DIFERENTE'; c.acoes.push({ id: 'aceitar', rot: 'Aceitar mesmo assim' }); return c; }
        c.aceita = true;
      }
    } else if (escolhido && via === 'escolha') {
      var md2 = medidaDiferente(l.descricao, row.nome);
      if (md2 && !aceito) { c.medida = md2; c.motivo = 'medida'; c.estado = 'r'; c.chip = 'MEDIDA DIFERENTE'; c.sub = medidaTxt(md2); c.acoes.push({ id: 'aceitar', rot: 'Aceitar mesmo assim' }); return c; }
      if (md2) { c.medida = md2; c.aceita = true; }
    }
    var precisaConfirmar = null;
    if (!confirmado) {
      if (dup) { precisaConfirmar = 'duas_respostas'; c.sub = 'Duas respostas guardadas: ' + dup.map(function (d) { return '“' + d.insumo + '”' + (d.data ? ' (' + dataCurta(d.data) + ')' : ''); }).join(' e ') + '.'; }
      else if (via === 'provavel' || via === 'palpite' || via === 'varios') { precisaConfirmar = via; c.sub = via === 'varios' ? 'Mais de um insumo parecido: confirme este ou troque.' : 'O sistema acha que esta linha é deste insumo. Confirme ou troque.' + (a.porque ? ' ' + a.porque : ''); }
      else if (l.comDesconto) { precisaConfirmar = 'desconto'; c.sub = 'O PDF traz desconto nesta linha: o valor proposto é o líquido (total ÷ quantidade).'; }
    }
    if (precisaConfirmar) {
      c.estado = 'a'; c.chip = 'CONFIRMAR'; c.motivo = precisaConfirmar;
      c.acoes.push({ id: 'confirmar', rot: dup ? 'Usar o mais recente' : 'Confirmar esta linha' });
      return c;
    }
    // ── conferência de unidade, quantidade e preço (a conta é sempre dele) ──
    var conta = pdf.contas && pdf.contas[row.id];
    if (!conta && cu) { var mem = cu.contaDaMemoria(S.memoriaContas || {}, fornNome, l.descricao, mi, S.aprendUnidade || null); if (mem) conta = mem; }
    var calc = (conta && !conta.certo && vm) ? cu.calcConta(vm, conta) : null;
    c.conta = conta || null; c.calc = calc;
    if (calc && calc.estado === 'ok') {
      c.precoFinal = calc.resultado; c.nota = cu.notaConta(vm, calc); c.estado = 'v'; c.chip = conta.mem ? 'CONTA LEMBRADA' : 'CONTA APLICADA'; c.usar = true;
      c.per = 'por ' + (row.unid || 'unidade do mapa');
      c.sub = 'R$ ' + fmtPrecoMapa(precoPdf) + (vm.uP ? ' por ' + vm.uP : '') + (calc.op === 'div' ? ' ÷ ' : ' × ') + fmtN(calc.n) + ' = ' + fmtMoeda(calc.resultado) + ' por ' + (row.unid || 'unidade') + '.';
      c.acoes.push({ id: 'refazer_conta', rot: 'Trocar a conta' });
    } else if (vm && vm.flagged && !(conta && conta.certo)) {
      c.estado = 'a'; c.chip = vm.sug && vm.sug.op ? 'CONFIRMAR CONTA' : 'CONFIRMAR'; c.motivo = 'conta';
      c.per = vm.uP ? 'por ' + vm.uP + ', como veio' : 'sem unidade no PDF';
      if (vm.sug && vm.sug.op) { var res = cu.aplicar(precoPdf, vm.sug.op, vm.sug.n); c.sub = 'Sugestão: ' + (vm.sug.op === 'div' ? '÷ ' : '× ') + fmtN(vm.sug.n) + (res ? ' = ' + fmtMoeda(res) + ' por ' + (row.unid || 'unidade') : '') + '. Você confirma.'; c.acoes.push({ id: 'usar_conta', rot: 'Usar ' + (vm.sug.op === 'div' ? '÷ ' : '× ') + fmtN(vm.sug.n), op: vm.sug.op, n: vm.sug.n }); }
      else c.sub = 'Unidade, quantidade ou preço pedem a sua conferência.';
    } else {
      c.usar = true; c.estado = c.aceita ? 'r' : 'v'; c.chip = c.aceita ? 'MEDIDA ACEITA NESTA RODADA' : 'CERTO';
      if (!c.aceita) c.sub = via === 'ensinado' ? ('já sabia' + (dataAnt ? ' · ' + dataCurta(dataAnt) : '')) : (via === 'igual' ? 'igual ao insumo' : 'confirmado por você');
      if (conta && conta.certo) c.sub = 'Você disse: está certo como está.';
    }
    if (c.usar && !(c.precoFinal > 0)) { c.usar = false; }
    // Detalhe do valor: o texto do fornecedor (+ a origem da conta). Se ele digitou outro texto na janela da célula (pdf.detalhesUsr), vale o dele.
    c.detalheAuto = String(l.descricao).replace(/\s+/g, ' ').trim().toUpperCase() + (c.nota ? ' · ' + String(c.nota).toUpperCase() : '');
    var detRaw = pdf.detalhesUsr ? pdf.detalhesUsr[row.id] : undefined;
    c.detalheEditado = detRaw !== undefined && detRaw !== null && normDetalheUsr(detRaw) !== textoDet(c.detalheAuto);
    c.detalheUsr = c.detalheEditado ? normDetalheUsr(detRaw) : null;
    c.detalhe = c.usar ? (c.detalheEditado ? c.detalheUsr : c.detalheAuto) : '';
    return c;
  }
  function medidaTxt(md) {
    // mostra só as medidas com unidade (23MM, 12L…); códigos soltos de referência (40370, 023) ficam de fora quando há medida com unidade
    var fil = function (a) { var u = a.filter(function (x) { return /[A-Za-z"]/.test(String(x)); }); return u.length ? u : a; };
    return 'A medida do PDF (' + fil(md.pdf).join(', ') + ') não é a do insumo (' + fil(md.mapa).join(', ') + ').';
  }
  function textoUnidade(vm, l, temUn) {
    var q = vm.qP, u = vm.uP, qm = vm.qM, um = vm.uM;
    if (q === null || q === undefined) return { tipo: 'info', rot: 'Quantidade não lida', txt: 'O PDF não trouxe quantidade para conferir.' };
    var pdf = 'PDF ' + fmtN(q) + (u ? ' ' + u : ', sem unidade'), mapa = 'mapa ' + fmtN(qm || 0) + ' ' + um;
    if (vm.sQ && vm.sQ.t === 'multiplo') return { tipo: 'warn', rot: 'Conferir', txt: pdf + ' · ' + mapa + (vm.sU === 'diferente' || !u ? ': unidade diferente. ' : '. ') + fmtN(vm.sQ.maior) + ' ÷ ' + fmtN(vm.sQ.menor) + ' = ' + vm.sQ.fator };
    if (vm.sU === 'diferente') return { tipo: 'warn', rot: 'Conferir', txt: pdf + ' · ' + mapa + (vm.sQ && vm.sQ.t === 'igual' ? ': quantidade igual, só a unidade escrita difere' : ': unidade diferente') };
    if (vm.sQ && vm.sQ.t === 'diferente') return { tipo: 'warn', rot: 'Conferir', txt: pdf + ' · ' + mapa + ': quantidades diferentes' };
    if (!u && !temUn) return { tipo: 'info', rot: 'PDF sem unidade', txt: 'qtd ' + fmtN(q) + (vm.sQ && vm.sQ.t === 'igual' ? ' = mapa ' + fmtN(qm) + ' ' + um : ' · ' + mapa) };
    if (!u) return { tipo: 'info', rot: 'Unidade não lida', txt: pdf + ' · ' + mapa };
    return { tipo: 'ok', rot: 'Confere', txt: pdf + ' · ' + mapa + ': iguais' };
  }

  // ─────────────────────────────────────────────────────────────────
  // 5. APLICAÇÃO: o que entra no mapa e o que o sistema aprende (nada grava aqui; só calcula)
  // ─────────────────────────────────────────────────────────────────
  function planoAplicacao(S, G) {
    var plano = { valores: [], fornecedores: [], aprenderInsumo: [], aprenderConta: [], aprenderCnpj: [], vazias: { medida: 0, naoCotou: 0, confirmar: 0 }, porFornecedor: [] };
    var vistoI = {}, vistoC = {};
    (S.pdfs || []).forEach(function (pdf) {
      if (!pdf._cels || (pdf.fornecedor && pdf.fornecedor.ignorado)) return;
      var nome = pdf.fornecedor && pdf.fornecedor.nome;
      var cont = { pdfId: pdf.id, nome: nome || '', n: 0, de: (S.rows || []).length };
      (S.rows || []).forEach(function (row) {
        var c = pdf._cels[row.id]; if (!c) return;
        if (!c.usar || !nome) {
          if (c.estado === 'r') plano.vazias.medida++; else if (c.estado === 's') plano.vazias.naoCotou++; else if (c.estado === 'a') plano.vazias.confirmar++;
          return;
        }
        cont.n++;
        var valorPlano = { rowId: row.id, fornNome: nome, preco: c.precoFinal, valorTxt: fmtPrecoMapa(c.precoFinal), detalhe: c.detalhe, descPdf: c.linha.descricao, nota: c.nota || null, pdfId: pdf.id };
        if (c.detalheEditado) valorPlano.detalheUsr = c.detalheUsr; // texto que ELE digitou: tem prioridade sobre o do fornecedor
        plano.valores.push(valorPlano);
        // aprendizado de insumo: só o que ele ESCOLHEU/CONFIRMOU e que não é medida diferente
        var confirmouVinculo = (pdf.confirmados && pdf.confirmados[row.id]) || (pdf.ov && pdf.ov[row.id] && pdf.ov[row.id].linhaIdx != null);
        var ensinavel = confirmouVinculo && c.via !== 'ensinado' && !c.medida && !c.aceita && !(S.naoEnsinar && S.naoEnsinar[pdf.id + '|' + row.id]);
        if (ensinavel) { var k = chaveTexto(c.linha.descricao); if (!vistoI[k]) { vistoI[k] = 1; plano.aprenderInsumo.push({ texto: c.linha.descricao, oficial: row.nome, forn: nome, rowId: row.id, pdfId: pdf.id }); } }
        else if (confirmouVinculo && c.via === 'ensinado' && conflitoAprendido(c.textoAprend || c.linha.descricao, S.aprendLinhas)) { var tA = c.textoAprend || c.linha.descricao, k2 = chaveTexto(tA); if (!vistoI[k2]) { vistoI[k2] = 1; plano.aprenderInsumo.push({ texto: tA, oficial: row.nome, forn: nome, rowId: row.id, pdfId: pdf.id, resolveDuplicata: true }); } }
        // aprendizado de conta (se ele deixou "lembrar" marcado)
        var cta = c.conta;
        if (cta && !cta.certo && !cta.mem && cta.lembrar !== false && c.calc && c.calc.estado === 'ok') {
          var kc = (nome + '::' + chaveTexto(c.linha.descricao)); if (!vistoC[kc]) { vistoC[kc] = 1; plano.aprenderConta.push({ forn: nome, texto: c.linha.descricao, op: c.calc.op, n: c.calc.n, unidMapa: row.unid, rowId: row.id, pdfId: pdf.id, nota: c.nota }); }
        }
      });
      plano.porFornecedor.push(cont);
      if (nome) plano.fornecedores.push({ nome: nome, pdfId: pdf.id });
      if (pdf.fornecedor && pdf.fornecedor.lembrarCnpj && pdf.leitura && pdf.leitura.emitente && pdf.leitura.emitente.cnpj && nome) plano.aprenderCnpj.push({ cnpj: pdf.leitura.emitente.cnpj, nome: nome });
    });
    return plano;
  }

  // casos já ensinados com medida diferente, só para os insumos desta rodada (revisão no passo Aplicar)
  function revisarAprendidos(rows, aprendLinhas) {
    var nomes = {}; (rows || []).forEach(function (r) { if (r.nome) nomes[r.nome] = 1; });
    var out = [], vistos = {};
    (aprendLinhas || []).forEach(function (a) {
      if (!nomes[a.insumo]) return;
      var md = medidaDiferente(a.texto, a.insumo); if (!md) return;
      var k = chaveTexto(a.texto) + '>' + a.insumo; if (vistos[k]) return; vistos[k] = 1;
      out.push({ texto: a.texto, insumo: a.insumo, data: a.data, medida: md });
    });
    return out;
  }

  // ─────────────────────────────────────────────────────────────────
  // 6. GRAVAÇÃO NO MAPA (funções puras: recebem o mapa e devolvem um mapa novo; nada é alterado no original)
  // ─────────────────────────────────────────────────────────────────
  function textoDet(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toUpperCase(); }
  // Detalhe digitado por ele: maiúsculas, sem espaço sobrando e sem linha em branco nas pontas; quebras de linha são mantidas. Vazio = sem Detalhe.
  function normDetalheUsr(s) { return String(s == null ? '' : s).replace(/\r/g, '').split('\n').map(function (x) { return x.replace(/[ \t]+/g, ' ').trim(); }).join('\n').trim().toUpperCase(); }
  function vazioTxt(v) { return v === undefined || v === null || String(v).trim() === ''; }
  // plano: { novosItens:[{rowId,descricao,qtd,unid,detalhe}], valores:[{rowId,itemId,fornNome,valorTxt,descPdf,nota,detalheUsr?}], fornecedores:[{nome}] }
  //   detalheUsr (só quando ele editou o Detalhe do valor na janela da célula): vale no lugar do texto do fornecedor; '' = não mexer no Detalhe da célula.
  // ids:   { itens:[...ids novos], forn:[...ids novos] }  (gerados fora, para o resultado ser sempre o mesmo)
  function aplicarNoMapa(m, plano, ids) {
    ids = ids || {};
    var itens = (m.itens || []).slice(), forns = (m.fornecedores || []).slice();
    var precos = Object.assign({}, m.precos), base = Object.assign({}, m.precosBase), perc = Object.assign({}, m.percentuais);
    var det = Object.assign({}, m.detalhes), orc = Object.assign({}, m.detalhesOrc);
    var rowParaItem = {}, novosIds = [], novosEscritos = [];
    (plano.novosItens || []).forEach(function (n, i) {
      var id = (ids.itens && ids.itens[i]) || ('novo_' + i);
      var it = { id: id, num: itens.length + 1, descricao: n.descricao, detalhe: n.detalhe || '', qt: n.qtd || '', unid: n.unid || '' };
      itens.push(it); rowParaItem[n.rowId] = id; novosIds.push(id); novosEscritos.push({ id: id, descricao: it.descricao, qt: it.qt, unid: it.unid, detalhe: it.detalhe });
    });
    // colunas de fornecedor: a que já tem o mesmo nome → a primeira coluna em branco (sem preço) → uma nova no fim
    var fornDe = {}, fornCriados = [], fornNomeados = [], usadosNovos = 0;
    var colunaVazia = function (f) {
      if (f.excluido || !vazioTxt(f.nome)) return false;
      return !Object.keys(precos).some(function (k) { return k.slice(-(f.id.length + 1)) === '_' + f.id && !vazioTxt(precos[k]); });
    };
    (plano.fornecedores || []).forEach(function (f) {
      var k = maiusc(f.nome); if (!k || fornDe[k]) return;
      var ex = forns.filter(function (x) { return !x.excluido && maiusc(x.nome) === k; })[0];
      if (ex) { fornDe[k] = ex.id; return; }
      var vz = forns.filter(function (x) { return !fornDe['#' + x.id] && colunaVazia(x); })[0];
      if (vz) {
        fornNomeados.push({ id: vz.id, nomeAntes: vz.nome || '' });
        forns = forns.map(function (x) { return x.id === vz.id ? Object.assign({}, x, { nome: f.nome }) : x; });
        fornDe[k] = vz.id; fornDe['#' + vz.id] = 1; return;
      }
      var id = (ids.forn && ids.forn[usadosNovos]) || ('fnovo_' + usadosNovos); usadosNovos++;
      forns.push({ id: id, nome: f.nome }); fornCriados.push(id); fornDe[k] = id; fornDe['#' + id] = 1;
    });
    var celulas = [], substituidas = 0, igualJa = 0;
    (plano.valores || []).forEach(function (v) {
      var iid = v.itemId || rowParaItem[v.rowId], fid = fornDe[maiusc(v.fornNome)];
      if (!iid || !fid) return;
      var key = iid + '_' + fid;
      var antes = { key: key, preco: (m.precos || {})[key], base: (m.precosBase || {})[key], perc: (m.percentuais || {})[key], det: (m.detalhes || {})[key], orc: (m.detalhesOrc || {})[key] };
      if (!vazioTxt(antes.preco)) { if (String(antes.preco).trim() === String(v.valorTxt)) igualJa++; else substituidas++; }
      precos[key] = v.valorTxt; base[key] = v.valorTxt; perc[key] = '';
      // Detalhe: o texto do fornecedor (+ a origem da conta). Regra que já existe no sistema: nunca sobrescreve texto digitado por ele.
      var txt = textoDet(v.descPdf); if (txt && v.nota) txt = textoDet(txt + ' · ' + v.nota);
      var atual = String(det[key] == null ? '' : det[key]).trim(), gravadoAntes = orc[key] == null ? null : String(orc[key]).trim();
      var escreveuDet = false;
      if (v.detalheUsr !== undefined && v.detalheUsr !== null) {
        // ELE digitou este texto na janela da célula: vale o dele (mesmo sobre um Detalhe que já estava lá; o desfazer devolve o de antes).
        // Não é registrado como texto do sistema (detalhesOrc): assim, depois, o sistema não troca o texto dele.
        var tu = normDetalheUsr(v.detalheUsr);
        if (tu && atual !== tu) { det[key] = tu; escreveuDet = true; txt = tu; }
      } else if (txt && atual !== txt && !(atual !== '' && gravadoAntes !== atual)) { det[key] = txt; orc[key] = txt; escreveuDet = true; }
      celulas.push({ key: key, antes: antes, escrito: v.valorTxt, detEscrito: escreveuDet ? txt : null });
    });
    var novo = Object.assign({}, m, { itens: itens, fornecedores: forns, precos: precos, precosBase: base, percentuais: perc, detalhes: det, detalhesOrc: orc });
    return { mapa: novo, desfazer: { itensNovos: novosEscritos, fornCriados: fornCriados, fornNomeados: fornNomeados, celulas: celulas }, resumo: { valores: celulas.length, itensNovos: novosIds.length, fornCriados: fornCriados.length, fornNomeados: fornNomeados.length, substituidas: substituidas, igualJa: igualJa } };
  }
  // Desfaz SÓ o que a aplicação escreveu e que ainda está como ela escreveu. Se ele mexeu numa célula depois, a célula dele fica como está.
  function desfazerNoMapa(m, d) {
    var precos = Object.assign({}, m.precos), base = Object.assign({}, m.precosBase), perc = Object.assign({}, m.percentuais);
    var det = Object.assign({}, m.detalhes), orc = Object.assign({}, m.detalhesOrc);
    var volta = function (obj, k, v) { if (v === undefined) delete obj[k]; else obj[k] = v; };
    var desfeitas = 0, mantidas = 0;
    (d.celulas || []).forEach(function (c) {
      if (String(precos[c.key] == null ? '' : precos[c.key]) !== String(c.escrito)) { mantidas++; return; }
      volta(precos, c.key, c.antes.preco); volta(base, c.key, c.antes.base); volta(perc, c.key, c.antes.perc);
      if (c.detEscrito !== null && String(det[c.key] == null ? '' : det[c.key]).trim() === c.detEscrito) { volta(det, c.key, c.antes.det); volta(orc, c.key, c.antes.orc); }
      desfeitas++;
    });
    var temPreco = function (id) { return Object.keys(precos).some(function (k) { return (k.indexOf(id + '_') === 0 || k.slice(-(id.length + 1)) === '_' + id) && !vazioTxt(precos[k]); }); };
    var itens = (m.itens || []).slice(), itensMantidos = 0, itensRemovidos = 0;
    (d.itensNovos || []).forEach(function (n) {
      var it = itens.filter(function (x) { return x.id === n.id; })[0]; if (!it) return;
      var igual = it.descricao === n.descricao && String(it.qt) === String(n.qt) && String(it.unid) === String(n.unid) && String(it.detalhe || '') === String(n.detalhe || '');
      if (igual && !temPreco(n.id)) { itens = itens.filter(function (x) { return x.id !== n.id; }); itensRemovidos++; } else itensMantidos++;
    });
    if (itensRemovidos) itens = itens.map(function (x, i) { return Object.assign({}, x, { num: i + 1 }); }); // só renumera se algum item saiu
    var forns = (m.fornecedores || []).slice();
    var semUso = function (f) { return !temPreco(f.id) && !(m.rodape && m.rodape[f.id] && Object.keys(m.rodape[f.id]).some(function (k) { return !vazioTxt(m.rodape[f.id][k]); })); };
    (d.fornCriados || []).forEach(function (id) { var f = forns.filter(function (x) { return x.id === id; })[0]; if (f && semUso(f)) forns = forns.filter(function (x) { return x.id !== id; }); });
    (d.fornNomeados || []).forEach(function (n) { var f = forns.filter(function (x) { return x.id === n.id; })[0]; if (f && semUso(f)) forns = forns.map(function (x) { return x.id === n.id ? Object.assign({}, x, { nome: n.nomeAntes }) : x; }); });
    // preços de itens que saíram do mapa não ficam soltos
    var idsItens = {}; itens.forEach(function (x) { idsItens[x.id] = 1; });
    return { mapa: Object.assign({}, m, { itens: itens, fornecedores: forns, precos: precos, precosBase: base, percentuais: perc, detalhes: det, detalhesOrc: orc }), desfeitas: desfeitas, mantidas: mantidas, itensRemovidos: itensRemovidos, itensMantidos: itensMantidos };
  }

  // ─────────────────────────────────────────────────────────────────
  // FASE 5 — RODAPÉ PELO CADASTRO (botão separado, depois de fornecedores e valores)
  //   Mexe SÓ em CONTATO e CONDIÇÕES DE PAGAMENTO. NUNCA sobrescreve campo já preenchido.
  //   Cadastro com 1 só opção → preenche; com várias → ele escolhe; nada é gravado antes de APLICAR RODAPÉ.
  //   O valor é COPIADO para o mapa (não fica ligado ao cadastro), igual ao Contato que já se preenche ao escolher o fornecedor.
  // ─────────────────────────────────────────────────────────────────
  var CAMPOS_RODAPE = [
    { campo: 'contato', rotulo: 'CONTATO', cad: 'fornecedorVendedor', max: 1000 },
    { campo: 'condicoesPagamento', rotulo: 'CONDIÇÕES DE PAGAMENTO', cad: 'fornecedorFormasPagamento', max: 200 }
  ];
  // mesma chave que o mapa usa para achar vendedores/formas de pagamento do fornecedor: normalize() = trim + maiúsculas (com acento)
  function chaveFornRodape(nome) { return (typeof normalize === 'function') ? normalize(nome) : String(nome == null ? '' : nome).trim().toUpperCase(); }
  function opcoesRodape(valor) { // aceita lista, texto ou nada; tira vazios e repetidos (sem diferenciar maiúscula/espaços)
    var arr = Array.isArray(valor) ? valor : (valor ? [valor] : []), vistos = {}, out = [];
    arr.forEach(function (x) { var t = String(x == null ? '' : x).trim(), k = t.toUpperCase().replace(/\s+/g, ' '); if (t && !vistos[k]) { vistos[k] = 1; out.push(t); } });
    return out;
  }
  function campoRodape(campo) { return CAMPOS_RODAPE.filter(function (c) { return c.campo === campo; })[0] || null; }
  // Mostra, por fornecedor com nome e por campo, o que o cadastro permite fazer. estado: preenchido | unico | escolher | sem_cadastro | longo
  function planoRodape(m, cad) {
    cad = cad || {}; var rod = (m && m.rodape) || {}, fornecedores = [];
    var resumo = { preenchidos: 0, unicos: 0, escolher: 0, semCadastro: 0, longos: 0 };
    ((m && m.fornecedores) || []).forEach(function (f) {
      if (!f || f.excluido || vazioTxt(f.nome)) return;
      var campos = CAMPOS_RODAPE.map(function (c) {
        var bruto = (rod[f.id] || {})[c.campo], atual = vazioTxt(bruto) ? '' : String(bruto).trim();
        var todas = opcoesRodape((cad[c.cad] || {})[chaveFornRodape(f.nome)]);
        var cabem = todas.filter(function (o) { return o.length <= c.max; });
        var r = { campo: c.campo, rotulo: c.rotulo, estado: '', atual: atual, opcoes: cabem, valor: null, longas: todas.length - cabem.length };
        if (atual) r.estado = 'preenchido';
        else if (!todas.length) r.estado = 'sem_cadastro';
        else if (!cabem.length) r.estado = 'longo';
        else if (todas.length === 1) { r.estado = 'unico'; r.valor = cabem[0]; }
        else r.estado = 'escolher';
        resumo[{ preenchido: 'preenchidos', unico: 'unicos', escolher: 'escolher', sem_cadastro: 'semCadastro', longo: 'longos' }[r.estado]]++;
        return r;
      });
      fornecedores.push({ fornId: f.id, nome: f.nome, campos: campos });
    });
    return { fornecedores: fornecedores, resumo: resumo };
  }
  // escolhas: [{ fornId, campo, valor }]. Só grava onde o campo AINDA está vazio; o resto é pulado e explicado.
  function aplicarRodape(m, escolhas) {
    var rod = Object.assign({}, (m && m.rodape) || {}), feitos = [], pulados = [];
    var forns = {}; ((m && m.fornecedores) || []).forEach(function (f) { if (f && !f.excluido) forns[f.id] = f; });
    var rodOriginal = (m && m.rodape) || {};
    (Array.isArray(escolhas) ? escolhas : []).forEach(function (e) {
      var c = e && campoRodape(e.campo), f = e && forns[e.fornId];
      var valor = e && e.valor != null ? String(e.valor).trim() : '';
      if (!c || !f || !valor) { pulados.push({ fornId: e && e.fornId, campo: e && e.campo, motivo: 'invalido' }); return; }
      if (valor.length > c.max) { pulados.push({ fornId: e.fornId, campo: e.campo, motivo: 'longo' }); return; }
      var obj = rod[e.fornId], atual = obj ? obj[c.campo] : undefined;
      if (!vazioTxt(atual)) { pulados.push({ fornId: e.fornId, campo: e.campo, motivo: 'ja_preenchido' }); return; }
      feitos.push({ fornId: e.fornId, campo: e.campo, antes: atual, objExistia: !!rodOriginal[e.fornId], escrito: valor });
      var novoObj = Object.assign({}, obj || {}); novoObj[c.campo] = valor; rod[e.fornId] = novoObj;
    });
    return { mapa: Object.assign({}, m, { rodape: rod }), desfazer: { campos: feitos }, resumo: { gravados: feitos.length, pulados: pulados } };
  }
  // Desfaz SÓ o que o rodapé escreveu e que ainda está como ele escreveu. Se ele editou depois, fica como está.
  function desfazerRodape(m, d) {
    var rod = Object.assign({}, (m && m.rodape) || {}), desfeitos = 0, mantidos = 0;
    ((d && d.campos) || []).forEach(function (x) {
      var obj = rod[x.fornId]; if (!obj || String(obj[x.campo] == null ? '' : obj[x.campo]).trim() !== x.escrito) { mantidos++; return; }
      var n = Object.assign({}, obj);
      if (x.antes === undefined) delete n[x.campo]; else n[x.campo] = x.antes;
      if (!x.objExistia && !Object.keys(n).length) delete rod[x.fornId]; else rod[x.fornId] = n;
      desfeitos++;
    });
    return { mapa: Object.assign({}, m, { rodape: rod }), desfeitos: desfeitos, mantidos: mantidos };
  }

  return {
    // fornecedor
    reconhecerFornecedor: reconhecerFornecedor, buscarFornecedores: buscarFornecedores, tokensForn: tokensForn, pontuarForn: pontuarForn, chaveCnpj: chaveCnpj,
    // grade e aplicação
    grade: grade, normDetalheUsr: normDetalheUsr, planoAplicacao: planoAplicacao, revisarAprendidos: revisarAprendidos, aplicarNoMapa: aplicarNoMapa, desfazerNoMapa: desfazerNoMapa, planoRodape: planoRodape, aplicarRodape: aplicarRodape, desfazerRodape: desfazerRodape, CAMPOS_RODAPE: CAMPOS_RODAPE, fmtPrecoMapa: fmtPrecoMapa, fmtMoeda: fmtMoeda,
    // casamento
    casarLinhasDoPdf: casarLinhasDoPdf, limparTextoFornecedor: limparTextoFornecedor, medidaDiferente: medidaDiferente, conflitoAprendido: conflitoAprendido, dataCurta: dataCurta, dataDoAprendido: dataDoAprendido, chaveTexto: chaveTexto,
    // leitor
    lerPDF: lerPDF, agruparLinhas: agruparLinhas, conferirConta: conferirConta, leituraDeIA: leituraDeIA, numIA: numIA,
    papelDoCabecalho: papelDoCabecalho, numeroBR: numeroBR, ehNumeroBR: ehNumeroBR,
    // utilidades
    semAcento: semAcento, minusc: minusc, maiusc: maiusc, limparTxt: limparTxt, soDigitos: soDigitos, arred2: arred2,
    COMPRADORES_CNPJ: COMPRADORES_CNPJ
  };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = MapaAutoMotor;
