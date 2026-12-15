// ═══════════════════════════════════════════════════════════════════════════
// MAPA AUTOMÁTICO — TELA (React, sem JSX) · v18
// Lista de materiais + PDFs dos fornecedores → mapa de cotação preenchido.
// Motor (leitura posicional, fornecedor, casamento, semáforo, plano): mapacot-11-mapaauto-motor.js
// Reaproveita sem alterar: MapacotRobo (lista), ConfUn (conta × ÷), Banco de Cadastros, Almoxarifado, Criar Pedido.
// Nada é gravado antes do botão APLICAR.
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  var h = React.createElement;
  var useState = React.useState, useEffect = React.useEffect, useMemo = React.useMemo, useRef = React.useRef;
  var VAZIO = [];
  var seqId = 0;

  // ── estilo (uma folha só; celular/tablet: mesma tela, a grade vira cartões por insumo) ──
  var CSS = [
    '.ma-ov{position:fixed;left:0;top:0;right:0;bottom:0;z-index:8000;background:rgba(15,33,71,.55);display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;overflow-x:hidden;padding:24px 12px;box-sizing:border-box;-webkit-overflow-scrolling:touch;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#1b2437}',
    '.ma-ov *{box-sizing:border-box}',
    '.ma-box{width:100%;max-width:1240px;margin:auto;background:#fff;border-radius:12px;box-shadow:0 18px 50px rgba(8,16,40,.35);display:flex;flex-direction:column;min-width:0}',
    '.ma-sub-ov{z-index:8200}',
    '.ma-box-sub{max-width:760px}',
    '.ma-hd{display:flex;align-items:center;gap:12px;padding:16px 22px;border-bottom:1px solid #e1e6f0}',
    '.ma-hd-t{flex:1;min-width:0}',
    '.ma-hd-t b{display:block;font-size:20px;font-weight:800;letter-spacing:.02em;color:#0f2147}',
    '.ma-hd-t span{display:block;font-size:14px;color:#5b6579;margin-top:2px}',
    '.ma-x{width:44px;height:44px;border:1px solid #b6bfd1;background:#fff;border-radius:8px;font-size:20px;line-height:1;cursor:pointer;color:#1b2437;flex-shrink:0}',
    '.ma-passos{display:flex;gap:8px;flex-wrap:wrap;padding:12px 22px;background:#f6f8fc;border-bottom:1px solid #e1e6f0}',
    '.ma-passo{display:inline-flex;align-items:center;gap:8px;padding:6px 14px 6px 8px;border-radius:999px;border:1px solid #b6bfd1;background:#fff;font-size:13px;font-weight:800;letter-spacing:.03em;color:#5b6579}',
    '.ma-passo b{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:#eef1f7;font-size:13px}',
    '.ma-passo.on{background:#0f2147;border-color:#0f2147;color:#fff}',
    '.ma-passo.on b{background:#fff;color:#0f2147}',
    '.ma-passo.ok b{background:#dff3e3;color:#14612a}',
    '.ma-corpo{padding:18px 22px;display:flex;flex-direction:column;gap:16px;min-width:0}',
    '.ma-ft{position:sticky;bottom:0;display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:flex-end;padding:12px 22px;background:#fff;border-top:1px solid #e1e6f0;border-radius:0 0 12px 12px;z-index:2}',
    '.ma-ft-msg{flex:1 1 220px;min-width:0;font-size:13px;color:#5b6579;line-height:1.4}',
    '.ma-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:8px 20px;border-radius:8px;border:1px solid #b6bfd1;background:#fff;color:#1b2437;font-size:14px;font-weight:700;font-family:inherit;cursor:pointer;text-align:center;line-height:1.2}',
    '.ma-btn.p{background:#0f2147;border-color:#0f2147;color:#fff}',
    '.ma-btn.ok{background:#14612a;border-color:#14612a;color:#fff}',
    '.ma-btn.pq{min-height:38px;padding:6px 14px;font-size:13px}',
    '.ma-btn[disabled]{opacity:.45;cursor:not-allowed}',
    '.ma-chip{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;letter-spacing:.03em;border:1px solid;white-space:nowrap}',
    '.ma-chip.v{background:#dff3e3;border-color:#8fd19e;color:#14612a}',
    '.ma-chip.a{background:#fff1cf;border-color:#efc15c;color:#6b3f00}',
    '.ma-chip.r{background:#fde0e0;border-color:#ee9a9a;color:#8f1d1d}',
    '.ma-chip.s{background:#eef1f7;border-color:#b6bfd1;color:#3a4458}',
    '.ma-chip.az{background:#e6edfb;border-color:#9dbbea;color:#1a3a78}',
    '.ma-sec{border:1px solid #d9dfeb;border-radius:10px;padding:16px;display:flex;flex-direction:column;gap:12px;min-width:0}',
    '.ma-sec-t{font-size:12px;font-weight:800;letter-spacing:.05em;color:#5b6579}',
    '.ma-duas{display:flex;gap:16px;flex-wrap:wrap}',
    '.ma-duas>*{flex:1 1 420px;min-width:0}',
    '.ma-nota{font-size:13px;line-height:1.45;color:#5b6579}',
    '.ma-aviso{border-left:4px solid #efc15c;background:#fff8e6;border-radius:0 8px 8px 0;padding:10px 12px;font-size:13px;line-height:1.45;color:#5a3a00}',
    '.ma-erro{border-left:4px solid #d9534f;background:#fdeeee;border-radius:0 8px 8px 0;padding:10px 12px;font-size:13px;line-height:1.45;color:#7a1f1b}',
    '.ma-info{border-left:4px solid #9dbbea;background:#f3f7ff;border-radius:0 8px 8px 0;padding:10px 12px;font-size:13px;line-height:1.45;color:#1f3358}',
    '.ma-abas{display:flex;gap:4px;padding:4px;background:#eef1f7;border-radius:10px;flex-wrap:wrap}',
    '.ma-aba{min-height:40px;padding:0 14px;border:0;border-radius:8px;background:transparent;font-size:13px;font-weight:600;color:#3a4458;font-family:inherit;cursor:pointer}',
    '.ma-aba.on{background:#fff;font-weight:700;color:#0f2147;box-shadow:0 1px 3px rgba(8,16,40,.15)}',
    '.ma-ta{width:100%;height:230px;border:1px solid #b6bfd1;border-radius:8px;padding:12px;font-size:15px;line-height:1.55;color:#1b2437;background:#fff;font-family:Consolas,"Courier New",monospace;resize:vertical}',
    '.ma-drop{border:2px dashed #8d9ab4;border-radius:10px;background:#f6f9ff;padding:18px;text-align:center;cursor:pointer}',
    '.ma-drop.on{background:#e6f0ff;border-color:#1a3a78}',
    '.ma-arq{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid #d9dfeb;border-radius:8px;flex-wrap:wrap}',
    '.ma-arq-n{flex:1 1 200px;min-width:0;font-size:14px;font-weight:700;overflow-wrap:anywhere}',
    '.ma-resumo{display:flex;gap:10px;flex-wrap:wrap}',
    '.ma-card{border:1px solid #d9dfeb;border-radius:10px;padding:16px;display:flex;flex-direction:column;gap:10px;min-width:0}',
    '.ma-card-t{display:flex;gap:10px;align-items:center;flex-wrap:wrap}',
    '.ma-rod-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}',
    '.ma-rod-cel{display:flex;flex-direction:column;gap:6px;min-width:0;border:1px solid #e3e8f2;border-radius:8px;padding:10px;overflow-wrap:anywhere}',
    '.ma-rod-op{display:flex;gap:8px;align-items:center;font-size:14px;cursor:pointer;overflow-wrap:anywhere;min-height:40px}',
    '.ma-rod-op input{flex:0 0 auto;width:22px;height:22px;margin:0}',
    '@media (max-width:640px){.ma-rod-grid{grid-template-columns:minmax(0,1fr)}}',
    '.ma-card-t b{flex:1 1 200px;min-width:0;font-size:15px;overflow-wrap:anywhere}',
    '.ma-kv{display:grid;grid-template-columns:130px minmax(0,1fr);gap:4px 12px;font-size:13px}',
    '.ma-kv dt{color:#5b6579;font-weight:700}',
    '.ma-kv dd{margin:0;overflow-wrap:anywhere}',
    '.ma-acoes{display:flex;gap:8px;flex-wrap:wrap}',
    '.ma-radio{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1.5px solid #d9dfeb;border-radius:8px;cursor:pointer;background:#fff;text-align:left;width:100%;font-family:inherit;font-size:14px;color:#1b2437}',
    '.ma-radio.on{border-color:#0f2147;background:#f3f7ff}',
    '.ma-radio i{display:block;font-style:normal;font-size:12px;color:#5b6579;margin-top:2px}',
    '.ma-in{width:100%;min-height:44px;border:1px solid #b6bfd1;border-radius:8px;padding:8px 12px;font-size:15px;font-family:inherit;color:#1b2437;background:#fff}',
    '.ma-det{width:100%;min-height:64px;border:1px dashed #8d9ab4;border-radius:8px;padding:9px 12px;font-size:15px;line-height:1.4;color:#1b2437;background:#f6f9ff;font-family:inherit;resize:vertical;text-transform:uppercase;box-sizing:border-box;display:block}',
    '.ma-det:focus{outline:2px solid #0f2147;outline-offset:0;border-style:solid;background:#fff}',
    '.ma-grade-wrap{overflow-x:auto;padding-bottom:6px;-webkit-overflow-scrolling:touch}',
    '.ma-linha{display:grid;gap:8px;align-items:start;margin-bottom:10px}',
    '.ma-head{position:sticky;top:0;background:#fff;z-index:1;margin-bottom:4px}',
    '.ma-hdf{font-size:13px;font-weight:800;letter-spacing:.03em;color:#0f2147;padding:4px 2px;display:flex;flex-direction:column;gap:2px;min-width:0;overflow-wrap:anywhere}',
    '.ma-hdf small{font-size:11px;font-weight:600;color:#5b6579;letter-spacing:0}',
    '.ma-lc{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border:1px solid #d9dfeb;border-radius:8px;background:#f6f8fc;min-width:0;align-items:flex-start}',
    '.ma-cel{border:1px solid;border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:6px;min-width:0;align-items:flex-start}',
    '.ma-pr{font-size:18px;font-weight:800;color:#0f2147;display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
    '.ma-per{font-size:12px;font-weight:600;color:#5b6579}',
    '.ma-best{font-size:11px;font-weight:800;letter-spacing:.05em;color:#fff;background:#0f2147;border-radius:4px;padding:2px 6px}',
    '.ma-tx{font-size:13px;line-height:1.35;color:#3a4458;overflow-wrap:anywhere}',
    '.ma-sub{font-size:13px;line-height:1.35;font-weight:600;overflow-wrap:anywhere}',
    '.ma-fl{display:none;font-size:12px;font-weight:800;letter-spacing:.03em;color:#0f2147;overflow-wrap:anywhere}',
    '.ma-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:#3a4458;align-items:center}',
    '.ma-seg{display:inline-flex;border:1.5px solid #0f2147;border-radius:8px;overflow:hidden}',
    '.ma-seg button{min-height:40px;padding:0 14px;border:0;background:#fff;color:#0f2147;font-weight:700;font-size:13px;font-family:inherit;cursor:pointer}',
    '.ma-seg button.on{background:#0f2147;color:#fff}',
    '.ma-fila{display:flex;gap:6px;flex-wrap:wrap}',
    '.ma-fila button{width:36px;height:36px;border-radius:50%;border:2px solid #b6bfd1;background:#fff;font-weight:800;font-size:13px;cursor:pointer;font-family:inherit}',
    '.ma-tab{width:100%;border-collapse:collapse;font-size:13px}',
    '.ma-tab th{text-align:left;font-size:11px;letter-spacing:.05em;color:#5b6579;padding:6px 8px;border-bottom:1px solid #d9dfeb}',
    '.ma-tab td{padding:8px;border-bottom:1px solid #eef1f7;vertical-align:top;overflow-wrap:anywhere}',
    '.ma-lista-esc{max-height:300px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding:2px}',
    '@media (max-width:900px){',
    ' .ma-ov{padding:0}',
    ' .ma-box{border-radius:0;min-height:100%;box-shadow:none}',
    ' .ma-ft{border-radius:0;padding:10px 14px}',
    ' .ma-hd{padding:12px 14px}.ma-passos{padding:10px 14px}.ma-corpo{padding:14px}',
    ' .ma-hd-t b{font-size:17px}.ma-hd-t span{font-size:13px}',
    ' .ma-grade-wrap{overflow-x:visible}',
    ' .ma-grade{min-width:0!important}',
    ' .ma-linha{display:flex!important;flex-direction:column;gap:8px;padding:10px;border:1px solid #d9dfeb;border-radius:10px}',
    ' .ma-head{display:none!important}',
    ' .ma-fl{display:block}',
    ' .ma-cel,.ma-lc{width:100%}',
    ' .ma-kv{grid-template-columns:1fr}',
    ' .ma-sub-ov{padding:0}',
    ' .ma-box-sub{min-height:100%;border-radius:0}',
    ' .ma-tab.ma-tab-card thead{display:none}',
    ' .ma-tab.ma-tab-card tr{display:block;padding:8px 0;border-bottom:1px solid #d9dfeb}',
    ' .ma-tab.ma-tab-card td{display:block;border:0;padding:2px 8px}',
    '}',
    '@media (max-width:480px){',
    ' .ma-btn{padding:8px 14px}',
    ' .ma-ft .ma-btn{flex:1 1 100%}',
    ' .ma-pr{font-size:17px}',
    '}'
  ].join('\n');
  function injetarCss() {
    if (typeof document === 'undefined' || document.getElementById('ma-css')) return;
    var st = document.createElement('style'); st.id = 'ma-css'; st.appendChild(document.createTextNode(CSS)); document.head.appendChild(st);
  }

  // ── utilidades ──
  function MM() { return MapaAutoMotor; }
  function plural(n, um, varios) { return n + ' ' + (n === 1 ? um : (varios || um + 's')); }
  function chip(estado, texto, extra) { return h('span', Object.assign({ className: 'ma-chip ' + estado }, extra || {}), texto); }
  function btn(rotulo, onClick, opts) {
    opts = opts || {};
    return h('button', Object.assign({ type: 'button', className: 'ma-btn' + (opts.cls ? ' ' + opts.cls : ''), onClick: onClick, disabled: !!opts.disabled, title: opts.title }, opts.attrs || {}), rotulo);
  }
  var NOMES_PASSO = ['ENTRADA', 'LEITURA', 'CONFERÊNCIA', 'APLICAR'];
  function Passos(p) {
    return h('div', { className: 'ma-passos', 'data-ma': 'passos' }, NOMES_PASSO.map(function (n, i) {
      var k = i + 1, cls = 'ma-passo' + (p.passo === k ? ' on' : '') + (p.passo > k ? ' ok' : '');
      return h('span', { key: n, className: cls, 'data-ma-passo': k }, h('b', null, p.passo > k ? '✓' : k), n);
    }));
  }
  function Janela(p) {
    // moldura comum: cabeçalho, corpo e rodapé fixo. "sub" = janela por cima da principal.
    return h('div', { className: 'ma-ov' + (p.sub ? ' ma-sub-ov' : ''), 'data-ma': p.dataMa || (p.sub ? 'sub' : 'janela'), role: 'dialog', 'aria-modal': 'true' },
      h('div', { className: 'ma-box' + (p.sub ? ' ma-box-sub' : '') },
        h('div', { className: 'ma-hd' },
          h('div', { className: 'ma-hd-t' }, h('b', null, p.titulo), p.subtitulo ? h('span', null, p.subtitulo) : null),
          p.onFechar ? h('button', { type: 'button', className: 'ma-x', onClick: p.onFechar, 'aria-label': 'Fechar', 'data-ma': 'fechar' }, '✕') : null),
        p.passo ? h(Passos, { passo: p.passo }) : null,
        h('div', { className: 'ma-corpo' }, p.children),
        p.rodape ? h('div', { className: 'ma-ft' }, p.rodape) : null));
  }

  // ── leitura do PDF no navegador (mesmo pdf.js e mesmo worker do resto do sistema) ──
  function lerArquivoPdf(file) {
    return new Promise(function (resolve, reject) {
      if (typeof pdfjsLib === 'undefined') { reject(new Error('O leitor de PDF não carregou. Recarregue a página e tente de novo.')); return; }
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
      var rd = new FileReader();
      rd.onerror = function () { reject(new Error('Não foi possível abrir o arquivo.')); };
      rd.onload = function (ev) {
        pdfjsLib.getDocument({ data: new Uint8Array(ev.target.result) }).promise
          .then(function (pdf) {
            var ps = [];
            for (var p = 1; p <= pdf.numPages; p++) {
              ps.push(pdf.getPage(p).then(function (pg) {
                var vp = pg.getViewport({ scale: 1 });
                return pg.getTextContent().then(function (tc) {
                  return { w: vp.width, h: vp.height, items: (tc.items || []).map(function (i) { return { s: i.str, x: i.transform[4], y: i.transform[5], w: i.width, h: i.height }; }) };
                });
              }));
            }
            return Promise.all(ps);
          })
          .then(resolve, function (err) { reject(new Error('Não consegui ler este PDF' + (err && err.message ? ' (' + err.message + ')' : '') + '.')); });
      };
      rd.readAsArrayBuffer(file);
    });
  }
  function nomesFornecedores(lista) {
    return (lista || []).map(function (x) { return typeof x === 'string' ? x : (x && x.nome) || ''; }).filter(Boolean);
  }
  function novoPdf(file, paginas, cadNomes, memCnpj) {
    var leit = MM().lerPDF(paginas);
    var rec = MM().reconhecerFornecedor(leit.emitente, cadNomes, memCnpj);
    return {
      id: 'p' + (++seqId), nome: file.name, arquivo: file, paginas: paginas, nPaginas: paginas.length, leitura: leit,
      fornecedor: { nome: rec.estado === 'reconhecido' ? rec.sugestao : '', estado: rec.estado, sugestao: rec.sugestao, candidatos: rec.candidatos, motivo: rec.motivo, viaCnpj: rec.viaCnpj, ignorado: false, lembrarCnpj: false, escolhido: rec.estado === 'reconhecido' },
      ov: {}, aceitos: {}, confirmados: {}, contas: {}, detalhesUsr: {}, ia: null
    };
  }
  function cnpjFmt(c) { var d = String(c || '').replace(/\D/g, ''); return d.length === 14 ? d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5') : (c || ''); }
  function trocaPdf(lista, id, fn) { return lista.map(function (p) { return p.id === id ? fn(p) : p; }); }
  function copia(o, patch) { return Object.assign({}, o, patch); }

  // ═════════════════════════ PASSO 1 · ENTRADA ═════════════════════════
  function Entrada(p) {
    var refPdf = useRef(null), refXls = useRef(null);
    var _d = useState(false), arrastando = _d[0], setArrastando = _d[1];
    var nLinhas = p.texto.split(/\r?\n/).filter(function (l) { return l.trim() !== ''; }).length;
    var soltar = function (ev) {
      ev.preventDefault(); setArrastando(false);
      var fs = Array.prototype.slice.call((ev.dataTransfer && ev.dataTransfer.files) || []);
      if (fs.length) p.onAddPdfs(fs);
    };
    var colunaA = h('section', { className: 'ma-sec', 'data-ma': 'lista' },
      h('div', { className: 'ma-sec-t' }, 'A · SUA LISTA DE MATERIAIS'),
      p.nItensMapa ? h('div', { className: 'ma-info', 'data-ma': 'itens-do-mapa' }, h('b', null, plural(p.nItensMapa, 'item', 'itens')), ' deste mapa já entram na conferência. Cole abaixo só os itens novos, se houver.' + (p.nTravados ? ' ' + plural(p.nTravados, 'item', 'itens') + ' já 100% atendido(s) (travado no mapa) ficam de fora.' : '')) : null,
      h('div', { className: 'ma-abas' },
        h('button', { type: 'button', className: 'ma-aba' + (p.aba === 'colar' ? ' on' : ''), onClick: function () { p.setAba('colar'); }, 'data-ma': 'aba-colar' }, 'Colar texto'),
        h('button', { type: 'button', className: 'ma-aba' + (p.aba === 'excel' ? ' on' : ''), onClick: function () { p.setAba('excel'); }, 'data-ma': 'aba-excel' }, 'Excel')),
      p.aba === 'colar'
        ? h(React.Fragment, null,
          h('textarea', { className: 'ma-ta', 'aria-label': 'Lista de materiais colada', value: p.texto, onChange: function (e) { p.setTexto(e.target.value); }, placeholder: '4 martelo de unha 27\nprumo de parede 4 un\nbalde de pedreiro 12 L - 6', 'data-ma': 'texto' }),
          h('div', { className: 'ma-nota' }, nLinhas ? plural(nLinhas, 'linha colada', 'linhas coladas') + '. Pode vir em qualquer ordem de quantidade, unidade e nome, do jeito popular que você escreve.' : 'Pode vir em qualquer ordem de quantidade, unidade e nome, do jeito popular que você escreve.'))
        : h(React.Fragment, null,
          h('input', { ref: refXls, type: 'file', accept: '.xlsx,.xls', style: { display: 'none' }, onChange: function (e) { var f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) p.onExcel(f); }, 'data-ma': 'arquivo-excel' }),
          h('div', { className: 'ma-drop', onClick: function () { refXls.current && refXls.current.click(); } },
            h('div', { style: { fontWeight: 800, fontSize: 15, color: '#0f2147' } }, 'Escolher a planilha Excel da lista'),
            h('div', { className: 'ma-nota', style: { marginTop: 4 } }, 'O sistema acha as colunas de quantidade, unidade e descrição, como no robô de insumos.')),
          p.excel ? h('div', { className: 'ma-arq', 'data-ma': 'excel-lida' }, h('div', { className: 'ma-arq-n' }, p.excel.nome), chip('v', plural(p.excel.n, 'linha', 'linhas') + ' lidas'), btn('Remover', p.onLimparExcel, { cls: 'pq' })) : null),
      h('div', { className: 'ma-nota' }, 'PDF ou foto da lista: use o robô de insumos (🤖) e volte aqui.'));
    var colunaB = h('section', { className: 'ma-sec', 'data-ma': 'pdfs' },
      h('div', { className: 'ma-sec-t' }, 'B · ORÇAMENTOS DOS FORNECEDORES (PDF)'),
      h('input', { ref: refPdf, type: 'file', accept: '.pdf,application/pdf', multiple: true, style: { display: 'none' }, onChange: function (e) { var fs = Array.prototype.slice.call(e.target.files || []); e.target.value = ''; if (fs.length) p.onAddPdfs(fs); }, 'data-ma': 'arquivo-pdf' }),
      h('div', { className: 'ma-drop' + (arrastando ? ' on' : ''), onClick: function () { refPdf.current && refPdf.current.click(); }, onDragOver: function (e) { e.preventDefault(); setArrastando(true); }, onDragLeave: function () { setArrastando(false); }, onDrop: soltar, 'data-ma': 'zona-pdf' },
        h('div', { style: { fontWeight: 800, fontSize: 15, color: '#0f2147' } }, 'Arraste todos os PDFs de uma vez'),
        h('div', { className: 'ma-nota', style: { marginTop: 4 } }, 'ou toque para escolher. O sistema sugere o fornecedor de cada PDF e você confirma ou troca no passo 2.')),
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
        p.pdfs.map(function (pdf) {
          var L = pdf.leitura, semTexto = L.motivoIA === 'sem_texto';
          return h('div', { className: 'ma-arq', key: pdf.id, 'data-ma': 'arquivo', 'data-ma-nome': pdf.nome },
            h('div', { className: 'ma-arq-n' }, pdf.nome),
            h('span', { className: 'ma-nota', style: { whiteSpace: 'nowrap' } }, plural(pdf.nPaginas, 'página', 'páginas')),
            semTexto ? chip('a', 'SEM TEXTO (ESCANEADO)') : chip('v', 'TEXTO DIGITAL'),
            btn('Remover', function () { p.onRemoverPdf(pdf.id); }, { cls: 'pq', attrs: { 'aria-label': 'Remover ' + pdf.nome } }));
        }),
        p.lendo.map(function (n) { return h('div', { className: 'ma-arq', key: 'l_' + n, 'data-ma': 'lendo' }, h('div', { className: 'ma-arq-n' }, n), chip('s', 'LENDO…')); }),
        p.falhas.map(function (f, i) { return h('div', { className: 'ma-arq', key: 'f_' + i, 'data-ma': 'falha' }, h('div', { className: 'ma-arq-n' }, f.nome), chip('r', 'NÃO LEU'), h('div', { className: 'ma-nota', style: { flexBasis: '100%' } }, f.msg), btn('Tirar da lista', function () { p.onTirarFalha(i); }, { cls: 'pq' })); })),
      p.pdfs.some(function (x) { return x.leitura.motivoIA === 'sem_texto'; }) ? h('div', { className: 'ma-aviso' }, 'Um PDF sem texto é imagem (escaneado ou foto). O leitor grátis não lê imagem: no passo 2 o sistema sugere a IA para ele, e ela só roda quando você clicar.') : null);
    return h(React.Fragment, null,
      p.erro ? h('div', { className: 'ma-erro', 'data-ma': 'erro' }, p.erro) : null,
      h('div', { className: 'ma-duas' }, colunaA, colunaB));
  }

  // ═════════════════════════ PASSO 2 · LEITURA ═════════════════════════
  function LinhasComProblema(p) {
    var ruins = (p.leitura.linhas || []).filter(function (l) { return l.contaOk === false; });
    if (!ruins.length) return null;
    return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4 } }, ruins.slice(0, 6).map(function (l, i) {
      return h('div', { key: i, className: 'ma-tx' }, h('b', null, (l.descricao || '').toUpperCase()), ' — PDF traz ', h('b', null, String(l.qtdTxt || l.qtd)), ' × ', MM().fmtMoeda(l.unitario), ' = ', MM().fmtMoeda(l.total), '; a conta não fecha.');
    }).concat(ruins.length > 6 ? [h('div', { key: 'mais', className: 'ma-nota' }, '… e mais ' + (ruins.length - 6) + ' linha(s).')] : []));
  }
  function CartaoPdf(p) {
    var pdf = p.pdf, f = pdf.fornecedor, L = pdf.leitura, em = L.emitente || {}, comp = L.comprador || {};
    var estadoChip = f.ignorado ? chip('s', 'IGNORADO') : (f.nome ? chip('v', f.escolhido && f.estado !== 'reconhecido' ? 'CONFIRMADO' : 'RECONHECIDO') : chip('a', f.estado === 'nao_achou' ? 'ESCOLHER' : 'CONFIRMAR'));
    var txtLeitor = pdf.ia ? 'IA' : 'LEITOR GRÁTIS';
    var kv = [];
    if (em.razao) kv.push(['Razão social', em.razao]);
    if (em.fantasia) kv.push(['Fantasia', em.fantasia]);
    kv.push(['CNPJ', em.cnpj ? cnpjFmt(em.cnpj) : 'este PDF não traz CNPJ']);
    if (em.numero || em.data) kv.push(['Orçamento', (em.numero ? 'nº ' + em.numero : '') + (em.numero && em.data ? ' · ' : '') + (em.data || '')]);
    var lembrarPossivel = !!(em.cnpj && f.nome && !f.viaCnpj && !f.ignorado);
    var avisos = [];
    if (!pdf.ia && L.layout === 'conhecido' && !L.motivoIA) {
      avisos.push(plural(L.linhas.length, 'linha de produto lida', 'linhas de produto lidas') + '. O sistema confere quantidade × unitário = total de cada linha e avisa quando não fecha.' + (L.somaConfere === true ? ' A soma das linhas bate com o total do PDF.' : ''));
      if (L.temColunaUnidade === false) avisos.push('Este PDF não informa a unidade (UN, PT, KG): o sistema vai usar a unidade do insumo e avisar se a conta não fechar.');
    }
    if (pdf.ia) {
      var iaTxt = plural(L.linhas.length, 'linha lida', 'linhas lidas') + ' pela IA' + (pdf.ia.custo != null ? ' (custo ≈ R$ ' + fmtBRL(pdf.ia.custo) + ')' : '') + '. ';
      if (pdf.ia.versao === 2) iaTxt += 'A IA copiou do PDF descrição, unidade, quantidade, preço e total de cada linha; o sistema refez a conta quantidade × unitário = total.' + (L.somaConfere === true ? ' A soma das linhas bate com o total do PDF.' : '');
      else iaTxt = (pdf.ia.volta ? 'A leitura completa da IA não respondeu; usei a leitura simples (só descrição e preço). ' : '') + iaTxt + 'A IA só entrega descrição e preço; a quantidade e a unidade vêm do texto do PDF quando o preço e a descrição batem.';
      avisos.push(iaTxt);
    }
    var avisoIA = null;
    if (pdf.ia && pdf.ia.versao === 2 && (L.linhasSemConta || L.somaConfere === false)) {
      avisoIA = h('div', { className: 'ma-aviso', 'data-ma': 'conta-ia' },
        L.linhasSemConta ? h(React.Fragment, null, h('div', null, 'A conta quantidade × unitário = total não fecha em ' + plural(L.linhasSemConta, 'linha', 'linhas') + ' (leitura da IA):'), h(LinhasComProblema, { leitura: L })) : null,
        L.somaConfere === false ? h('div', { style: L.linhasSemConta ? { marginTop: 6 } : null }, 'A soma das linhas (' + MM().fmtMoeda(L.somaLinhas) + ') não bate com o total do PDF (' + MM().fmtMoeda(L.totalDocumento && L.totalDocumento[0]) + '). Pode faltar ou sobrar uma linha.') : null,
        h('div', { style: { marginTop: 6 } }, 'Confira no passo 3: o preço entra como a IA leu.'));
    }
    var sugIA = null;
    if (L.motivoIA && !pdf.ia && !f.ignorado) {
      var m = L.motivoIA;
      sugIA = h('div', { className: 'ma-aviso', 'data-ma': 'sugestao-ia' },
        h('div', { style: { fontWeight: 800, marginBottom: 4 } }, 'O LEITOR GRÁTIS NÃO LEU ESTE PDF POR COMPLETO: O SISTEMA SUGERE A IA'),
        m === 'sem_texto' ? 'Este PDF não tem texto (é imagem). O leitor grátis não lê imagem.' : null,
        m === 'layout' ? 'O leitor grátis não reconheceu as colunas deste PDF (layout desconhecido). Nenhuma linha foi lida por ele.' : null,
        m === 'conta' ? h(React.Fragment, null, h('div', null, 'A conta quantidade × unitário = total não fecha em ' + plural(L.linhasSemConta || 0, 'linha', 'linhas') + ':'), h(LinhasComProblema, { leitura: L })) : null,
        h('div', { style: { marginTop: 6 } }, 'A IA só roda quando você clicar e tem custo por leitura.'));
    }
    return h('div', { className: 'ma-card', 'data-ma': 'cartao-pdf', 'data-ma-pdf': pdf.id, style: f.ignorado ? { opacity: 0.7 } : null },
      h('div', { className: 'ma-card-t' }, h('b', null, pdf.nome), h('span', { className: 'ma-nota' }, plural(pdf.nPaginas, 'página', 'páginas')), estadoChip),
      h('div', null, h('div', { className: 'ma-sec-t' }, 'LIDO NO PDF (EMITENTE)'), h('dl', { className: 'ma-kv', style: { margin: '6px 0 0' } }, kv.map(function (k, i) { return h(React.Fragment, { key: i }, h('dt', null, k[0]), h('dd', null, k[1])); }))),
      comp && comp.razao ? h('div', { className: 'ma-nota' }, 'Ignorado: destinatário ' + comp.razao + (comp.cnpj ? ' (CNPJ ' + cnpjFmt(comp.cnpj) + ')' : '') + '.') : null,
      f.ignorado ? h('div', { className: 'ma-info' }, 'Este PDF não é de fornecedor: fica de fora da conferência.') : null,
      !f.ignorado && f.nome ? h('div', { 'data-ma': 'fornecedor-escolhido' }, h('div', { className: 'ma-sec-t' }, 'NO SEU CADASTRO'), h('div', { style: { fontWeight: 700, marginTop: 4, overflowWrap: 'anywhere' } }, f.nome), f.motivo && f.estado === 'reconhecido' ? h('div', { className: 'ma-nota' }, f.motivo) : null) : null,
      !f.ignorado && !f.nome && f.candidatos && f.candidatos.length ? h('div', { 'data-ma': 'candidatos' }, h('div', { className: 'ma-sec-t' }, f.candidatos.length > 1 ? 'NO SEU CADASTRO HÁ ' + f.candidatos.length + ' PARECIDOS. QUAL É?' : 'NO SEU CADASTRO HÁ UM NOME PARECIDO. É ESTE?'),
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 } }, f.candidatos.map(function (c) {
          return h('button', { type: 'button', key: c.nome, className: 'ma-radio', onClick: function () { p.onFornecedor(pdf.id, c.nome, 'candidato'); }, 'data-ma': 'candidato' }, h('span', null, h('b', null, c.nome), h('i', null, c.motivo)));
        }), h('button', { type: 'button', className: 'ma-radio', onClick: function () { p.onTrocar(pdf.id); }, 'data-ma': 'nenhum-destes' }, h('span', null, h('b', null, 'Nenhum destes. Quero escolher outro fornecedor'), h('i', null, 'abre a busca em todo o cadastro de fornecedores'))))) : null,
      !f.ignorado && !f.nome && !(f.candidatos && f.candidatos.length) ? h('div', { className: 'ma-aviso', 'data-ma': 'sem-candidato' }, (f.motivo || 'Não achei este fornecedor no cadastro.') + ' Escolha em “Trocar fornecedor” ou cadastre um novo.') : null,
      lembrarPossivel ? h('label', { style: { display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 13, cursor: 'pointer' } }, h('input', { type: 'checkbox', checked: !!f.lembrarCnpj, onChange: function (e) { p.onLembrarCnpj(pdf.id, e.target.checked); }, 'data-ma': 'lembrar-cnpj', style: { width: 22, height: 22, flexShrink: 0 } }), h('span', null, 'Lembrar: CNPJ ' + cnpjFmt(em.cnpj) + ' = ' + f.nome + ' (para os próximos orçamentos)')) : null,
      !f.ignorado && f.viaCnpj ? h('div', { className: 'ma-nota' }, 'Reconhecido pelo CNPJ que você já tinha ensinado.') : null,
      h('div', { className: 'ma-acoes' },
        f.ignorado
          ? btn('Voltar a usar este PDF', function () { p.onIgnorar(pdf.id, false); }, { cls: 'pq', attrs: { 'data-ma': 'usar-pdf' } })
          : h(React.Fragment, null, btn('Trocar fornecedor', function () { p.onTrocar(pdf.id); }, { cls: 'pq', attrs: { 'data-ma': 'trocar-fornecedor' } }), btn('Este PDF não é de fornecedor', function () { p.onIgnorar(pdf.id, true); }, { cls: 'pq', attrs: { 'data-ma': 'ignorar-pdf' } }))),
      !f.ignorado ? h('div', { style: { borderTop: '1px solid #e1e6f0', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 8 } },
        h('div', { style: { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } }, h('span', { className: 'ma-sec-t' }, 'LEITURA'), chip(pdf.ia ? 'az' : 's', txtLeitor), pdf.iaLendo ? chip('s', 'IA LENDO…') : (pdf.ia ? btn('Voltar ao leitor grátis', function () { p.onVoltarGratis(pdf.id); }, { cls: 'pq', attrs: { 'data-ma': 'voltar-gratis' } }) : btn('Ler este PDF com IA', function () { p.onLerIA(pdf.id); }, { cls: 'pq', attrs: { 'data-ma': 'ler-ia' } }))),
        avisos.map(function (a, i) { return h('div', { key: i, className: 'ma-nota' }, a); }),
        pdf.iaErro ? h('div', { className: 'ma-erro', 'data-ma': 'erro-ia' }, pdf.iaErro) : null,
        avisoIA,
        sugIA) : null);
  }
  function Leitura(p) {
    var ativos = p.pdfs.filter(function (x) { return !x.fornecedor.ignorado; });
    var nRec = ativos.filter(function (x) { return x.fornecedor.nome; }).length;
    var nConf = ativos.length - nRec;
    var nLinhas = ativos.reduce(function (a, x) { return a + x.leitura.linhas.length; }, 0);
    var comprador = null; p.pdfs.forEach(function (x) { if (!comprador && x.leitura.comprador && x.leitura.comprador.razao) comprador = x.leitura.comprador; });
    return h(React.Fragment, null,
      h('div', { className: 'ma-resumo', 'data-ma': 'resumo-leitura' }, chip('v', nRec + (nRec === 1 ? ' FORNECEDOR DEFINIDO' : ' FORNECEDORES DEFINIDOS')), nConf ? chip('a', nConf + (nConf === 1 ? ' PRECISA DA SUA CONFIRMAÇÃO' : ' PRECISAM DA SUA CONFIRMAÇÃO')) : null, chip('az', nLinhas + ' LINHAS DE PRODUTO LIDAS'), p.pdfs.length - ativos.length ? chip('s', (p.pdfs.length - ativos.length) + ' IGNORADO(S)') : null),
      comprador ? h('div', { className: 'ma-nota' }, 'O comprador (' + comprador.razao + ') aparece nos PDFs e é ignorado: ele não é fornecedor. Nenhuma sugestão é definitiva: todo cartão tem “Trocar fornecedor”.') : h('div', { className: 'ma-nota' }, 'Nenhuma sugestão é definitiva: todo cartão tem “Trocar fornecedor”.'),
      p.erro ? h('div', { className: 'ma-erro' }, p.erro) : null,
      p.pdfs.map(function (pdf) { return h(CartaoPdf, { key: pdf.id, pdf: pdf, onFornecedor: p.onFornecedor, onTrocar: p.onTrocar, onIgnorar: p.onIgnorar, onLembrarCnpj: p.onLembrarCnpj, onLerIA: p.onLerIA, onVoltarGratis: p.onVoltarGratis }); }));
  }

  // ── janela "Trocar fornecedor" ──
  function ModalFornecedor(p) {
    var pdf = p.pdf, em = pdf.leitura.emitente || {}, f = pdf.fornecedor;
    var inicial = (em.razao && MM().tokensForn(em.razao)[0]) ? MM().tokensForn(em.razao)[0].toLowerCase() : '';
    var _b = useState(inicial), busca = _b[0], setBusca = _b[1];
    var _s = useState(f.nome || ''), sel = _s[0], setSel = _s[1];
    var _l = useState(!!f.lembrarCnpj), lembrar = _l[0], setLembrar = _l[1];
    var res = useMemo(function () { return MM().buscarFornecedores(p.cadNomes, busca, 8); }, [p.cadNomes, busca]);
    var lista = res.lista.slice();
    if (f.sugestao && lista.indexOf(f.sugestao) < 0 && !busca.trim()) lista.unshift(f.sugestao);
    var nLinhas = pdf.leitura.linhas.length;
    return h(Janela, { sub: true, dataMa: 'modal-fornecedor', titulo: 'TROCAR FORNECEDOR DESTE PDF', subtitulo: pdf.nome, onFechar: p.onFechar,
      rodape: [h('span', { key: 'm', className: 'ma-ft-msg' }, 'As linhas deste PDF passam para a coluna do fornecedor escolhido. Nada é gravado antes do Aplicar.' + (em.cnpj ? ' O CNPJ só é lembrado se a caixa estiver marcada.' : '')), btn('Cancelar', p.onFechar, { key: 'c' }), btn('USAR ESTE FORNECEDOR', function () { p.onUsar(sel, lembrar && !!em.cnpj); }, { key: 'u', cls: 'p', disabled: !sel, attrs: { 'data-ma': 'usar-fornecedor' } })] },
      h('div', { className: 'ma-info' }, h('div', { className: 'ma-sec-t' }, 'O QUE O PDF DIZ'), h('div', null, em.razao || 'sem razão social', em.cnpj ? ' · CNPJ ' + cnpjFmt(em.cnpj) : '', em.fantasia ? ' · fantasia “' + em.fantasia + '”' : '')),
      f.sugestao ? h('div', { className: 'ma-nota' }, 'O sistema sugeriu: ', h('b', null, f.sugestao), '. ', plural(nLinhas, 'linha', 'linhas') + ' deste PDF irão para a coluna do fornecedor que você escolher.') : null,
      h('div', null, h('div', { className: 'ma-sec-t' }, 'BUSCAR EM TODO O CADASTRO DE FORNECEDORES'),
        h('input', { className: 'ma-in', value: busca, onChange: function (e) { setBusca(e.target.value); }, placeholder: 'digite parte do nome', 'data-ma': 'busca-fornecedor', style: { marginTop: 6 } }),
        busca.trim() ? h('div', { className: 'ma-nota', style: { marginTop: 4 }, 'data-ma': 'contagem-busca' }, res.total === 0 ? 'Nenhum nome com “' + busca.trim() + '” no cadastro.' : plural(res.total, 'nome', 'nomes') + ' com “' + busca.trim() + '” no cadastro' + (res.total > res.lista.length ? '. Mostrando os ' + res.lista.length + ' primeiros.' : '.')) : null),
      h('div', { className: 'ma-lista-esc', 'data-ma': 'lista-fornecedores' }, lista.map(function (n) {
        return h('button', { type: 'button', key: n, className: 'ma-radio' + (sel === n ? ' on' : ''), onClick: function () { setSel(n); }, 'data-ma': 'opcao-fornecedor' }, h('span', null, h('b', null, n), n === f.sugestao ? h('i', null, 'sugerido pelo sistema') : null));
      })),
      h('div', { className: 'ma-sec', style: { gap: 8 } }, h('b', { style: { fontSize: 14 } }, 'Não achou o fornecedor certo?'),
        h('div', { className: 'ma-acoes' }, btn('Cadastrar novo fornecedor', p.onCadastrar, { cls: 'pq', attrs: { 'data-ma': 'cadastrar-fornecedor' } }), btn('Este PDF não é de fornecedor: deixar de fora', p.onIgnorar, { cls: 'pq', attrs: { 'data-ma': 'ignorar-no-modal' } })),
        h('div', { className: 'ma-nota' }, '“Cadastrar novo fornecedor” abre o Banco de Cadastros por cima desta tela. Nada do que você já fez se perde. Ao fechar, o sistema relê o cadastro e o fornecedor novo aparece na busca.')),
      em.cnpj ? h('label', { style: { display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 13, cursor: 'pointer' } }, h('input', { type: 'checkbox', checked: lembrar, onChange: function (e) { setLembrar(e.target.checked); }, 'data-ma': 'lembrar-cnpj-modal', style: { width: 22, height: 22, flexShrink: 0 } }), h('span', null, 'Lembrar: CNPJ ' + cnpjFmt(em.cnpj) + ' = fornecedor escolhido acima')) : null);
  }

  // ═════════════════════════ PASSO 3 · CONFERÊNCIA ═════════════════════════
  var COR_CEL = { v: ['#f3fbf5', '#bfe3c8'], a: ['#fffaf0', '#f0d58f'], r: ['#fff6f6', '#f1bcbc'], s: ['#f6f8fc', '#d9dfeb'] };
  var COR_SUB = { v: '#14612a', a: '#6b3f00', r: '#8f1d1d', s: '#5b6579' };

  function LinhaEsquerda(p) {
    var row = p.row;
    return h('div', { className: 'ma-lc', 'data-ma': 'celula-lista', 'data-ma-row': row.id },
      h('div', { className: 'ma-tx', style: { fontStyle: 'italic' } }, '“' + (row.pop || row.nome) + '”'),
      h('div', { style: { fontWeight: 800, fontSize: 14, overflowWrap: 'anywhere' } }, row.nome || '(insumo ainda não definido)'),
      row.resolvida === false ? chip('a', 'RESOLVER ESTA LINHA') : h('div', { className: 'ma-tx' }, (row.qt || '?') + ' ' + (row.unid || '')),
      row.itemId ? h('div', { className: 'ma-per' }, 'item ' + (row.num != null ? row.num : '') + ' do mapa') : h('div', { className: 'ma-per' }, 'da sua lista · entra como item novo'),
      !row.itemId && row.detalhe ? h('div', { className: 'ma-tx', 'data-ma': 'detalhe-card', style: { whiteSpace: 'pre-wrap' } }, h('b', null, 'Detalhe: '), row.detalhe) : null,
      !row.itemId ? btn(row.resolvida === false ? 'Resolver esta linha' : 'Trocar insumo', function () { p.onResolverLinha(row.id); }, { cls: 'pq', attrs: { 'data-ma': 'resolver-linha' } }) : null);
  }

  function Celula(p) {
    var c = p.c, row = p.row, est = c.estado, cor = COR_CEL[est] || COR_CEL.s;
    var temPreco = c.linha && (c.usar ? c.precoFinal > 0 : c.precoPdf > 0);
    var preco = c.usar ? c.precoFinal : c.precoPdf;
    var un = c.un;
    var sug = (c.motivo === 'conta' && c.vm && c.vm.sug && c.vm.sug.op) ? c.vm.sug : null;
    var botoes = [];
    (c.acoes || []).forEach(function (a) {
      if (a.id === 'aceitar') botoes.push(btn('Aceitar mesmo assim', function () { p.onAceitar(c.pdfId, row.id); }, { key: 'ac', cls: 'pq', attrs: { 'data-ma': 'aceitar' } }));
      else if (a.id === 'confirmar') botoes.push(btn(a.rot, function () { p.onConfirmar(c.pdfId, row.id); }, { key: 'cf', cls: 'pq p', attrs: { 'data-ma': 'confirmar' } }));
      else if (a.id === 'refazer_conta') botoes.push(btn(a.rot, function () { p.onConferir(c.pdfId, row.id); }, { key: 'rc', cls: 'pq', attrs: { 'data-ma': 'trocar-conta' } }));
      else if (a.id === 'desfazer_vazia') botoes.push(btn(a.rot, function () { p.onDesfazerVazia(c.pdfId, row.id); }, { key: 'dv', cls: 'pq', attrs: { 'data-ma': 'desfazer-vazia' } }));
    });
    if (sug) botoes.push(btn('Usar ' + (sug.op === 'div' ? '÷ ' : '× ') + ConfUn.fmtN(sug.n), function () { p.onUsarSugestao(c.pdfId, row.id, sug); }, { key: 'sg', cls: 'pq p', attrs: { 'data-ma': 'usar-sugestao' } }));
    if (c.linha) botoes.push(btn('Conferir', function () { p.onConferir(c.pdfId, row.id); }, { key: 'co', cls: 'pq', attrs: { 'data-ma': 'conferir' } }));
    if (c.motivo !== 'linha_pendente') botoes.push(btn(c.linha ? 'Escolher linha' : 'Escolher linha do PDF', function () { p.onEscolher(c.pdfId, row.id); }, { key: 'es', cls: 'pq', attrs: { 'data-ma': 'escolher' } }));
    return h('div', { className: 'ma-cel', style: { background: cor[0], borderColor: cor[1] }, 'data-ma': 'celula', 'data-ma-estado': est, 'data-ma-row': row.id, 'data-ma-pdf': c.pdfId },
      h('div', { className: 'ma-fl' }, p.fornNome),
      temPreco ? h('div', { className: 'ma-pr' }, 'R$ ' + MM().fmtPrecoMapa(preco), c.menor ? h('span', { className: 'ma-best' }, 'MENOR PREÇO') : null) : null,
      temPreco && c.per ? h('div', { className: 'ma-per' }, c.per) : null,
      chip(est, c.chip),
      c.linha ? h('div', { className: 'ma-tx' }, h('b', null, String(c.linha.descricao || '').toUpperCase())) : null,
      un ? h('div', { className: 'ma-tx', style: un.tipo === 'warn' ? { color: '#6b3f00', fontWeight: 600 } : null }, un.rot + ': ' + un.txt) : null,
      c.sub ? h('div', { className: 'ma-sub', style: { color: COR_SUB[est] } }, c.sub) : null,
      botoes.length ? h('div', { className: 'ma-acoes' }, botoes) : null);
  }

  function Conferencia(p) {
    var G = p.G, n = G.colunas.length;
    var tpl = '240px repeat(' + n + ', minmax(210px, 1fr))';
    var minW = 240 + n * 210 + n * 8;
    var nDecidir = (G.resumo.a || 0) + (G.resumo.r || 0);
    var cabecalho = h('div', { className: 'ma-linha ma-head', style: { gridTemplateColumns: tpl } },
      h('div', { className: 'ma-hdf' }, 'SUA LISTA → INSUMO DO CADASTRO'),
      G.colunas.map(function (col) { return h('div', { className: 'ma-hdf', key: col.pdfId }, col.nome, h('small', null, col.arquivo)); }));
    return h(React.Fragment, null,
      h('div', { className: 'ma-info' }, h('b', null, 'Como conferir: '), 'toque em ', h('b', null, 'Conferir'), ' em qualquer célula, também nas verdes. Abre o painel de unidade, quantidade e preço, com a conta × ou ÷. Nada é obrigatório: sem resposta, o valor entra como veio no PDF. Para trocar a linha do PDF ou o insumo, use ', h('b', null, 'Escolher'), '.'),
      p.avisoLinhasPendentes ? h('div', { className: 'ma-aviso', 'data-ma': 'aviso-linhas' }, p.avisoLinhasPendentes) : null,
      h('div', { className: 'ma-resumo', 'data-ma': 'resumo-conferencia' },
        chip('v', (G.resumo.v || 0) + ' CERTOS', { 'data-ma-n': 'v' }), chip('a', (G.resumo.a || 0) + ' CONFIRMAR', { 'data-ma-n': 'a' }), chip('r', (G.resumo.r || 0) + ' MEDIDA DIFERENTE', { 'data-ma-n': 'r' }), chip('s', (G.resumo.s || 0) + ' NÃO COTOU', { 'data-ma-n': 's' })),
      h('div', { style: { display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' } },
        h('div', { className: 'ma-seg' }, h('button', { type: 'button', className: p.modo === 'geral' ? 'on' : '', onClick: function () { p.onModo('geral'); }, 'data-ma': 'modo-geral' }, 'Visão geral'), h('button', { type: 'button', className: p.modo === 'um' ? 'on' : '', onClick: function () { p.onModo('um'); }, disabled: !nDecidir, 'data-ma': 'modo-um' }, 'Conferir um por um (' + nDecidir + ')')),
        h('div', { className: 'ma-leg' }, chip('v', 'CERTO'), h('span', null, 'o sistema já viu este texto e a medida confere'), chip('a', 'CONFIRMAR'), h('span', null, 'falta uma escolha ou uma conta sua'), chip('r', 'MEDIDA DIFERENTE'), h('span', null, 'nunca entra sozinho'))),
      h('div', { className: 'ma-grade-wrap', 'data-ma': 'grade' }, h('div', { className: 'ma-grade', style: { minWidth: minW } },
        cabecalho,
        G.linhas.map(function (lin) {
          return h('div', { className: 'ma-linha', key: lin.row.id, style: { gridTemplateColumns: tpl }, 'data-ma': 'linha-insumo', 'data-ma-row': lin.row.id },
            h(LinhaEsquerda, { row: lin.row, onResolverLinha: p.onResolverLinha }),
            lin.celulas.map(function (c) {
              var col = G.colunas.filter(function (x) { return x.pdfId === c.pdfId; })[0];
              return h(Celula, { key: c.pdfId, c: c, row: lin.row, fornNome: col ? col.nome : '', onConferir: p.onConferir, onEscolher: p.onEscolher, onAceitar: p.onAceitar, onConfirmar: p.onConfirmar, onUsarSugestao: p.onUsarSugestao, onDesfazerVazia: p.onDesfazerVazia });
            }));
        }))));
  }

  // ── "Conferir uma célula": mesmo painel do "Ler com IA" (ConfUn.painel) ──
  function ModalCelula(p) {
    var CU = ConfUn, c = p.c, row = p.row, pdf = p.pdf, l = c.linha;
    var temUn = !!(pdf.leitura && pdf.leitura.temColunaUnidade);
    var fornNome = pdf.fornecedor.nome || '';
    var vm = useMemo(function () {
      return CU.avaliar({ oi: { preco: c.precoPdf, qtd: l.qtd, unidade: l.unid ? l.unid : (temUn ? undefined : null) }, mi: { qt: row.qt, unid: row.unid }, doc: { temLeitura: true, semUnidade: !temUn }, outros: c.outros || [], aprendUnid: p.aprendUnidade || null });
    }, [c.precoPdf, l, row.qt, row.unid, temUn, c.outros, p.aprendUnidade]);
    var base = { op: (vm && vm.sug && vm.sug.op) || 'mul', n: '', lembrar: true };
    var conta = pdf.contas[row.id] || c.conta || base;
    var calc = (conta && !conta.certo) ? CU.calcConta(vm, conta) : null;
    var setConta = function (patch) { p.onConta(pdf.id, row.id, Object.assign({}, conta, patch)); };
    var hh = {
      op: function (op) { setConta({ op: op, mem: false, certo: false }); },
      n: function (txt) { setConta({ n: txt, mem: false, certo: false }); },
      lembrar: function (b) { setConta({ lembrar: b }); },
      usarSug: function () { setConta({ op: vm.sug.op, n: String(vm.sug.n), mem: false, certo: false }); },
      certo: function () { setConta({ certo: true, n: '', mem: false, esq: false }); },
      trocar: function () { setConta({ mem: false }); },
      esquecer: function () { setConta({ n: '', mem: false, esq: true, certo: false }); }
    };
    var ok = calc && calc.estado === 'ok';
    var precoFinal = ok ? calc.resultado : c.precoPdf;
    var nota = ok ? CU.notaConta(vm, calc) : null;
    var det = String(l.descricao || '').replace(/\s+/g, ' ').trim().toUpperCase() + (nota ? ' · ' + String(nota).toUpperCase() : '');
    var fila = p.fila;
    var detUsr = pdf.detalhesUsr ? pdf.detalhesUsr[row.id] : undefined;           // o que ele digitou (como digitou), ou undefined
    var detValor = detUsr !== undefined ? detUsr : det;                            // o que aparece no campo
    var detEditavel = typeof MM().normDetalheUsr === 'function';                   // motor de versão antiga (publicação pela metade / cache velho): sem o campo, para não prometer o que o motor não faz
    var detVazio = detEditavel && detUsr !== undefined && MM().normDetalheUsr(detUsr) === '';
    return h(Janela, { sub: true, dataMa: 'modal-celula', titulo: fornNome + ' × ' + row.nome, subtitulo: 'Sua lista: “' + (row.pop || row.nome) + '”' + (fila ? ' · célula ' + (fila.pos + 1) + ' de ' + fila.total : ''), onFechar: p.onFechar,
      rodape: [
        h('span', { key: 'm', className: 'ma-ft-msg' }, 'Nada é obrigatório: se você não fizer a conta, o valor entra como veio no PDF e a célula continua marcada para conferir.'),
        btn('Voltar à visão geral', p.onFechar, { key: 'v' }),
        fila ? btn('‹ Anterior', p.onAnterior, { key: 'a', disabled: fila.pos === 0, attrs: { 'data-ma': 'anterior' } }) : null,
        btn(fila ? (fila.pos + 1 >= fila.total ? 'SALVAR E TERMINAR' : 'SALVAR E IR PARA A PRÓXIMA ›') : 'SALVAR', p.onSalvar, { key: 's', cls: 'p', attrs: { 'data-ma': 'salvar-celula' } })] },
      fila ? h('div', { className: 'ma-fila', 'data-ma': 'fila' }, fila.itens.map(function (it, i) { return h('button', { type: 'button', key: i, onClick: function () { p.onIrPara(i); }, style: { borderColor: i === fila.pos ? '#0f2147' : (it.estado === 'a' || it.estado === 'r' ? '#efc15c' : (it.estado === 's' ? '#b6bfd1' : '#8fd19e')), background: i === fila.pos ? '#0f2147' : '#fff', color: i === fila.pos ? '#fff' : '#1b2437' }, 'aria-label': 'Ir para a célula ' + (i + 1) }, i + 1); })) : null,
      h('div', { style: { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } }, chip(c.estado, c.chip), ok ? chip('v', 'CONTA FEITA') : null),
      (c.estado === 'a' && ['provavel', 'palpite', 'varios', 'desconto', 'duas_respostas'].indexOf(c.motivo) >= 0 && p.onConfirmar)
        ? h('div', { className: 'ma-aviso', 'data-ma': 'linha-nao-confirmada' }, h('div', { style: { marginBottom: 8 } }, 'Esta linha ainda não foi confirmada. A conta que você fizer aqui só passa a valer no mapa depois que você confirmar a linha (ou trocar por outra).'),
          btn(c.motivo === 'duas_respostas' ? 'Usar o mais recente' : 'Confirmar esta linha', function () { p.onConfirmar(pdf.id, row.id); }, { cls: 'pq p', attrs: { 'data-ma': 'confirmar-no-modal' } }))
        : null,
      h('div', { className: 'ma-duas' },
        h('div', { className: 'ma-sec' }, h('div', { className: 'ma-sec-t' }, 'O QUE O PDF TRAZ'), h('b', { style: { overflowWrap: 'anywhere' } }, String(l.descricao || '').toUpperCase()),
          h('div', { className: 'ma-tx' }, 'qtd ' + (l.qtd == null ? '—' : ConfUn.fmtN(l.qtd)) + ' · unid. ' + (l.unid || (temUn ? 'não lida' : 'o PDF não informa')) + (l.total != null ? ' · total ' + MM().fmtMoeda(l.total) : '')),
          h('div', { className: 'ma-pr' }, 'R$ ' + MM().fmtPrecoMapa(c.precoPdf)), h('div', { className: 'ma-per' }, 'cada, no PDF'),
          btn('Trocar a linha do PDF', function () { p.onEscolher(pdf.id, row.id); }, { cls: 'pq', attrs: { 'data-ma': 'trocar-linha' } })),
        h('div', { className: 'ma-sec' }, h('div', { className: 'ma-sec-t' }, 'O QUE O MAPA ESPERA'), h('b', { style: { overflowWrap: 'anywhere' } }, row.nome),
          h('div', { className: 'ma-tx' }, 'qtd no mapa ' + (row.qt || '—') + ' · unid. no mapa ' + (row.unid || '—')), h('div', { className: 'ma-per' }, row.itemId ? 'vem do item ' + (row.num != null ? row.num : '') + ' do mapa' : 'vem da sua lista'),
          btn('Trocar o insumo', function () { p.onEscolher(pdf.id, row.id); }, { cls: 'pq', attrs: { 'data-ma': 'trocar-insumo' } }))),
      c.vm || vm ? CU.painel({ vm: vm, conta: conta, calc: calc, h: hh, fornNome: fornNome, mostrarSinais: true }) : null,
      h('div', { className: 'ma-info', 'data-ma': 'como-fica' }, h('b', null, 'Como fica no mapa: '), 'valor R$ ' + MM().fmtPrecoMapa(precoFinal) + (row.unid ? ' por ' + row.unid : '') + '.', detEditavel ? null : h('span', { style: { overflowWrap: 'anywhere' } }, ' Detalhe do valor: “' + det + '”.')),
      !detEditavel ? null : h('div', { className: 'ma-sec', 'data-ma': 'sec-detalhe-valor' },
        h('label', { className: 'ma-sec-t', htmlFor: 'ma-detv' }, 'DETALHE DO VALOR (OPCIONAL)'),
        h('div', { className: 'ma-nota' }, 'Já vem com o texto que o fornecedor escreveu. Se você mudar, o seu texto vale e o sistema não troca.'),
        h('textarea', { id: 'ma-detv', className: 'ma-det', rows: 2, value: detValor, placeholder: 'Fabricante, marca, medida...', 'data-ma': 'detalhe-valor', onChange: function (e) { p.onDetalhe(pdf.id, row.id, e.target.value); } }),
        detVazio ? h('div', { className: 'ma-aviso', 'data-ma': 'detalhe-valor-vazio' }, 'Detalhe vazio: o Detalhe que já está nesta célula do mapa não será mexido.') : null,
        h('div', { className: 'ma-acoes' }, btn('Voltar ao texto do fornecedor', function () { p.onDetalhe(pdf.id, row.id, null); }, { cls: 'pq', disabled: detUsr === undefined, attrs: { 'data-ma': 'detalhe-voltar' } }))),
      h('div', { className: 'ma-acoes' }, btn('Deixar esta célula vazia', function () { p.onVazia(pdf.id, row.id); }, { cls: 'pq', attrs: { 'data-ma': 'deixar-vazia' } })));
  }

  // ── "Escolher outra linha do PDF ou outro insumo" ──
  function ModalEscolher(p) {
    var pdf = p.pdf, row = p.row, c = p.c, ls = pdf.leitura.linhas;
    var _bl = useState(''), buscaL = _bl[0], setBuscaL = _bl[1];
    var _bi = useState(''), buscaI = _bi[0], setBuscaI = _bi[1];
    var _l = useState(c && c.linhaIdx != null ? c.linhaIdx : null), selL = _l[0], setSelL = _l[1];
    var _i = useState(row.id), selI = _i[0], setSelI = _i[1]; // id do insumo de destino; 'nenhum' = não usar esta linha
    var _lb = useState(true), lembrar = _lb[0], setLembrar = _lb[1];
    var emUso = {}; Object.keys(pdf._cels || {}).forEach(function (rid) { var x = pdf._cels[rid]; if (x && x.linhaIdx != null && rid !== row.id) emUso[x.linhaIdx] = rid; });
    var nomeRow = {}; p.rows.forEach(function (r) { nomeRow[r.id] = r.nome; });
    var palavras = function (t) { return MM().maiusc(t).split(/[^A-Z0-9,]+/).filter(Boolean); };
    var okBusca = function (txt, t) { var ps = palavras(t), alvo = MM().maiusc(txt); return ps.every(function (w) { return alvo.indexOf(w) >= 0; }); };
    var linhasVis = ls.map(function (l, i) { return { l: l, i: i }; }).filter(function (x) { return !buscaL.trim() || okBusca(x.l.descricao + ' ' + (x.l.codigo || ''), buscaL); });
    var rowsVis = p.rows.filter(function (r) { return r.resolvida !== false && (!buscaI.trim() || okBusca(r.nome + ' ' + (r.detalhe || ''), buscaI)); });
    var destino = selI === 'nenhum' ? null : p.rows.filter(function (r) { return r.id === selI; })[0];
    var linhaSel = selL != null ? ls[selL] : null;
    var md = linhaSel && destino ? MM().medidaDiferente(linhaSel.descricao, destino.nome) : null;
    var podeUsar = true;
    return h(Janela, { sub: true, dataMa: 'modal-escolher', titulo: 'ESCOLHER OUTRA LINHA DO PDF OU OUTRO INSUMO', subtitulo: pdf.fornecedor.nome + ' × ' + row.nome, onFechar: p.onFechar,
      rodape: [btn('Cancelar', p.onFechar, { key: 'c' }), btn('USAR ESTA ESCOLHA', function () { p.onUsar({ linhaIdx: selL, destinoId: selI === 'nenhum' ? null : selI, lembrar: lembrar && !md }); }, { key: 'u', cls: 'p', disabled: !podeUsar, attrs: { 'data-ma': 'usar-escolha' } })] },
      c && c.linha ? h('div', { className: 'ma-nota' }, 'O sistema escolheu para esta célula a linha ', h('b', null, String(c.linha.descricao || '').toUpperCase()), ' (R$ ' + MM().fmtPrecoMapa(c.precoPdf) + '). Se você não concorda, troque a linha do PDF, troque o insumo do mapa ou deixe a célula vazia.') : h('div', { className: 'ma-nota' }, 'O sistema não achou linha para esta célula. Escolha a linha do PDF que serve.'),
      h('div', { className: 'ma-duas' },
        h('div', { className: 'ma-sec' }, h('div', { className: 'ma-sec-t' }, '1 · LINHAS DO PDF DE ' + pdf.fornecedor.nome + ' (' + ls.length + ')'),
          h('input', { className: 'ma-in', value: buscaL, onChange: function (e) { setBuscaL(e.target.value); }, placeholder: 'buscar nas linhas do PDF', 'data-ma': 'busca-linha' }),
          h('div', { className: 'ma-lista-esc', 'data-ma': 'lista-linhas' },
            h('button', { type: 'button', className: 'ma-radio' + (selL == null ? ' on' : ''), onClick: function () { setSelL(null); }, 'data-ma': 'nenhuma-linha' }, h('span', null, h('b', null, 'Nenhuma linha deste PDF serve: deixar a célula vazia'))),
            linhasVis.map(function (x) {
              return h('button', { type: 'button', key: x.i, className: 'ma-radio' + (selL === x.i ? ' on' : ''), onClick: function () { setSelL(x.i); }, 'data-ma': 'opcao-linha' },
                h('span', { style: { minWidth: 0 } }, h('b', null, String(x.i + 1).padStart(3, '0') + ' · ' + String(x.l.descricao || '').toUpperCase()), h('i', null, (x.l.qtd != null ? ConfUn.fmtN(x.l.qtd) + ' ' + (x.l.unid || '') + ' · ' : '') + 'R$ ' + MM().fmtPrecoMapa(x.l.unitario) + (c && c.linhaIdx === x.i ? ' · escolha do sistema' : '') + (emUso[x.i] ? ' · usada hoje em ' + nomeRow[emUso[x.i]] : ''))));
            }))),
        h('div', { className: 'ma-sec' }, h('div', { className: 'ma-sec-t' }, '2 · INSUMOS DESTE MAPA (' + p.rows.filter(function (r) { return r.resolvida !== false; }).length + ')'),
          h('input', { className: 'ma-in', value: buscaI, onChange: function (e) { setBuscaI(e.target.value); }, placeholder: 'buscar insumo (nome ou detalhe)', 'data-ma': 'busca-insumo' }),
          h('div', { className: 'ma-lista-esc', 'data-ma': 'lista-insumos' },
            h('button', { type: 'button', className: 'ma-radio' + (selI === 'nenhum' ? ' on' : ''), onClick: function () { setSelI('nenhum'); }, 'data-ma': 'nenhum-insumo' }, h('span', null, h('b', null, 'Não usar esta linha em nenhum insumo'))),
            rowsVis.map(function (r) { return h('button', { type: 'button', key: r.id, className: 'ma-radio' + (selI === r.id ? ' on' : ''), onClick: function () { setSelI(r.id); }, 'data-ma': 'opcao-insumo' }, h('span', null, h('b', null, r.nome), h('i', null, (r.qt || '') + ' ' + (r.unid || '') + (r.id === row.id ? ' · insumo desta célula' : '')))); })))),
      h('div', { className: 'ma-nota' }, 'Troque a linha do PDF quando o sistema pegou a linha errada deste fornecedor. Troque o insumo quando a linha do PDF é de outro item da sua lista. Escolha nenhuma linha para a célula ficar vazia. A busca olha o nome e também o Detalhe do insumo.'),
      linhaSel && destino ? h('label', { style: { display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 13, cursor: md ? 'not-allowed' : 'pointer', opacity: md ? 0.7 : 1 } }, h('input', { type: 'checkbox', checked: !md && lembrar, disabled: !!md, onChange: function (e) { setLembrar(e.target.checked); }, 'data-ma': 'lembrar-escolha', style: { width: 22, height: 22, flexShrink: 0 } }), h('span', null, 'Lembrar esta escolha (este texto do PDF de ' + pdf.fornecedor.nome + ' = ' + destino.nome + ')')) : null,
      md ? h('div', { className: 'ma-aviso', 'data-ma': 'aviso-medida' }, 'Não será lembrada: a medida é diferente (' + md.pdf.join(', ') + ' no PDF, ' + md.mapa.join(', ') + ' no insumo). Vale só nesta rodada. Quando a medida confere, a caixa fica liberada.') : null);
  }

  // ── resolver uma linha da LISTA (insumo, quantidade, unidade) com as mesmas ações do robô ──
  function ModalLinhaLista(p) {
    var R = MapacotRobo, A = R.Acoes, row = p.row, L = row.L, V = row.V;
    var _b = useState(''), busca = _b[0], setBusca = _b[1];
    var achados = useMemo(function () { if (busca.trim().length < 2) return null; var r = R.buscarCadastro(p.ctx, busca, 40); return r.todas.concat(r.parte).slice(0, 40); }, [busca, p.ctx]);
    var _q = useState(''), qtdTxt = _q[0], setQtdTxt = _q[1];
    var pend = V.pendencias || [];
    var cands = (V.m && (V.m.candidatos && V.m.candidatos.length ? V.m.candidatos : V.m.possiveis)) || [];
    var uni = p.unidades || VAZIO;
    var estadoOk = V.incluir === true;
    var hip = L.hip || [];
    var ap = function (fn) { p.onAcao(L.id, fn); };
    var tem = function (k) { return pend.indexOf(k) >= 0; };
    var secInsumo = h('div', { className: 'ma-sec', 'data-ma': 'sec-insumo' }, h('div', { className: 'ma-sec-t' }, 'INSUMO'),
      V.insumo ? h('div', null, chip('v', V.insumo.via === 'escolhido' ? 'ESCOLHIDO' : 'CERTO'), ' ', h('b', null, V.insumo.oficial)) : h('div', null, chip('a', tem('insumo-nao') ? 'NÃO ENCONTRADO' : 'CONFIRMAR'), ' ', V.m && V.m.status === 'provavel' ? h('span', null, 'Provável: ', h('b', null, V.m.oficial)) : null),
      !V.insumo && V.m && V.m.status === 'provavel' ? btn('Aceitar “' + V.m.oficial + '”', function () { ap(A.confirmarProvavel); }, { cls: 'pq p', attrs: { 'data-ma': 'aceitar-provavel' } }) : null,
      !V.insumo && cands.length ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } }, h('div', { className: 'ma-nota' }, 'Parecidos no cadastro:'), cands.map(function (x) { return h('button', { type: 'button', key: x.nome, className: 'ma-radio', onClick: function () { ap(function (l) { return A.escolherInsumo(l, x.nome); }); }, 'data-ma': 'candidato-insumo' }, h('span', null, h('b', null, x.nome))); })) : null,
      h('input', { className: 'ma-in', value: busca, onChange: function (e) { setBusca(e.target.value); }, placeholder: 'buscar outro insumo no cadastro', 'data-ma': 'busca-cadastro' }),
      achados ? h('div', { className: 'ma-lista-esc', 'data-ma': 'achados' }, achados.length ? achados.map(function (n) { return h('button', { type: 'button', key: n, className: 'ma-radio', onClick: function () { ap(function (l) { return A.escolherInsumo(l, n); }); setBusca(''); }, 'data-ma': 'achado' }, h('span', null, h('b', null, n))); }) : h('div', { className: 'ma-nota' }, 'Nada encontrado com “' + busca + '”.')) : null,
      h('div', { className: 'ma-acoes' }, btn('Cadastrar insumo novo', p.onCadastrar, { cls: 'pq', attrs: { 'data-ma': 'cadastrar-insumo' } })));
    var secQtd = (tem('qtd') || tem('qtd-confirmar') || tem('qtd-unidade-mudou')) ? h('div', { className: 'ma-sec', 'data-ma': 'sec-qtd' }, h('div', { className: 'ma-sec-t' }, 'QUANTIDADE'),
      tem('qtd-confirmar') && V.hipotese && V.hipotese.qtd ? btn('Confirmar quantidade ' + V.hipotese.qtd, function () { ap(A.confirmarQtd); }, { cls: 'pq p', attrs: { 'data-ma': 'confirmar-qtd' } }) : null,
      h('div', { style: { display: 'flex', gap: 8 } }, h('input', { className: 'ma-in', value: qtdTxt, onChange: function (e) { setQtdTxt(e.target.value); }, placeholder: 'digite a quantidade', inputMode: 'decimal', 'data-ma': 'qtd' }), btn('Usar', function () { if (qtdTxt.trim()) ap(function (l) { return A.definirQtd(l, qtdTxt.trim()); }); }, { cls: 'pq p', attrs: { 'data-ma': 'usar-qtd' } }))) : null;
    var secUn = (tem('unidade-falta') || tem('unidade-sugerida') || tem('unidade-desconhecida') || tem('unidade-diferente')) ? h('div', { className: 'ma-sec', 'data-ma': 'sec-unidade' }, h('div', { className: 'ma-sec-t' }, 'UNIDADE'),
      tem('unidade-diferente') && V.unidadeConflito ? h('div', null, h('div', { className: 'ma-aviso' }, 'Este insumo já foi usado em outro mapa com a unidade ' + V.usadaAntes + '; aqui a leitura deu ' + V.unidadeConflito.oficial + '.'), btn('Manter ' + V.unidadeConflito.oficial, function () { ap(A.manterUnidade); }, { cls: 'pq p', attrs: { 'data-ma': 'manter-unidade' } })) : null,
      V.u && V.u.sugestoes && V.u.sugestoes.length ? h('div', { className: 'ma-acoes' }, V.u.sugestoes.map(function (s) { return btn(s, function () { ap(function (l) { return A.escolherUnidade(l, s); }); }, { key: s, cls: 'pq', attrs: { 'data-ma': 'sugestao-unidade' } }); })) : null,
      h('select', { className: 'ma-in', value: '', onChange: function (e) { var v = e.target.value; if (v) ap(function (l) { return A.escolherUnidade(l, v); }); }, 'data-ma': 'escolher-unidade' }, [h('option', { key: '', value: '' }, 'escolher a unidade…')].concat(uni.map(function (u) { var n = typeof u === 'string' ? u : (u && (u.nome || u.sigla)) || ''; return h('option', { key: n, value: n }, n); })))) : null;
    var secDup = (tem('ja-no-mapa') || tem('repetida')) ? h('div', { className: 'ma-sec', 'data-ma': 'sec-dup' }, h('div', { className: 'ma-sec-t' }, tem('ja-no-mapa') ? 'JÁ ESTÁ NO MAPA' : 'LINHA REPETIDA'),
      tem('ja-no-mapa') && V.jaNoMapa ? h('div', { className: 'ma-tx' }, 'O insumo ', h('b', null, V.jaNoMapa.nome), ' já é o item ' + V.jaNoMapa.num + ' deste mapa. Para não duplicar, use o que já está lá.') : h('div', { className: 'ma-tx' }, 'Este insumo aparece mais de uma vez na sua lista (linha ' + V.repetidoDe + ').'),
      btn(tem('ja-no-mapa') ? 'Usar o item que já está no mapa' : 'Deixar esta linha de fora', function () { ap(A.deixarDeFora); p.onFechar(); }, { cls: 'pq p', attrs: { 'data-ma': 'usar-do-mapa' } })) : null;
    // Detalhe do insumo (igual ao do robô): vai para o “+ DETALHE” do item novo. Só em linha que pode entrar no mapa.
    var detTxt = (L.escolha && L.escolha.detalhe) || '';
    var secDetalhe = (tem('ja-no-mapa') || tem('repetida')) ? null : h('div', { className: 'ma-sec', 'data-ma': 'sec-detalhe' },
      h('label', { className: 'ma-sec-t', htmlFor: 'ma-det-' + L.id }, 'DETALHE (OPCIONAL)'),
      h('div', { className: 'ma-nota' }, 'Vai para o “+ DETALHE” deste item no mapa. Use para fabricante, marca, medida.'),
      h('textarea', { id: 'ma-det-' + L.id, className: 'ma-det', rows: 2, value: detTxt, placeholder: 'Fabricante, marca, medida...', 'data-ma': 'detalhe-linha', onChange: function (e) { var v = e.target.value; ap(function (l) { return A.definirDetalhe(l, v); }); } }),
      h('div', { style: { display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' } },
        h('span', { className: 'ma-nota', style: { flex: '1 1 200px' } }, 'Pode deixar vazio. O texto fica em letras maiúsculas.'),
        btn('Usar o que veio na lista', function () { ap(function (l) { return A.definirDetalhe(l, row.pop); }); }, { cls: 'pq', disabled: !!String(detTxt).trim() || !String(row.pop || '').trim(), attrs: { 'data-ma': 'detalhe-usar-lista', title: String(detTxt).trim() ? 'Apague o campo para usar o texto da lista' : 'Copia o texto original da sua linha para o Detalhe' } })));
    var secLeitura = tem('leitura') && L.incerta ? h('div', { className: 'ma-sec', 'data-ma': 'sec-leitura' }, h('div', { className: 'ma-sec-t' }, 'COMO O SISTEMA DEVE LER?'), L.incerta.opcoes.map(function (i) { var e = hip[i]; return h('button', { type: 'button', key: i, className: 'ma-radio', onClick: function () { ap(function (l) { return A.escolherLeitura(l, i); }); }, 'data-ma': 'opcao-leitura' }, h('span', null, h('b', null, (e.h.qtd ? e.h.qtd + ' ' : '') + (e.h.unid ? e.h.unid + ' ' : '') + (e.h.desc || '')))); })) : null;
    return h(Janela, { sub: true, dataMa: 'modal-linha-lista', titulo: 'RESOLVER UMA LINHA DA SUA LISTA', subtitulo: '“' + String(row.pop || '').trim() + '”', onFechar: p.onFechar,
      rodape: [btn('Deixar esta linha de fora', function () { ap(A.deixarDeFora); p.onFechar(); }, { key: 'f', attrs: { 'data-ma': 'linha-fora' } }), btn(estadoOk ? 'PRONTO' : 'FECHAR', p.onFechar, { key: 'p', cls: 'p', attrs: { 'data-ma': 'fechar-linha' } })] },
      h('div', { className: 'ma-info' }, 'O sistema leu: ', h('b', null, (V.hipotese && V.hipotese.qtd ? V.hipotese.qtd + ' ' : '') + (V.hipotese && V.hipotese.unid ? V.hipotese.unid + ' ' : '') + (V.hipotese && V.hipotese.desc ? V.hipotese.desc : ''))),
      estadoOk ? h('div', { className: 'ma-info', 'data-ma': 'linha-pronta', style: { borderLeftColor: '#8fd19e', background: '#eefaf1', color: '#14612a' } }, 'Linha pronta: ' + (V.qtd && V.qtd.valor) + ' ' + (V.unidade && V.unidade.oficial) + ' · ' + (V.insumo && V.insumo.oficial)) : null,
      secLeitura, secInsumo, secQtd, secUn, secDup, secDetalhe);
  }

  function ModalCelulaSemLinha(p) {
    var fila = p.fila;
    return h(Janela, { sub: true, dataMa: 'modal-celula-vazia', titulo: p.fornNome + ' × ' + p.row.nome, subtitulo: fila ? 'célula ' + (fila.pos + 1) + ' de ' + fila.total : '', onFechar: p.onFechar,
      rodape: [btn('Voltar à visão geral', p.onFechar, { key: 'v' }), fila ? btn(fila.pos + 1 >= fila.total ? 'TERMINAR' : 'PRÓXIMA ›', p.onSalvar, { key: 's', cls: 'p', attrs: { 'data-ma': 'salvar-celula' } }) : null] },
      h('div', { className: 'ma-info' }, 'Esta célula está sem linha do PDF (vazia). Para escolher uma linha, use o botão abaixo.'),
      h('div', { className: 'ma-acoes' }, btn('Escolher linha do PDF', function () { p.onEscolher(p.pdfId, p.row.id); }, { attrs: { 'data-ma': 'escolher' } })));
  }

  // ═════════════════════════ PASSO 4 · APLICAR ═════════════════════════
  function Aplicar(p) {
    var pl = p.plano, vz = pl.vazias;
    var total = pl.valores.length;
    return h(React.Fragment, null,
      h('div', { className: 'ma-sec', 'data-ma': 'o-que-entra' }, h('div', { className: 'ma-sec-t' }, 'O QUE ENTRA NO MAPA'),
        h('div', { className: 'ma-resumo' }, chip('v', total + (total === 1 ? ' VALOR' : ' VALORES'), { 'data-ma-n': 'valores' }), vz.medida ? chip('r', vz.medida + ' FICAM VAZIOS (MEDIDA DIFERENTE)') : null, vz.naoCotou ? chip('s', vz.naoCotou + ' FICAM VAZIOS (NÃO COTOU)') : null, vz.confirmar ? chip('a', vz.confirmar + ' FICAM VAZIOS (FALTA CONFIRMAR)') : null),
        h('table', { className: 'ma-tab', 'data-ma': 'por-fornecedor' }, h('tbody', null, pl.porFornecedor.map(function (f) { return h('tr', { key: f.pdfId }, h('td', { style: { fontWeight: 700 } }, f.nome), h('td', null, f.n + ' de ' + f.de + ' insumos')); }))),
        p.novosItens.length ? h('div', { className: 'ma-info', 'data-ma': 'itens-novos' }, h('b', null, plural(p.novosItens.length, 'insumo novo', 'insumos novos') + ' da sua lista entram no mapa:'),
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 } }, p.novosItens.map(function (n, i) {
            return h('div', { key: i, 'data-ma': 'item-novo' }, h('div', { style: { fontWeight: 700, overflowWrap: 'anywhere' } }, n.descricao + ' (' + n.qtd + ' ' + n.unid + ')'),
              n.detalhe ? h('div', { 'data-ma': 'item-novo-detalhe', style: { overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' } }, h('b', null, 'Detalhe: '), n.detalhe) : h('div', { 'data-ma': 'item-novo-sem-detalhe', style: { color: '#5b6579' } }, 'sem Detalhe'));
          }))) : null,
        p.substituidas ? h('div', { className: 'ma-aviso', 'data-ma': 'substituidas' }, plural(p.substituidas, 'célula já tinha', 'células já tinham') + (p.substituidas === 1 ? ' outro valor no mapa e vai ser substituída.' : ' outro valor no mapa e vão ser substituídas.') + ' Antes de aplicar o sistema guarda uma cópia do mapa.') : null,
        p.colisoes.length ? h('div', { className: 'ma-aviso', 'data-ma': 'colisoes' }, 'Dois PDFs do mesmo fornecedor cotaram o mesmo insumo: ' + p.colisoes.map(function (c) { return c.forn + ' · ' + c.insumo; }).join('; ') + '. Vale o do PDF que está mais abaixo na lista.') : null,
        p.pendentesLista.length ? h('div', { className: 'ma-aviso', 'data-ma': 'pendentes-lista' }, h('b', null, plural(p.pendentesLista.length, 'linha da sua lista ficou', 'linhas da sua lista ficaram') + ' sem resolver e NÃO entram no mapa: '), p.pendentesLista.map(function (r) { return '“' + r.pop + '”'; }).join('; ') + '. Volte ao passo 3 para resolver.') : null,
        h('div', { className: 'ma-nota' }, 'Junto com cada preço vai para o Detalhe da célula o texto que o fornecedor escreveu e, onde houve conta, a origem dela (ou o texto que você digitou na célula). O Detalhe que você digitou em cada insumo novo vai para o item. Quantidade e unidade do mapa seguem a sua lista. Fornecedores sem preço ficam em branco, como hoje.')),
      h('div', { className: 'ma-sec', 'data-ma': 'vai-aprender' }, h('div', { className: 'ma-sec-t' }, 'O QUE O SISTEMA VAI APRENDER NESTA RODADA'),
        (pl.aprenderInsumo.length + pl.aprenderConta.length + pl.aprenderCnpj.length) === 0 ? h('div', { className: 'ma-nota' }, 'Nada de novo: o que entra já era conhecido ou não pediu para lembrar.') : null,
        pl.aprenderInsumo.map(function (x, i) { return h('div', { key: 'i' + i, className: 'ma-tx' }, chip('az', 'ESCOLHA'), ' ', x.texto.toUpperCase(), ' (', x.forn, ') → ', h('b', null, x.oficial)); }),
        p.aprenderLista.map(function (x, i) { return h('div', { key: 'l' + i, className: 'ma-tx' }, chip('az', 'SUA LISTA'), ' ', x.texto.toUpperCase(), ' → ', h('b', null, x.oficial)); }),
        pl.aprenderConta.map(function (x, i) { return h('div', { key: 'c' + i, className: 'ma-tx' }, chip('az', 'CONTA'), ' ', x.texto.toUpperCase(), ' ', x.forn, ' · ', x.nota || ''); }),
        pl.aprenderCnpj.map(function (x, i) { return h('div', { key: 'n' + i, className: 'ma-tx' }, chip('az', 'CNPJ'), ' ', cnpjFmt(x.cnpj), ' = ', h('b', null, x.nome)); }),
        h('div', { className: 'ma-nota' }, 'Não aprende: o que já estava guardado e os casos de medida diferente. Medida diferente que você aceitar vale só nesta rodada e não é lembrada.')),
      p.revisao.length ? h('div', { className: 'ma-sec', 'data-ma': 'revisao' }, h('div', { className: 'ma-sec-t' }, 'REVISÃO DO QUE JÁ ESTÁ APRENDIDO · ' + plural(p.revisao.length, 'CASO', 'CASOS') + ' COM MEDIDA DIFERENTE'),
        h('div', { className: 'ma-nota' }, 'Olhando só os insumos desta rodada, o sistema já guardou textos de fornecedor com medida diferente da do insumo. Pode ter sido de propósito (equivalente aceito). Aqui você mantém ou desfaz cada um. Desfazer vale na hora, não depende do Aplicar.'),
        h('table', { className: 'ma-tab ma-tab-card' }, h('thead', null, h('tr', null, h('th', null, 'TEXTO DO FORNECEDOR'), h('th', null, 'FOI ENSINADO COMO'), h('th', null, 'DATA'), h('th', null, 'AÇÃO'))),
          h('tbody', null, p.revisao.map(function (r, i) { return h('tr', { key: i, 'data-ma': 'caso-revisao' }, h('td', null, r.texto), h('td', null, r.insumo), h('td', null, r.data ? MM().dataCurta(r.data) : ''), h('td', null, btn('Desfazer', function () { p.onDesfazerAprendido(r.texto); }, { cls: 'pq', attrs: { 'data-ma': 'desfazer-aprendido' } }))); })))) : null,
      h('div', { className: 'ma-info', 'data-ma': 'modo-aplicar' }, h('b', null, 'Como o mapa é preenchido: '), 'nada entra no mapa sem você apertar o botão APLICAR. Antes de gravar, o sistema guarda uma cópia do mapa para você poder voltar atrás.'));
  }

  // ═════════════════════════ PASSO 5 · MAPA PREENCHIDO ═════════════════════════
  function Pronto(p) {
    var f = p.feito;
    return h(React.Fragment, null,
      h('div', { className: 'ma-resumo', 'data-ma': 'resumo-pronto' }, chip(f.desfeito ? 's' : 'v', f.desfeito ? 'APLICAÇÃO DESFEITA' : 'MAPA PREENCHIDO'), chip('az', f.valores + (f.valores === 1 ? ' VALOR GRAVADO' : ' VALORES GRAVADOS')), f.vazias ? chip('s', f.vazias + (f.vazias === 1 ? ' CÉLULA FICOU VAZIA' : ' CÉLULAS FICARAM VAZIAS')) : null, f.itensNovos ? chip('az', plural(f.itensNovos, 'ITEM NOVO', 'ITENS NOVOS')) : null, chip('az', f.aprendidos + (f.aprendidos === 1 ? ' ESCOLHA/CONTA APRENDIDA' : ' ESCOLHAS E CONTAS APRENDIDAS'))),
      h('div', { className: 'ma-nota' }, f.desfeito ? 'Os valores que esta aplicação escreveu foram retirados do mapa.' : 'O mapa já está com os valores e o Detalhe de cada célula. Antes de gravar, o sistema guardou uma cópia do mapa.'),
      f.msgDesfazer ? h('div', { className: 'ma-info', 'data-ma': 'msg-desfazer' }, f.msgDesfazer) : null,
      h('div', { className: 'ma-acoes' }, btn('Desfazer esta aplicação', p.onDesfazerAplicacao, { disabled: f.desfeito, attrs: { 'data-ma': 'desfazer-aplicacao' } }), btn('Desfazer o que foi ensinado', p.onDesfazerEnsino, { disabled: f.ensinoDesfeito || !f.aprendidos, attrs: { 'data-ma': 'desfazer-ensino' } })),
      h('div', { className: 'ma-sec-t' }, 'O QUE FAZER AGORA, NESTA ORDEM (CADA PASSO É OPCIONAL)'),
      h('div', { className: 'ma-card' }, h('div', { className: 'ma-card-t' }, chip('az', '1'), h('b', null, 'Conferir o mapa')), h('div', { className: 'ma-nota' }, 'Abra o mapa e confira os valores. Qualquer célula continua editável do jeito de sempre.'), h('div', { className: 'ma-acoes' }, btn('Abrir o mapa', p.onFechar, { cls: 'p', attrs: { 'data-ma': 'abrir-mapa' } }))),
      p.rodape ? h(CartaoRodape, p.rodape) : null,
      h('div', { className: 'ma-card' }, h('div', { className: 'ma-card-t' }, chip('az', p.rodape ? '3' : '2'), h('b', null, 'Transferir do almoxarifado'), chip('s', 'SÓ SE HOUVER')), h('div', { className: 'ma-nota' }, 'Abre a mesma janela de transferência do mapa (a do ícone de caixa de cada item). Você marca o que sai do almoxarifado e a quantidade, e o sistema grava tudo de uma vez. O robô não sabe o que existe no almoxarifado e nunca grava retirada sozinho: a escolha é sempre sua.'), h('div', { className: 'ma-acoes' }, btn('Transferir do almoxarifado', p.onAlmox, { attrs: { 'data-ma': 'abrir-almox' } }), btn(f.semAlmox ? '✓ Sem transferência' : 'Não há nada para transferir', p.onSemAlmox, { attrs: { 'data-ma': 'sem-almox' } }))),
      h('div', { className: 'ma-card' }, h('div', { className: 'ma-card-t' }, chip('az', p.rodape ? '4' : '3'), h('b', null, 'Criar o pedido de compra')), h('div', { className: 'ma-nota' }, 'Abre o Criar Pedido do mapa. Ele já considera o que saiu do almoxarifado: só entra no pedido o que ainda falta, e item totalmente atendido não pode ser pedido. Por isso transferir antes do pedido é a ordem certa. Uma linha 100% atendida fica trancada no mapa; para destravar, estorne a retirada no histórico do item.'), h('div', { className: 'ma-acoes' }, btn('Criar Pedido', p.onPedido, { attrs: { 'data-ma': 'criar-pedido' } }))));
  }

  // ═════════════════════════ FASE 5 — RODAPÉ PELO CADASTRO ═════════════════════════
  // Botão separado, depois de fornecedores e valores. Só CONTATO e CONDIÇÕES DE PAGAMENTO; nunca sobrescreve campo preenchido.
  function CartaoRodape(p) {
    var r = p.plano.resumo, n = p.plano.fornecedores.length, f = p.feito;
    return h('div', { className: 'ma-card', 'data-ma': 'cartao-rodape' },
      h('div', { className: 'ma-card-t' }, chip('az', '2'), h('b', null, 'Preencher o rodapé pelo cadastro'), chip('s', 'OPCIONAL')),
      h('div', { className: 'ma-nota' }, 'Copia do cadastro de cada fornecedor o CONTATO (vendedor) e as CONDIÇÕES DE PAGAMENTO, só onde o campo do mapa está vazio. O que você já escreveu nunca é trocado. Se o fornecedor tem mais de uma opção no cadastro, você escolhe.'),
      !n ? h('div', { className: 'ma-info', 'data-ma': 'rodape-sem-forn' }, 'Nenhum fornecedor com nome neste mapa.')
        : h('div', { className: 'ma-resumo', 'data-ma': 'rodape-resumo' },
          r.unicos ? chip('v', plural(r.unicos, 'campo com opção única', 'campos com opção única')) : null,
          r.escolher ? chip('a', plural(r.escolher, 'campo para você escolher', 'campos para você escolher')) : null,
          r.preenchidos ? chip('s', plural(r.preenchidos, 'campo já preenchido', 'campos já preenchidos')) : null,
          r.semCadastro ? chip('s', plural(r.semCadastro, 'campo sem cadastro', 'campos sem cadastro')) : null),
      f ? h('div', { className: 'ma-info', 'data-ma': 'rodape-msg' }, f.msg) : null,
      h('div', { className: 'ma-acoes' },
        btn(f && !f.desfeito ? 'Conferir ou preencher mais' : 'Preencher o rodapé', p.onAbrir, { disabled: !n || (!r.unicos && !r.escolher), cls: f ? '' : 'p', attrs: { 'data-ma': 'rodape-abrir' } }),
        f && !f.desfeito ? btn('Desfazer o rodapé', p.onDesfazer, { attrs: { 'data-ma': 'rodape-desfazer' } }) : null));
  }
  function CelulaRodape(p) {
    var c = p.campo, chave = p.fornId + '|' + c.campo, sel = p.escolhas[chave];
    var cab = h('div', { className: 'ma-kv-t' }, h('b', null, c.rotulo));
    if (c.estado === 'preenchido') return h('div', { className: 'ma-rod-cel', 'data-ma-rodape': chave, 'data-estado': 'preenchido' }, cab, chip('s', 'JÁ PREENCHIDO'), h('div', { className: 'ma-nota' }, c.atual));
    if (c.estado === 'sem_cadastro') return h('div', { className: 'ma-rod-cel', 'data-ma-rodape': chave, 'data-estado': 'sem_cadastro' }, cab, chip('s', 'SEM CADASTRO'), h('div', { className: 'ma-nota' }, c.campo === 'contato' ? 'Este fornecedor não tem vendedor cadastrado.' : 'Este fornecedor não tem forma de pagamento cadastrada.'));
    if (c.estado === 'longo') return h('div', { className: 'ma-rod-cel', 'data-ma-rodape': chave, 'data-estado': 'longo' }, cab, chip('r', 'TEXTO MAIOR QUE O CAMPO'), h('div', { className: 'ma-nota' }, 'O cadastro tem um texto maior do que cabe neste campo do mapa. Preencha à mão no mapa.'));
    if (c.estado === 'unico') return h('label', { className: 'ma-rod-cel', 'data-ma-rodape': chave, 'data-estado': 'unico' }, cab, chip('v', 'OPÇÃO ÚNICA'),
      h('span', { className: 'ma-rod-op' }, h('input', { type: 'checkbox', checked: sel !== null, onChange: function (e) { p.onEscolher(chave, e.target.checked ? c.valor : null); }, 'data-ma': 'rodape-usar' }), ' ', c.valor));
    return h('div', { className: 'ma-rod-cel', 'data-ma-rodape': chave, 'data-estado': 'escolher' }, cab, chip('a', 'ESCOLHA UMA'),
      c.opcoes.map(function (o, i) { return h('label', { key: i, className: 'ma-rod-op' }, h('input', { type: 'radio', name: 'rod-' + chave, checked: sel === o, onChange: function () { p.onEscolher(chave, o); }, 'data-ma': 'rodape-opcao' }), ' ', o); }),
      h('label', { className: 'ma-rod-op' }, h('input', { type: 'radio', name: 'rod-' + chave, checked: sel == null, onChange: function () { p.onEscolher(chave, null); }, 'data-ma': 'rodape-nenhuma' }), ' Deixar vazio'));
  }
  function ModalRodape(p) {
    // escolhas iniciais: só as opções únicas vêm marcadas; o resto espera por ele
    var _e = useState(function () { var e = {}; p.plano.fornecedores.forEach(function (f) { f.campos.forEach(function (c) { e[f.fornId + '|' + c.campo] = c.estado === 'unico' ? c.valor : null; }); }); return e; }), escolhas = _e[0], setEscolhas = _e[1];
    var onEscolher = function (chave, v) { setEscolhas(function (e) { var n = Object.assign({}, e); n[chave] = v; return n; }); };
    var lista = [];
    p.plano.fornecedores.forEach(function (f) { f.campos.forEach(function (c) { var v = escolhas[f.fornId + '|' + c.campo]; if (v != null && (c.estado === 'unico' || c.estado === 'escolher')) lista.push({ fornId: f.fornId, campo: c.campo, valor: v }); }); });
    return h(Janela, { sub: true, dataMa: 'rodape-modal', titulo: 'PREENCHER O RODAPÉ PELO CADASTRO', subtitulo: 'Só CONTATO e CONDIÇÕES DE PAGAMENTO, só onde está vazio', onFechar: p.onFechar,
      rodape: [h('span', { key: 'm', className: 'ma-ft-msg', 'data-ma': 'rodape-contagem' }, lista.length ? 'Vai preencher ' + plural(lista.length, 'campo') + '. Nada é gravado antes de APLICAR RODAPÉ.' : 'Nada marcado para preencher.'),
        btn('Cancelar', p.onFechar, { key: 'c', attrs: { 'data-ma': 'rodape-cancelar' } }),
        btn('APLICAR RODAPÉ', function () { p.onAplicar(lista); }, { key: 'a', cls: 'p', disabled: !lista.length, attrs: { 'data-ma': 'rodape-aplicar' } })] },
      p.plano.fornecedores.map(function (f) {
        return h('div', { key: f.fornId, className: 'ma-card', 'data-ma': 'rodape-forn', 'data-forn': f.nome }, h('div', { className: 'ma-card-t' }, h('b', null, f.nome)),
          h('div', { className: 'ma-rod-grid' }, f.campos.map(function (c) { return h(CelulaRodape, { key: c.campo, fornId: f.fornId, campo: c, escolhas: escolhas, onEscolher: onEscolher }); })));
      }));
  }

  // ═════════════════════════ A JANELA PRINCIPAL ═════════════════════════
  function ModalMapaAuto(props) {
    injetarCss();
    var R = MapacotRobo, CU = ConfUn, M = MM();
    var insumosCad = props.cadastrosInsumos || VAZIO, unidadesCad = props.cadastrosUnidades || VAZIO;
    var cadNomes = useMemo(function () { return nomesFornecedores(props.cadastrosFornecedores); }, [props.cadastrosFornecedores]);
    var mapaItens = (props.mapa && props.mapa.itens) || VAZIO;
    var travados = props.itensTravados || {};
    var memCnpj = props.memoriaCnpj || {};

    var _p = useState(1), passo = _p[0], setPasso = _p[1];
    var _t = useState(''), texto = _t[0], setTexto = _t[1];
    var _a = useState('colar'), aba = _a[0], setAba = _a[1];
    var _x = useState(null), excel = _x[0], setExcel = _x[1];
    var _l = useState([]), linhas = _l[0], setLinhas = _l[1];
    var _pd = useState([]), pdfs = _pd[0], setPdfs = _pd[1];
    var _le = useState([]), lendo = _le[0], setLendo = _le[1];
    var _fa = useState([]), falhas = _fa[0], setFalhas = _fa[1];
    var _er = useState(''), erro = _er[0], setErro = _er[1];
    var _mf = useState(null), modalForn = _mf[0], setModalForn = _mf[1];
    var _mc = useState(null), modalCel = _mc[0], setModalCel = _mc[1];
    var _me = useState(null), modalEsc = _me[0], setModalEsc = _me[1];
    var _ml = useState(null), modalLinha = _ml[0], setModalLinha = _ml[1];
    var _mo = useState('geral'), modo = _mo[0], setModo = _mo[1];
    var _ne = useState({}), naoEnsinar = _ne[0], setNaoEnsinar = _ne[1];
    var _al = useState([]), aprendLinhasBd = _al[0], setAprendLinhasBd = _al[1];
    var _ap = useState(false), aplicando = _ap[0], setAplicando = _ap[1];
    var _fe = useState(null), feito = _fe[0], setFeito = _fe[1];
    var _cs = useState(false), confSaida = _cs[0], setConfSaida = _cs[1];
    var _fi = useState(null), filaCel = _fi[0], setFilaCel = _fi[1];
    var _mr = useState(false), modalRodape = _mr[0], setModalRodape = _mr[1];
    var _rf = useState(null), rodapeFeito = _rf[0], setRodapeFeito = _rf[1];
    var textoLido = useRef(null), excelLido = useRef(null);
    var ordemPdf = useRef(0);
    var cadRef = useRef(cadNomes), cnpjRef = useRef(memCnpj);
    cadRef.current = cadNomes; cnpjRef.current = memCnpj;

    useEffect(function () { var o = document.body.style.overflow; document.body.style.overflow = 'hidden'; return function () { document.body.style.overflow = o; }; }, []);
    useEffect(function () { document.body.style.overflow = 'hidden'; }, [props.bancoAberto]);

    // ── o que o sistema já aprendeu (com as datas), para o "já sabia · 14/10" e "aceitou antes em 27/10" ──
    useEffect(function () {
      var vivo = true;
      try {
        fetch(SUPABASE_URL + '/rest/v1/insumo_aprendizado?select=texto_original,insumo_descricao,atualizado_em&order=atualizado_em.asc', { headers: SB, cache: 'no-store' })
          .then(function (r) { return r.ok ? r.json() : []; })
          .then(function (rows) {
            if (!vivo) return;
            setAprendLinhasBd((rows || []).filter(function (r) { return r && !/^(UNID|CONTA|CNPJ)::/.test(String(r.texto_original || '')); }).map(function (r) { return { texto: String(r.texto_original || '').toUpperCase(), insumo: r.insumo_descricao, data: r.atualizado_em }; }));
          }).catch(function () {});
      } catch (e) {}
      return function () { vivo = false; };
    }, []);
    var aprendLinhas = useMemo(function () {
      var viva = props.aprendizados || {};
      var doBd = aprendLinhasBd.filter(function (a) { return viva[a.texto] !== undefined; });
      var temNoBd = {}; doBd.forEach(function (a) { temNoBd[a.texto] = 1; });
      var extra = Object.keys(viva).filter(function (k) { return !temNoBd[k]; }).map(function (k) { return { texto: k, insumo: viva[k], data: null }; });
      return doBd.concat(extra);
    }, [aprendLinhasBd, props.aprendizados]);
    var mapaAprend = useMemo(function () {
      var m = Object.assign({}, props.aprendizados || {});
      aprendLinhas.forEach(function (a) { m[a.texto] = a.insumo; }); // a mais recente vence
      return m;
    }, [aprendLinhas, props.aprendizados]);

    // ── lista de materiais: o mesmo leitor/conferidor do robô de insumos ──
    var usoAnterior = useMemo(function () { return R.construirUsoAnterior(props.mapas || [], props.mapa && props.mapa.id); }, [props.mapas, props.mapa && props.mapa.id]);
    var ctx = useMemo(function () { return R.criarContexto({ insumos: insumosCad, unidades: unidadesCad, aprendizados: props.aprendizados || {}, aprendizadosUnidade: props.aprendizadosUnidade || {}, mapaItens: mapaItens, usoAnterior: usoAnterior }); }, [insumosCad, unidadesCad, props.aprendizados, props.aprendizadosUnidade, mapaItens, usoAnterior]);
    var vs = useMemo(function () { return linhas.length ? R.calcularTudo(linhas, ctx) : []; }, [linhas, ctx]);
    var catAnterior = useRef({ i: insumosCad, u: unidadesCad });
    useEffect(function () {
      var antes = catAnterior.current; catAnterior.current = { i: insumosCad, u: unidadesCad };
      if (antes.i === insumosCad && antes.u === unidadesCad) return;
      setLinhas(function (prev) { return prev.length ? R.reavaliar(prev, ctx) : prev; });
    }, [insumosCad, unidadesCad]);

    var rowsMapa = useMemo(function () {
      return mapaItens.filter(function (i) { return i && !i.excluido && String(i.descricao || '').trim() && !(travados[i.id] && travados[i.id].atendido); })
        .map(function (i) { return { id: 'm_' + i.id, pop: i.descricao, nome: i.descricao, qt: i.qt, unid: i.unid, detalhe: i.detalhe || '', itemId: i.id, num: i.num, resolvida: true }; });
    }, [mapaItens, travados]);
    var nTravados = mapaItens.filter(function (i) { return i && !i.excluido && travados[i.id] && travados[i.id].atendido; }).length;
    var rowsLista = useMemo(function () {
      var out = [];
      linhas.forEach(function (L, i) {
        var V = vs[i]; if (!V || V.estado === 'ignorada' || V.estado === 'fora') return;
        var hip = V.hipotese || {};
        out.push({ id: 'l_' + L.id, pop: String(L.original || L.texto || '').trim(), nome: V.insumo ? V.insumo.oficial : (hip.desc || ''), qt: V.qtd && V.qtd.ok ? String(V.qtd.valor) : (hip.qtd ? String(hip.qtd) : ''), unid: V.unidade ? V.unidade.oficial : (hip.unid || ''), detalhe: R.detalheDe(L), itemId: null, resolvida: V.incluir === true, L: L, V: V });
      });
      return out;
    }, [linhas, vs]);
    var rows = useMemo(function () { return rowsMapa.concat(rowsLista); }, [rowsMapa, rowsLista]);
    var nIgnoradas = vs.filter(function (V) { return V && V.estado === 'ignorada'; }).length;
    var pendentesLista = rowsLista.filter(function (r) { return r.resolvida === false; });

    // ── grade e plano (puros; nada é gravado) ──
    var S = { rows: rows, pdfs: pdfs, aprendizados: mapaAprend, aprendLinhas: aprendLinhas, aprendUnidade: props.aprendizadosUnidade || {}, memoriaContas: props.aprendizadosConta || {}, mapa: props.mapa, naoEnsinar: naoEnsinar };
    var G = useMemo(function () { return passo >= 3 && passo <= 4 ? M.grade(S) : null; }, [passo, rows, pdfs, mapaAprend, aprendLinhas, props.aprendizadosUnidade, props.aprendizadosConta, naoEnsinar]);
    var plano = useMemo(function () { return G ? M.planoAplicacao(S, G) : null; }, [G]);
    var rowPorId = {}; rows.forEach(function (r) { rowPorId[r.id] = r; });
    var pdfPorId = {}; pdfs.forEach(function (x) { pdfPorId[x.id] = x; });
    var cel = function (pdfId, rowId) { var x = pdfPorId[pdfId]; return x && x._cels ? x._cels[rowId] : null; };

    // ── ações sobre os PDFs ──
    var updPdf = function (id, fn) { setPdfs(function (prev) { return trocaPdf(prev, id, fn); }); };
    var addPdfs = function (files) {
      setErro('');
      files.forEach(function (f) {
        if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') { setFalhas(function (prev) { return prev.concat([{ nome: f.name, msg: 'Este arquivo não é um PDF.' }]); }); return; }
        var ord = ++ordemPdf.current;
        setLendo(function (prev) { return prev.concat([f.name]); });
        lerArquivoPdf(f).then(function (paginas) {
          var novo = novoPdf(f, paginas, cadRef.current, cnpjRef.current); novo.ord = ord;
          setPdfs(function (prev) { return prev.concat([novo]).sort(function (a, b) { return a.ord - b.ord; }); });
        }).catch(function (err) {
          setFalhas(function (prev) { return prev.concat([{ nome: f.name, msg: (err && err.message) || 'Não consegui ler este PDF.' }]); });
        }).then(function () { setLendo(function (prev) { var i = prev.indexOf(f.name); return i < 0 ? prev : prev.slice(0, i).concat(prev.slice(i + 1)); }); });
      });
    };
    // cadastro de fornecedores mudou (ex.: cadastrou um novo): refaz a sugestão dos PDFs ainda sem fornecedor
    var cadAnt = useRef(cadNomes);
    useEffect(function () {
      if (cadAnt.current === cadNomes) return; cadAnt.current = cadNomes;
      setPdfs(function (prev) { return prev.map(function (x) {
        if (x.fornecedor.nome || x.fornecedor.ignorado) return x;
        var rec = M.reconhecerFornecedor(x.leitura.emitente, cadNomes, cnpjRef.current);
        return copia(x, { fornecedor: copia(x.fornecedor, { estado: rec.estado, sugestao: rec.sugestao, candidatos: rec.candidatos, motivo: rec.motivo, viaCnpj: rec.viaCnpj, nome: rec.estado === 'reconhecido' ? rec.sugestao : '', escolhido: rec.estado === 'reconhecido' }) });
      }); });
    }, [cadNomes]);
    var lerExcel = function (file) {
      setErro('');
      var rd = new FileReader();
      rd.onerror = function () { setErro('Não foi possível abrir o arquivo.'); };
      rd.onload = function (ev) {
        try {
          var wb = XLSX.read(new Uint8Array(ev.target.result), { type: 'array' }), aoa = null;
          for (var s = 0; s < wb.SheetNames.length && !aoa; s++) {
            var m = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[s]], { header: 1, defval: '' });
            if (m.some(function (row) { return row.some(function (c) { return String(c).trim() !== ''; }); })) aoa = m;
          }
          if (!aoa) { setErro('A planilha está vazia.'); return; }
          var pl = R.lerPlanilha(aoa, ctx), res;
          if (pl.texto) res = R.lerTexto(aoa.map(function (row) { return row.map(function (c) { return String(c).trim(); }).filter(Boolean).join(' '); }).filter(Boolean).join('\n'), ctx);
          else res = R.lerLinhasEstruturadas(pl.rows, ctx);
          if (!res.linhas || !res.linhas.length) { setErro('Não encontrei nenhuma linha na planilha.'); return; }
          setExcel({ nome: file.name, n: res.linhas.length, linhas: res.linhas }); excelLido.current = null;
        } catch (err) { setErro('Não foi possível ler o arquivo. Confirme que é um Excel válido (.xlsx ou .xls).'); }
      };
      rd.readAsArrayBuffer(file);
    };
    var definirFornecedor = function (id, nome, lembrarCnpj) {
      updPdf(id, function (x) { return copia(x, { fornecedor: copia(x.fornecedor, { nome: nome, escolhido: true, ignorado: false, lembrarCnpj: lembrarCnpj === undefined ? x.fornecedor.lembrarCnpj : !!lembrarCnpj }) }); });
    };

    // ── leitura por IA (só quando ele clica) ──
    // 1º tenta a função nova (parse-orcamento-v2): ela devolve quantidade, unidade, unitário, desconto, total e emitente COMO ESTÃO NO PDF,
    // e a conta quantidade × unitário = total é refeita aqui (M.leituraDeIA). 2º, se ela não responder, usa a antiga (parse-orcamento):
    // só descrição, unidade e preço, como sempre foi. Se a nova estourar o tempo, NÃO tenta a antiga (evita cobrar duas vezes).
    var chamarIA = function (funcao, b64, nomeArq, ms, exigeV2) {
      var ctl = new AbortController(), alarme = setTimeout(function () { ctl.abort(); }, ms);
      return fetch(SUPABASE_URL + '/functions/v1/' + funcao, { method: 'POST', headers: Object.assign({}, SB, { 'Content-Type': 'application/json' }), body: JSON.stringify({ pdf_base64: b64, filename: nomeArq }), signal: ctl.signal })
        .then(function (r) { if (!r.ok) throw new Error('O servidor respondeu com erro (' + r.status + '). Tente novamente em instantes.'); return r.json(); })
        .then(function (data) {
          clearTimeout(alarme);
          if (data.error) throw new Error((data.error && data.error.message) || 'Erro na IA');
          var txt = (data.content || []).filter(function (b) { return b.type === 'text'; }).map(function (b) { return b.text; }).join('');
          var parsed = JSON.parse(txt.replace(/```json|```/g, '').trim());
          if (exigeV2 && !(parsed && parsed.versao === 2 && Array.isArray(parsed.itens))) throw new Error('A IA devolveu um formato inesperado.');
          return { data: data, parsed: parsed };
        })
        .catch(function (e) { clearTimeout(alarme); throw e; });
    };
    var lerComIA = function (id) {
      var pdf = pdfPorId[id]; if (!pdf) return;
      updPdf(id, function (x) { return copia(x, { iaLendo: true, iaErro: '' }); });
      var falha = function (msg) { updPdf(id, function (x) { return copia(x, { iaLendo: false, iaErro: msg }); }); };
      var rd = new FileReader();
      rd.onerror = function () { falha('Erro ao ler o arquivo.'); };
      rd.onload = function () {
        var b64 = String(rd.result).split(',')[1], limite = 60;
        chamarIA('parse-orcamento-v2', b64, pdf.nome, 60000, true)
          .then(function (r2) { r2.versao = 2; return r2; }, function (e) {
            if (e && e.name === 'AbortError') throw e;
            limite = 30;
            return chamarIA('parse-orcamento', b64, pdf.nome, 30000, false).then(function (r1) { r1.versao = 1; r1.volta = true; return r1; });
          })
          .then(function (res) {
            var data = res.data, parsed = res.parsed;
            var usage = data.usage || {}, inp = usage.input_tokens || 0, out = usage.output_tokens || 0;
            return buscarCotacaoDolarIA().then(function (usd) {
              var custo = ((inp * 3 + out * 15) / 1e6) * usd;
              sbSaveIaUso({ fornecedor: parsed.fornecedor || '', arquivo: pdf.nome, tokens_input: inp, tokens_output: out, custo_brl: custo, itens_lidos: (parsed.itens || []).length, obra_id: (props.mapa && props.mapa.obra) || '' }).then(function () { if (props.onIaUso) props.onIaUso({ custo: custo }); });
              var locais = [];
              try { var txts = []; pdf.paginas.forEach(function (pg) { pg.items.forEach(function (it) { if (String(it.s || '').trim() !== '') txts.push(it.s); }); }); locais = parsearPDFTextoLerIAGlobal(txts) || []; } catch (e) { locais = []; }
              var itens = parsed.itens || [];
              try { itens = CU.mesclar(itens, locais); } catch (e) {}
              var lei = M.leituraDeIA(parsed, itens);
              updPdf(id, function (x) {
                var leit = copia(x.leitura, lei.patch), forn = x.fornecedor, e0 = x.leitura.emitente || {};
                // PDF em que o leitor grátis não achou o emitente (ex.: escaneado): usa o que a IA leu e refaz a sugestão do fornecedor
                if (lei.emitente && (lei.emitente.cnpj || lei.emitente.razao) && !e0.cnpj && !e0.razao) {
                  leit.emitente = lei.emitente; if (lei.comprador && (lei.comprador.cnpj || lei.comprador.razao)) leit.comprador = lei.comprador;
                  if (!forn.nome && !forn.ignorado) {
                    var rec = M.reconhecerFornecedor(lei.emitente, cadRef.current, cnpjRef.current);
                    forn = copia(forn, { estado: rec.estado, sugestao: rec.sugestao, candidatos: rec.candidatos, motivo: rec.motivo, viaCnpj: rec.viaCnpj, nome: rec.estado === 'reconhecido' ? rec.sugestao : '', escolhido: rec.estado === 'reconhecido' });
                  }
                }
                return copia(x, { fornecedor: forn, leituraGratis: x.leituraGratis || x.leitura, leitura: leit, ia: { custo: custo, versao: lei.versao, volta: !!res.volta }, iaLendo: false, iaErro: '', ov: {}, aceitos: {}, confirmados: {}, contas: {}, detalhesUsr: {} });
              });
            });
          })
          .catch(function (e) { falha((e && e.name === 'AbortError') ? 'A IA demorou demais para responder (mais de ' + limite + 's). Tente novamente ou use o leitor grátis.' : 'Erro: ' + ((e && e.message) || 'verifique se a função de IA está ativa no Supabase.')); });
      };
      rd.readAsDataURL(pdf.arquivo);
    };
    var voltarGratis = function (id) { updPdf(id, function (x) { return x.leituraGratis ? copia(x, { leitura: x.leituraGratis, leituraGratis: null, ia: null, ov: {}, aceitos: {}, confirmados: {}, contas: {}, detalhesUsr: {} }) : x; }); };

    // ── ações sobre as células ──
    var setConta = function (pdfId, rowId, conta) { updPdf(pdfId, function (x) { var c = Object.assign({}, x.contas); c[rowId] = conta; return copia(x, { contas: c }); }); };
    // Detalhe do valor digitado por ele na janela da célula (null = voltar ao texto do fornecedor)
    var setDetalheUsr = function (pdfId, rowId, txt) { updPdf(pdfId, function (x) { var d = Object.assign({}, x.detalhesUsr); if (txt === null || txt === undefined) delete d[rowId]; else d[rowId] = String(txt); return copia(x, { detalhesUsr: d }); }); };
    var setFlag = function (campo, pdfId, rowId) { updPdf(pdfId, function (x) { var o = Object.assign({}, x[campo]); o[rowId] = true; var patch = {}; patch[campo] = o; return copia(x, patch); }); };
    var usarSugestao = function (pdfId, rowId, sug) { setConta(pdfId, rowId, { op: sug.op, n: String(sug.n), mem: false, certo: false, lembrar: true }); };
    var celulaVazia = function (pdfId, rowId) { updPdf(pdfId, function (x) { var ov = Object.assign({}, x.ov); ov[rowId] = { linhaIdx: null }; return copia(x, { ov: ov }); }); };
    var desfazerVazia = function (pdfId, rowId) { updPdf(pdfId, function (x) { var ov = Object.assign({}, x.ov); delete ov[rowId]; return copia(x, { ov: ov }); }); };
    var usarEscolha = function (pdfId, rowId, esc) {
      updPdf(pdfId, function (x) {
        var ov = Object.assign({}, x.ov), aceitos = Object.assign({}, x.aceitos), dest = esc.destinoId, detU = Object.assign({}, x.detalhesUsr);
        delete detU[rowId]; if (dest != null) delete detU[dest]; // trocou a linha do PDF: o texto digitado era da linha antiga
        if (esc.linhaIdx == null || dest == null) { ov[rowId] = { linhaIdx: null }; }
        else {
          Object.keys(ov).forEach(function (rid) { if (rid !== dest && ov[rid] && ov[rid].linhaIdx === esc.linhaIdx) delete ov[rid]; });
          ov[dest] = { linhaIdx: esc.linhaIdx }; delete aceitos[dest];
          if (dest !== rowId) ov[rowId] = { linhaIdx: null };
        }
        return copia(x, { ov: ov, aceitos: aceitos, detalhesUsr: detU });
      });
      setNaoEnsinar(function (prev) { var n = Object.assign({}, prev); if (esc.destinoId) { var k = pdfId + '|' + esc.destinoId; if (esc.lembrar) delete n[k]; else n[k] = true; } return n; });
      setModalEsc(null);
    };
    var acaoLinha = function (Lid, fn) { setLinhas(function (prev) { return prev.map(function (l) { return l.id === Lid ? fn(l) : l; }); }); };

    // ── navegação ──
    var continuarEntrada = function () {
      setErro('');
      var novas = linhas;
      if (aba === 'excel') {
        if (excel && excelLido.current !== excel) { novas = excel.linhas; excelLido.current = excel; textoLido.current = null; }
        else if (!excel) novas = [];
      } else if (texto.trim()) {
        if (textoLido.current !== texto) { var r = R.lerTexto(texto, ctx); novas = r.linhas || []; textoLido.current = texto; excelLido.current = null; }
      } else { novas = []; textoLido.current = null; }
      setLinhas(novas);
      if (!pdfs.length) { setErro('Adicione ao menos um PDF de fornecedor.'); return; }
      if (!rowsMapa.length && !novas.length) { setErro('Não há itens: o mapa está vazio e a lista não foi preenchida. Cole a lista ou use um mapa com itens.'); return; }
      setPasso(2);
    };
    var faltaFornecedor = pdfs.filter(function (x) { return !x.fornecedor.ignorado && !x.fornecedor.nome; }).length;
    var ativos = pdfs.filter(function (x) { return !x.fornecedor.ignorado; });
    var irParaConferencia = function () {
      if (!ativos.length) { setErro('Todos os PDFs estão ignorados. Use ao menos um.'); return; }
      if (faltaFornecedor) { setErro('Falta definir o fornecedor de ' + plural(faltaFornecedor, 'PDF', 'PDFs') + '.'); return; }
      setErro(''); setPasso(3);
    };
    var tentarFechar = function () { if (feito || (passo === 1 && !pdfs.length && !texto.trim())) { props.onClose(); return; } setConfSaida(true); };

    // ── fila "um por um" ──
    var filaDe = function () { var out = []; if (!G) return out; G.linhas.forEach(function (lin) { lin.celulas.forEach(function (c) { if (c.estado === 'a' || c.estado === 'r') out.push({ pdfId: c.pdfId, rowId: lin.row.id }); }); }); return out; };
    var iniciarUmPorUm = function () { var f = filaDe(); if (!f.length) return; setFilaCel(f); setModo('um'); setModalCel({ pdfId: f[0].pdfId, rowId: f[0].rowId, pos: 0 }); };
    var irPara = function (pos) { if (!filaCel || pos < 0 || pos >= filaCel.length) { setModalCel(null); setModo('geral'); return; } setModalCel({ pdfId: filaCel[pos].pdfId, rowId: filaCel[pos].rowId, pos: pos }); };
    var fecharCelula = function () { setModalCel(null); setModo('geral'); setFilaCel(null); };

    // ── aplicar ──
    var montarPlanoMapa = function () {
      var novosItens = rows.filter(function (r) { return !r.itemId && r.resolvida; }).map(function (r) { return { rowId: r.id, descricao: r.nome, qtd: r.qt, unid: r.unid, detalhe: r.detalhe }; });
      var vistos = {}, colisoes = [], valores = [];
      plano.valores.forEach(function (v) {
        var k = M.maiusc(v.fornNome) + '|' + v.rowId;
        var item = Object.assign({}, v, { itemId: rowPorId[v.rowId] ? rowPorId[v.rowId].itemId : null });
        if (vistos[k] !== undefined) { colisoes.push({ forn: v.fornNome, insumo: rowPorId[v.rowId] ? rowPorId[v.rowId].nome : '' }); valores[vistos[k]] = item; }
        else { vistos[k] = valores.length; valores.push(item); }
      });
      var fornecedores = [], vf = {}; plano.fornecedores.forEach(function (f) { var k = M.maiusc(f.nome); if (!vf[k]) { vf[k] = 1; fornecedores.push({ nome: f.nome }); } });
      return { novosItens: novosItens, valores: valores, fornecedores: fornecedores, colisoes: colisoes };
    };
    var aplicar = function () {
      if (aplicando || !plano) return;
      setAplicando(true);
      var pm = montarPlanoMapa();
      var lembrete = R.montarAplicacao(linhas, ctx);
      Promise.resolve(props.onBackupAntes ? props.onBackupAntes() : null).catch(function () {}).then(function () {
        var r = props.onAplicarNoMapa({ novosItens: pm.novosItens, valores: pm.valores, fornecedores: pm.fornecedores });
        var desfazerEnsino = { insumos: [], contas: [], cnpjs: [], unidades: [] };
        // aprendizado de insumo (só o que ele escolheu/confirmou e que não é medida diferente)
        var gravadoNaRodada = {}; // texto → insumo já gravado agora: a mesma resposta nunca entra duas vezes
        plano.aprenderInsumo.forEach(function (x) {
          var chave = String(x.texto || '').trim().toUpperCase();
          var antes = aprendLinhas.filter(function (a) { return a.texto === chave; });
          if (antes.length && antes.every(function (a) { return a.insumo === x.oficial; })) return; // já era assim
          gravadoNaRodada[chave] = x.oficial;
          if (antes.length) { props.onRegistrarAprendizadoUnico(x.texto, x.oficial); desfazerEnsino.insumos.push({ texto: x.texto, antes: antes[antes.length - 1].insumo, antesLista: antes.map(function (a) { return { insumo: a.insumo, data: a.data || null }; }), desfazivel: true }); }
          else { props.onRegistrarAprendizado(x.texto, x.oficial); desfazerEnsino.insumos.push({ texto: x.texto, antes: null, desfazivel: true }); }
        });
        // aprendizado da lista (mesmas regras do robô de insumos)
        lembrete.aprender.forEach(function (x) {
          var chave = String(x.texto || '').trim().toUpperCase();
          if (gravadoNaRodada[chave] === x.oficial) return; // o PDF já ensinou exatamente este texto → este insumo
          var ja = aprendLinhas.filter(function (a) { return a.texto === chave; });
          if (ja.length && ja.every(function (a) { return a.insumo === x.oficial; })) return;
          gravadoNaRodada[chave] = x.oficial;
          props.onRegistrarAprendizado(x.texto, x.oficial); desfazerEnsino.insumos.push({ texto: x.texto, antes: null, desfazivel: true });
        });
        lembrete.aprenderUnidade.forEach(function (x) { if (props.onRegistrarAprendizadoUnidade) { props.onRegistrarAprendizadoUnidade(x.texto, x.oficial); desfazerEnsino.unidades.push({ texto: x.texto }); } });
        // contas (mesma regra do "Ler com IA")
        var memC = props.aprendizadosConta || {};
        plano.aprenderConta.forEach(function (x) {
          var chave = CU.chaveMem(x.forn, x.texto), valor = CU.valMem(x.op, x.n, x.unidMapa, props.aprendizadosUnidade || {});
          if (memC[chave] === valor) return;
          props.onContaSalva(x.forn, x.texto, valor); desfazerEnsino.contas.push({ forn: x.forn, texto: x.texto, antes: memC[chave] === undefined ? null : memC[chave] });
        });
        G.linhas.forEach(function (lin) { lin.celulas.forEach(function (c) {
          var pdf = pdfPorId[c.pdfId], cta = c.conta; if (!c.linha || !pdf || !pdf.fornecedor.nome || !cta) return;
          var chave = CU.chaveMem(pdf.fornecedor.nome, c.linha.descricao);
          if (memC[chave] !== undefined && (cta.esq || (c.calc && c.calc.estado === 'ok' && cta.lembrar === false))) { props.onContaEsquecida(pdf.fornecedor.nome, c.linha.descricao); desfazerEnsino.contas.push({ forn: pdf.fornecedor.nome, texto: c.linha.descricao, antes: memC[chave], restaurar: true }); }
        }); });
        // CNPJ do fornecedor
        plano.aprenderCnpj.forEach(function (x) { if (props.onCnpjSalvo) { var ant = cnpjRef.current[M.chaveCnpj(x.cnpj)]; if (ant !== x.nome) { props.onCnpjSalvo(x.cnpj, x.nome); desfazerEnsino.cnpjs.push({ cnpj: x.cnpj, nome: x.nome, antes: ant || null }); } } });
        var nApr = desfazerEnsino.insumos.length + desfazerEnsino.contas.filter(function (c) { return !c.restaurar; }).length + desfazerEnsino.cnpjs.length + desfazerEnsino.unidades.length;
        var vazias = plano.vazias.medida + plano.vazias.naoCotou + plano.vazias.confirmar;
        setFeito({ valores: r.resumo.valores, vazias: vazias, itensNovos: r.resumo.itensNovos, aprendidos: nApr, desfazerMapa: r.desfazer, desfazerEnsino: desfazerEnsino, desfeito: false, ensinoDesfeito: false, semAlmox: false, msgDesfazer: '' });
        setPasso(5); setAplicando(false);
      });
    };
    var rodapeDisponivel = !!(props.cadastrosRodape && typeof props.onAplicarRodape === 'function' && typeof props.onDesfazerRodape === 'function' && typeof M.planoRodape === 'function' && typeof M.aplicarRodape === 'function' && typeof M.desfazerRodape === 'function');
    var planoRodape = rodapeDisponivel && passo === 5 ? M.planoRodape(props.mapa, props.cadastrosRodape) : null;
    var aplicarRodape = function (lista) {
      if (!lista || !lista.length) return;
      Promise.resolve(props.onBackupAntes ? props.onBackupAntes() : null).catch(function () {}).then(function () {
        var r = props.onAplicarRodape(lista), g = r.resumo.gravados, pu = r.resumo.pulados.length;
        setRodapeFeito({ desfazer: r.desfazer, desfeito: false, msg: plural(g, 'campo do rodapé preenchido', 'campos do rodapé preenchidos') + (pu ? '; ' + plural(pu, 'foi pulado porque já tinha texto', 'foram pulados porque já tinham texto') : '') + '. Você pode desfazer enquanto não editar.' });
        setModalRodape(false);
      });
    };
    var desfazerRodape = function () {
      if (!rodapeFeito || rodapeFeito.desfeito) return;
      var r = props.onDesfazerRodape(rodapeFeito.desfazer);
      setRodapeFeito({ desfazer: rodapeFeito.desfazer, desfeito: true, msg: plural(r.desfeitos, 'campo do rodapé voltou', 'campos do rodapé voltaram') + ' ao que eram' + (r.mantidos ? '; ' + plural(r.mantidos, 'você editou depois e foi mantido como está', 'você editou depois e foram mantidos como estão') : '') + '.' });
    };
    var desfazerAplicacao = function () {
      if (!feito || feito.desfeito) return;
      var r = props.onDesfazerNoMapa(feito.desfazerMapa);
      setFeito(function (f) { return copia(f, { desfeito: true, msgDesfazer: r.desfeitas + ' célula(s) voltaram ao que eram' + (r.mantidas ? '; ' + r.mantidas + ' você mexeu depois e foram mantidas como estão' : '') + (r.itensRemovidos ? '; ' + plural(r.itensRemovidos, 'item novo saiu', 'itens novos saíram') + ' do mapa' : '') + '.' }); });
    };
    var desfazerEnsino = function () {
      if (!feito || feito.ensinoDesfeito) return;
      var d = feito.desfazerEnsino, mantidos = 0;
      d.insumos.forEach(function (x) {
        if (!x.desfazivel) { mantidos++; return; }
        if (x.antesLista && x.antesLista.length && props.onRestaurarAprendizadoLista) props.onRestaurarAprendizadoLista(x.texto, x.antesLista);
        else if (x.antes) props.onRegistrarAprendizadoUnico(x.texto, x.antes); else props.onAprendizadoRemovido(x.texto);
      });
      d.unidades.forEach(function (x) { if (props.onAprendizadoUnidadeRemovido) props.onAprendizadoUnidadeRemovido(x.texto); });
      d.contas.forEach(function (x) { if (x.restaurar) props.onContaSalva(x.forn, x.texto, x.antes); else if (x.antes) props.onContaSalva(x.forn, x.texto, x.antes); else props.onContaEsquecida(x.forn, x.texto); });
      d.cnpjs.forEach(function (x) { if (x.antes) props.onCnpjSalvo(x.cnpj, x.antes); else if (props.onCnpjEsquecido) props.onCnpjEsquecido(x.cnpj); });
      setFeito(function (f) { return copia(f, { ensinoDesfeito: true, msgDesfazer: 'O que foi ensinado nesta rodada foi desfeito.' + (mantidos ? ' ' + plural(mantidos, 'resposta que já existia antes ficou', 'respostas que já existiam antes ficaram') + ' como estava.' : '') }); });
    };
    var desfazerAprendido = function (texto) {
      props.onAprendizadoRemovido(texto);
      setAprendLinhasBd(function (prev) { var k = String(texto).trim().toUpperCase(); return prev.filter(function (a) { return a.texto !== k; }); });
    };

    // ── montagem da tela ──
    var corpo = null, rodape = null, subtitulo = '';
    if (passo === 1) {
      subtitulo = 'Sua lista de materiais + os orçamentos dos fornecedores → mapa de cotação preenchido';
      corpo = h(Entrada, { aba: aba, setAba: setAba, texto: texto, setTexto: setTexto, excel: excel, onExcel: lerExcel, onLimparExcel: function () { setExcel(null); excelLido.current = null; }, pdfs: pdfs, lendo: lendo, falhas: falhas, onTirarFalha: function (i) { setFalhas(function (prev) { return prev.slice(0, i).concat(prev.slice(i + 1)); }); }, onAddPdfs: addPdfs, onRemoverPdf: function (id) { setPdfs(function (prev) { return prev.filter(function (x) { return x.id !== id; }); }); }, erro: erro, nItensMapa: rowsMapa.length, nTravados: nTravados });
      rodape = [h('span', { key: 'm', className: 'ma-ft-msg' }, 'Nada é gravado enquanto você não apertar APLICAR (passo 4).'), btn('CONTINUAR', continuarEntrada, { key: 'c', cls: 'p', disabled: !pdfs.length || lendo.length > 0, attrs: { 'data-ma': 'continuar' } })];
    } else if (passo === 2) {
      subtitulo = 'O sistema leu os PDFs e sugeriu o fornecedor de cada um. Você confirma ou troca, em qualquer cartão.';
      corpo = h(Leitura, { pdfs: pdfs, erro: erro, onFornecedor: function (id, nome) { definirFornecedor(id, nome); }, onTrocar: function (id) { setModalForn(id); }, onIgnorar: function (id, sim) { updPdf(id, function (x) { return copia(x, { fornecedor: copia(x.fornecedor, { ignorado: sim }) }); }); setModalForn(null); }, onLembrarCnpj: function (id, b) { updPdf(id, function (x) { return copia(x, { fornecedor: copia(x.fornecedor, { lembrarCnpj: b }) }); }); }, onLerIA: lerComIA, onVoltarGratis: voltarGratis });
      rodape = [h('span', { key: 'm', className: 'ma-ft-msg', 'data-ma': 'msg-leitura' }, faltaFornecedor ? 'Falta definir o fornecedor de ' + plural(faltaFornecedor, 'PDF', 'PDFs') + '.' : 'Tudo definido. Você ainda pode trocar qualquer fornecedor depois.'), btn('Voltar', function () { setErro(''); setPasso(1); }, { key: 'v', attrs: { 'data-ma': 'voltar' } }), btn('CONTINUAR PARA A CONFERÊNCIA', irParaConferencia, { key: 'c', cls: 'p', disabled: faltaFornecedor > 0 || !ativos.length, attrs: { 'data-ma': 'continuar' } })];
    } else if (passo === 3 && G) {
      subtitulo = 'Cada insumo da sua lista contra o que cada fornecedor cotou. Em qualquer célula você confere e corrige.';
      var aviso = [];
      if (pendentesLista.length) aviso.push(plural(pendentesLista.length, 'linha da sua lista precisa', 'linhas da sua lista precisam') + ' ser resolvida(s) (botão “Resolver esta linha”). Enquanto isso as células dela aguardam.');
      if (nIgnoradas) aviso.push(plural(nIgnoradas, 'linha da sua lista foi ignorada', 'linhas da sua lista foram ignoradas') + ' (cumprimento, riscada ou sem item).');
      corpo = h(Conferencia, { G: G, modo: modo, onModo: function (m) { if (m === 'um') iniciarUmPorUm(); else setModo('geral'); }, avisoLinhasPendentes: aviso.join(' '), onConferir: function (pdfId, rowId) { setFilaCel(null); setModalCel({ pdfId: pdfId, rowId: rowId }); }, onEscolher: function (pdfId, rowId) { setModalEsc({ pdfId: pdfId, rowId: rowId }); }, onAceitar: function (pdfId, rowId) { setFlag('aceitos', pdfId, rowId); }, onConfirmar: function (pdfId, rowId) { setFlag('confirmados', pdfId, rowId); }, onUsarSugestao: usarSugestao, onDesfazerVazia: desfazerVazia, onResolverLinha: function (rowId) { setModalLinha(rowId); } });
      var nPend = (G.resumo.a || 0) + (G.resumo.r || 0);
      rodape = [h('span', { key: 'm', className: 'ma-ft-msg', 'data-ma': 'msg-conferencia' }, nPend ? 'Faltam ' + plural(nPend, 'célula', 'células') + ' para você decidir. As que ficarem sem decisão não entram no mapa.' : 'Nada pendente.'), btn('Voltar', function () { setPasso(2); }, { key: 'v', attrs: { 'data-ma': 'voltar' } }), btn('IR PARA APLICAR', function () { setPasso(4); }, { key: 'c', cls: 'p', attrs: { 'data-ma': 'continuar' } })];
    } else if (passo === 4 && G && plano) {
      subtitulo = 'Última conferência antes de gravar no mapa de cotação';
      var pm = montarPlanoMapa();
      var dry = M.aplicarNoMapa(props.mapa, { novosItens: pm.novosItens, valores: pm.valores, fornecedores: pm.fornecedores }, {});
      var aprenderLista = R.montarAplicacao(linhas, ctx).aprender;
      var revisao = M.revisarAprendidos(rows.filter(function (r) { return r.resolvida !== false; }), aprendLinhas);
      var nVal = pm.valores.length + 0;
      corpo = h(Aplicar, { plano: plano, novosItens: pm.novosItens, substituidas: dry.resumo.substituidas, colisoes: pm.colisoes, pendentesLista: pendentesLista, aprenderLista: aprenderLista, revisao: revisao, onDesfazerAprendido: desfazerAprendido });
      rodape = [h('span', { key: 'm', className: 'ma-ft-msg' }, nVal || pm.novosItens.length ? 'Antes de gravar, o sistema guarda uma cópia do mapa.' : 'Não há nada para gravar: volte e confira as células.'), btn('Voltar', function () { setPasso(3); }, { key: 'v', attrs: { 'data-ma': 'voltar' } }), btn(aplicando ? 'GRAVANDO…' : 'APLICAR ' + nVal + (nVal === 1 ? ' VALOR' : ' VALORES') + ' NO MAPA', aplicar, { key: 'a', cls: 'ok', disabled: aplicando || (!nVal && !pm.novosItens.length), attrs: { 'data-ma': 'aplicar' } })];
    } else if (passo === 5 && feito) {
      subtitulo = 'Mapa preenchido. Os próximos passos são seus e cada um é opcional.';
      corpo = h(Pronto, { feito: feito, rodape: planoRodape ? { plano: planoRodape, feito: rodapeFeito, onAbrir: function () { setModalRodape(true); }, onDesfazer: desfazerRodape } : null, onDesfazerAplicacao: desfazerAplicacao, onDesfazerEnsino: desfazerEnsino, onFechar: props.onClose, onAlmox: props.onAbrirAlmox, onSemAlmox: function () { setFeito(function (f) { return copia(f, { semAlmox: true }); }); }, onPedido: function () { props.onClose(); props.onCriarPedido(); } });
      rodape = [btn('CONCLUIR E ABRIR O MAPA', props.onClose, { key: 'c', cls: 'p', attrs: { 'data-ma': 'concluir' } })];
    }

    // janelas por cima
    var sobre = [];
    if (modalRodape && planoRodape) sobre.push(h(ModalRodape, { key: 'rod', plano: planoRodape, onFechar: function () { setModalRodape(false); }, onAplicar: aplicarRodape }));
    if (modalForn && pdfPorId[modalForn]) {
      var pf = pdfPorId[modalForn];
      sobre.push(h(ModalFornecedor, { key: 'mf', pdf: pf, cadNomes: cadNomes, onFechar: function () { setModalForn(null); }, onUsar: function (nome, lembrar) { definirFornecedor(pf.id, nome, lembrar); setModalForn(null); }, onIgnorar: function () { updPdf(pf.id, function (x) { return copia(x, { fornecedor: copia(x.fornecedor, { ignorado: true }) }); }); setModalForn(null); }, onCadastrar: function () { if (props.onAbrirCadastros) props.onAbrirCadastros(); } }));
    }
    if (modalCel && pdfPorId[modalCel.pdfId] && rowPorId[modalCel.rowId] && passo === 3) {
      var pc = pdfPorId[modalCel.pdfId], rc = rowPorId[modalCel.rowId], cc = cel(modalCel.pdfId, modalCel.rowId);
      var filaInfo = filaCel && modalCel.pos != null ? { pos: modalCel.pos, total: filaCel.length, itens: filaCel.map(function (it) { var x = cel(it.pdfId, it.rowId); return { estado: x ? x.estado : 's' }; }) } : null;
      if (cc && cc.linha) sobre.push(h(ModalCelula, { key: 'mc', c: cc, row: rc, pdf: pc, fila: filaInfo, aprendUnidade: props.aprendizadosUnidade, onConta: setConta, onDetalhe: setDetalheUsr, onConfirmar: function (pdfId, rowId) { setFlag('confirmados', pdfId, rowId); }, onEscolher: function (pdfId, rowId) { setModalEsc({ pdfId: pdfId, rowId: rowId }); }, onVazia: function (pdfId, rowId) { celulaVazia(pdfId, rowId); if (filaInfo) irPara(modalCel.pos + 1); else fecharCelula(); }, onFechar: fecharCelula, onSalvar: function () { if (filaInfo) irPara(modalCel.pos + 1); else fecharCelula(); }, onAnterior: function () { irPara(modalCel.pos - 1); }, onIrPara: irPara }));
      else sobre.push(h(ModalCelulaSemLinha, { key: 'mcv', row: rc, pdfId: pc.id, fornNome: pc.fornecedor.nome, fila: filaInfo, onFechar: fecharCelula, onSalvar: function () { if (filaInfo) irPara(modalCel.pos + 1); else fecharCelula(); }, onEscolher: function (pdfId, rowId) { setModalEsc({ pdfId: pdfId, rowId: rowId }); } }));
    }
    if (modalEsc && pdfPorId[modalEsc.pdfId] && rowPorId[modalEsc.rowId] && passo === 3) {
      var pe = pdfPorId[modalEsc.pdfId], re = rowPorId[modalEsc.rowId];
      sobre.push(h(ModalEscolher, { key: 'me-' + pe.id + re.id, pdf: pe, row: re, c: cel(pe.id, re.id), rows: rows, onFechar: function () { setModalEsc(null); }, onUsar: function (esc) { usarEscolha(pe.id, re.id, esc); } }));
    }
    if (modalLinha && rowPorId[modalLinha] && rowPorId[modalLinha].L) {
      var rl = rowPorId[modalLinha];
      sobre.push(h(ModalLinhaLista, { key: 'ml-' + rl.id, row: rl, ctx: ctx, unidades: unidadesCad, onAcao: acaoLinha, onFechar: function () { setModalLinha(null); }, onCadastrar: function () { if (props.onAbrirCadastros) props.onAbrirCadastros(); } }));
    }
    if (confSaida) {
      sobre.push(h(Janela, { key: 'sair', sub: true, dataMa: 'confirmar-saida', titulo: 'SAIR DO MAPA AUTOMÁTICO?', onFechar: function () { setConfSaida(false); },
        rodape: [btn('Continuar aqui', function () { setConfSaida(false); }, { key: 'n', cls: 'p', attrs: { 'data-ma': 'continuar-aqui' } }), btn('Sair sem aplicar', props.onClose, { key: 's', attrs: { 'data-ma': 'sair-sem-aplicar' } })] },
        h('div', { className: 'ma-info' }, 'Nada foi gravado no mapa nem no aprendizado. Se sair agora, a leitura dos PDFs e as suas escolhas desta tela se perdem.')));
    }
    return h(React.Fragment, null,
      h(Janela, { titulo: 'MAPA AUTOMÁTICO', subtitulo: subtitulo, passo: passo === 5 ? 5 : passo, onFechar: tentarFechar, rodape: rodape }, corpo),
      sobre);
  }

  window.ModalMapaAuto = ModalMapaAuto;
})();
