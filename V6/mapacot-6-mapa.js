// FIX (pedido do Claudio — Vendedor agora é uma LISTA, escolhida no mapa como as formas de
// pagamento): dados salvos ANTES desta mudança guardam um texto único (ex: "FRANCISCO"), não uma
// lista. Esta função lê os dois formatos sem diferença — nada do que já foi cadastrado se perde.
// Mesma função duplicada em mapacot-3-cadastros.js (sem sistema de módulos entre os arquivos).
function normalizeVendedorLista(valor) {
  if (Array.isArray(valor)) return valor;
  if (valor) return [valor];
  return [];
}
// NOVO (pedido do Claudio — anexar PDF/Excel, 30/09/2026): formata tamanho (bytes -> "842 KB" /
// "1,2 MB") e data (ISO -> "30/09/2026") de cada anexo, só para exibição na listinha do painel.
// v=14: quando o Banco de Cadastros é aberto de DENTRO do robô de preenchimento, ele precisa ficar numa camada ACIMA do robô
// (as duas janelas usam a mesma altura de camada e o robô, mais abaixo no código, ficaria por cima). Fora disso (robô fechado)
// devolve os filhos exatamente como antes: nada muda no jeito como o Banco abre pelo menu Cadastros.
function BancoSobreRobo(props) {
  if (!props.sobre) return props.children;
  return React.createElement("div", { "data-banco-sobre-robo": "1", style: { position: "fixed", left: 0, top: 0, width: 0, height: 0, zIndex: 9000 } }, props.children);
}

// NOVO (pedido do Claudio — o % do fornecedor também precisa DESCONTAR): janela do botão "%" do cabeçalho
// do fornecedor. Substitui o prompt nativo (que só pedia o número). O dado gravado continua sendo o mesmo
// texto em mapa.percentuais — desconto = número com "-" na frente — então PDF, pedidos, ranking e
// relatórios (que leem só mapa.precos) não mudam. O desconto do RODAPÉ (R$) não é tocado.
function ModalPctMassa(_refPm) {
  var nome = _refPm.nome || "ESTE FORNECEDOR", comPreco = _refPm.comPreco || 0, total = _refPm.total || 0;
  var onAplicar = _refPm.onAplicar, onClose = _refPm.onClose;
  var _pm1 = React.useState("soma"), modo = _pm1[0], setModo = _pm1[1];
  var _pm2 = React.useState(""), txt = _pm2[0], setTxt = _pm2[1];
  var n = parseNumBR(txt);
  var temNum = txt !== "" && !isNaN(n);
  var descInvalido = temNum && modo === "desc" && n >= 100;
  var ok = temNum && !descInvalido;
  var ex = ok ? (modo === "desc" ? 10 * (1 - n / 100) : 10 * (1 + n / 100)) : null;
  function aplicar() { if (!ok) return; onAplicar((modo === "desc" && n !== 0 ? "-" : "") + txt); }
  var segBtn = function (k, rotulo, corOn, bgOn) {
    var on = modo === k;
    return React.createElement("button", { "data-pct-modo": k, onClick: function () { setModo(k); },
      style: { flex: 1, padding: "9px 6px", fontSize: 12, fontWeight: 800, cursor: "pointer", fontFamily: "inherit", borderRadius: 6,
        border: "2px solid " + (on ? corOn : "#d5d9e3"), background: on ? bgOn : "#fff", color: on ? corOn : "#777" } }, rotulo);
  };
  return React.createElement("div", { "data-modal-pct": "1", onClick: function (e) { if (e.target === e.currentTarget) onClose(); },
    onKeyDown: function (e) { if (e.key === "Escape") onClose(); },
    style: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 9500, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 12, overscrollBehavior: "none" } },
    React.createElement("div", { style: { background: "#fff", borderRadius: 8, overflow: "hidden", width: "100%", maxWidth: 400, maxHeight: "92vh", display: "flex", flexDirection: "column", boxShadow: "0 8px 32px rgba(0,0,0,0.3)" } },
      React.createElement("div", { style: { background: "#2a5298", color: "#fff", padding: "11px 14px", fontWeight: 700, fontSize: 12, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 } },
        React.createElement("span", null, "% EM TODOS OS ITENS — " + nome),
        React.createElement("span", { "data-fechar-pct": "1", onClick: onClose, style: { cursor: "pointer", fontSize: 16 } }, "✕")),
      React.createElement("div", { style: { padding: 14, overflowY: "auto" } },
        React.createElement("div", { style: { display: "flex", gap: 8 } },
          segBtn("soma", "+ SOMAR", "#b06000", "#fff8ec"), segBtn("desc", "− DESCONTAR", "#136c3a", "#e6f6ec")),
        React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 6, marginTop: 12 } },
          React.createElement("input", { "data-campo": "pct-massa", autoFocus: true, value: txt, inputMode: "decimal", placeholder: "Percentual",
            onChange: function (e) { var v = e.target.value.replace(/[^0-9,]/g, ""); if (v.split(",").length > 2) return; setTxt(v); }, maxLength: 9,
            onKeyDown: function (e) { if (e.key === "Enter") { e.preventDefault(); aplicar(); } },
            style: { flex: 1, boxSizing: "border-box", border: "2px solid " + (descInvalido ? "#c0392b" : modo === "desc" ? "#2e9e5b" : "#ffb03a"), borderRadius: 6, padding: "9px 10px", fontSize: 16, textAlign: "right", fontFamily: "inherit" } }),
          React.createElement("span", { style: { fontSize: 16, fontWeight: 700, color: "#555" } }, "%")),
        React.createElement("div", { "data-pct-exemplo": "1", style: { marginTop: 8, minHeight: 18, fontSize: 12, color: descInvalido ? "#c0392b" : "#136c3a", fontWeight: 700 } },
          descInvalido ? "O desconto precisa ser menor que 100%." : (ex !== null ? "Exemplo: R$ 10,00 passa a R$ " + fmtBRL(ex) : "")),
        React.createElement("div", { style: { marginTop: 8, fontSize: 11, color: "#666", lineHeight: 1.45 } },
          "Vale para " + comPreco + " de " + total + " itens (os que já têm preço digitado). Substitui o % que cada item já tinha — não acumula. Digite 0 para tirar o %. O desconto do rodapé não é alterado.")),
      React.createElement("div", { style: { display: "flex", gap: 8, justifyContent: "flex-end", padding: "10px 14px", borderTop: "1px solid #eee", background: "#fafbfd" } },
        React.createElement("button", { "data-pct-cancelar": "1", onClick: onClose, style: { background: "#f0f0f0", border: "none", borderRadius: 4, padding: "9px 16px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" } }, "CANCELAR"),
        React.createElement("button", { "data-pct-aplicar": "1", disabled: !ok, onClick: aplicar, style: { background: ok ? "#1a4aa0" : "#9aa7c4", color: "#fff", border: "none", borderRadius: 4, padding: "9px 18px", fontSize: 12, fontWeight: 700, cursor: ok ? "pointer" : "not-allowed", fontFamily: "inherit" } }, "APLICAR")))
  );
}
// NOVO: rede de segurança da janela do "%". Se ela falhar ao desenhar, ela some e o MAPA continua como estava (nenhum preço é alterado).
class PctMassaSegura extends React.Component {
  constructor(props) { super(props); this.state = { erro: false }; }
  static getDerivedStateFromError() { return { erro: true }; }
  componentDidCatch(e) {
    try { logEventoDiag("✖ Janela do % fechada por erro: " + (e && e.message)); } catch (x) {}
    try { if (this.props.onErro) this.props.onErro(); } catch (x) {}
    try { alert("NÃO FOI POSSÍVEL ABRIR A JANELA DO %. NENHUM PREÇO FOI ALTERADO."); } catch (x) {}
  }
  render() { return this.state.erro ? null : this.props.children; }
}
// NOVO (atalho "Auditoria deste mapa"): rede de segurança. Se a janela da auditoria falhar ao desenhar, ela some e o MAPA continua como estava.
class AuditoriaMapaSegura extends React.Component {
  constructor(props) { super(props); this.state = { erro: false }; }
  static getDerivedStateFromError() { return { erro: true }; }
  componentDidCatch(e) {
    try { logEventoDiag("\u2716 Auditoria do mapa fechada por erro: " + (e && e.message)); } catch (x) {}
    try { if (this.props.onErro) this.props.onErro(); } catch (x) {}
    try { alert("N\u00c3O FOI POSS\u00cdVEL ABRIR A AUDITORIA DESTE MAPA. O MAPA N\u00c3O FOI ALTERADO."); } catch (x) {}
  }
  render() { return this.state.erro ? null : this.props.children; }
}

function fmtBytes(bytes) {
  var n = Number(bytes) || 0;
  if (n < 1024 * 1024) return Math.round(n / 1024) + " KB";
  return (n / 1024 / 1024).toFixed(1).replace(".", ",") + " MB";
}
function fmtDataAnexo(iso) {
  try { return new Date(iso).toLocaleDateString("pt-BR"); } catch (e) { return ""; }
}
// NOVO (pedido do Claudio — anexar PDF/Excel, 30/09/2026): botão pequeno (clipe + bolinha com a
// contagem) usado nas 2 posições — dentro da célula "OBSERVAÇÕES" de cada fornecedor (via prop
// "extra" do EC) e ao lado do cabeçalho "OBSERVAÇÃO GERAL DO MAPA". Só abre/fecha o painel de
// anexos — não sobe nem apaga arquivo nenhum sozinho.
// NOVO (pedido do Claudio, 06/10/2026 — saldo parcial de pedidos): selo pequeno exibido logo abaixo
// da quantidade (coluna QT.) de um item que JÁ TEM pedido mas ainda NÃO está 100% atendido,
// ex.: "PEDIDO 15 / FALTA 15" para um item de 30. É só EXIBIÇÃO: lê os números que o mapa já
// calcula em itensAtendidosMap (qtTotal / qtPedida / pedidos) e não cria, altera nem apaga
// nenhum pedido. Item sem pedido ou 100% atendido não recebe o selo (ver condição no ponto de uso).
function fmtQtdSaldo(n) {
  var v = Math.round((Number(n) || 0) * 1000) / 1000;
  return v.toLocaleString("pt-BR", { maximumFractionDigits: 3 });
}
// NOVO (pedido do Claudio, 06/10/2026 — atendimento pelo almoxarifado): parte do saldo de um item
// pode ser atendida com material do almoxarifado (sem pedido de compra). Cada retirada fica em
// mapa.almox[item.id] = [{ id, qt, data, por, obs, estornado, estornadoEm }]. Estornar NÃO apaga:
// só marca "estornado" (some do saldo, mas continua no relatório para conferência). Isto não é
// controle de estoque — só rastreia quanto de cada item foi atendido e por quem.
function fmtDataAlmox(iso) {
  var d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "/" + d.getFullYear();
}
function almoxSomaAtivas(lista) {
  var t = 0;
  (lista || []).forEach(function (r) { if (r && !r.estornado) t += Number(r.qt) || 0; });
  return Math.round(t * 1000) / 1000;
}
function SaldoParcialSelo(_refSp) {
  var qtTotal = _refSp.qtTotal,
    qtPedida = _refSp.qtPedida || 0,
    qtAlmox = _refSp.qtAlmox || 0,
    almox = _refSp.almox || [],
    unid = _refSp.unid,
    pedidos = _refSp.pedidos || [],
    onLongPress = _refSp.onLongPress;
  var falta = Math.max(0, Math.round((qtTotal - qtPedida - qtAlmox) * 1000) / 1000);
  var pctPed = Math.max(0, Math.min(100, (qtPedida / qtTotal) * 100));
  var pctAlm = Math.max(0, Math.min(100 - pctPed, (qtAlmox / qtTotal) * 100));
  var titulo = (qtAlmox > 0 ? "ATENDIMENTO PARCIAL" : "PEDIDO PARCIAL") + " — " + fmtQtdSaldo(qtPedida + qtAlmox) + " de " + fmtQtdSaldo(qtTotal) + (unid ? " " + unid : "") + " (falta " + fmtQtdSaldo(falta) + ")" +
    pedidos.map(function (p) { return "\n" + p.num + " · " + p.forn + " · " + fmtQtdSaldo(p.qt) + " un (" + p.status + ")"; }).join("") +
    almox.map(function (r) { return "\nALMOXARIFADO · " + fmtQtdSaldo(r.qt) + " un · " + fmtDataAlmox(r.data) + (r.por ? " · " + r.por : "") + (r.obs ? " · " + r.obs : ""); }).join("");
  // texto sempre em 1 linha por rótulo; a fonte encolhe um pouco se o número for grande (coluna QT. é estreita)
  var txtPed = "PEDIDO " + fmtQtdSaldo(qtPedida), txtAlm = "ALMOX " + fmtQtdSaldo(qtAlmox), txtFalta = "FALTA " + fmtQtdSaldo(falta);
  var _lenSaldo = Math.max(qtPedida > 0 ? txtPed.length : 0, qtAlmox > 0 ? txtAlm.length : 0, txtFalta.length);
  var fsSaldo = _lenSaldo <= 10 ? 8.5 : (_lenSaldo <= 12 ? 7.5 : 6.5);
  return /*#__PURE__*/React.createElement("span", {
    "data-saldo-parcial": "1",
    title: titulo,
    // toque longo no tablet (mesmo gesto já usado no item totalmente atendido)
    onTouchStart: function (e) {
      clearTimeout(window._poLockTimer);
      window._poLockStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      window._poLockTimer = setTimeout(function () { if (onLongPress) onLongPress(); }, 800);
    },
    onTouchEnd: function () { clearTimeout(window._poLockTimer); },
    onTouchMove: function (e) {
      if (!window._poLockStart) return;
      var dx = e.touches[0].clientX - window._poLockStart.x;
      var dy = e.touches[0].clientY - window._poLockStart.y;
      if (Math.sqrt(dx * dx + dy * dy) > 10) clearTimeout(window._poLockTimer);
    },
    style: {
      display: "block", margin: "4px -6px 0", borderRadius: 5, border: "1px solid #f0c060",
      background: "#fff7e0", padding: "2px 1px 3px", cursor: "help", textAlign: "center", lineHeight: 1.15,
      userSelect: "none", textDecoration: "none", whiteSpace: "nowrap", overflow: "hidden"
    }
  }, qtPedida > 0 && /*#__PURE__*/React.createElement("span", { "data-selo-linha": "pedido", style: { display: "block", fontSize: fsSaldo, color: "#186818", fontWeight: 700 } }, txtPed),
  qtAlmox > 0 && /*#__PURE__*/React.createElement("span", { "data-selo-linha": "almox", style: { display: "block", fontSize: fsSaldo, color: "#1a4aa0", fontWeight: 700 } }, txtAlm),
  /*#__PURE__*/React.createElement("span", { "data-selo-linha": "falta", style: { display: "block", fontSize: fsSaldo, color: "#b34700", fontWeight: 800 } }, txtFalta),
  /*#__PURE__*/React.createElement("span", { style: { display: "flex", height: 4, borderRadius: 3, background: "#f3dca8", marginTop: 3, overflow: "hidden" } },
    /*#__PURE__*/React.createElement("span", { "data-barra": "pedido", style: { display: "block", height: "100%", width: pctPed + "%", background: "#2f9e44" } }),
    /*#__PURE__*/React.createElement("span", { "data-barra": "almox", style: { display: "block", height: "100%", width: pctAlm + "%", background: "#2f6fe0" } })));
}
// Janela do ícone 📦: mostra solicitado / pedido / almoxarifado / falta e permite registrar ou
// estornar retiradas do almoxarifado do item. Não mexe em pedidos.
function ModalAlmox(_refAm) {
  var item = _refAm.item, dados = _refAm.dados || {}, lista = _refAm.lista || [];
  var onRegistrar = _refAm.onRegistrar, onEstornar = _refAm.onEstornar, onClose = _refAm.onClose;
  var _aq = React.useState(""), qt = _aq[0], setQt = _aq[1];
  var _ap = React.useState(""), por = _ap[0], setPor = _ap[1];
  var _ao = React.useState(""), obs = _ao[0], setObs = _ao[1];
  var qtTotal = dados.qtTotal || 0, qtPedida = dados.qtPedida || 0, qtAlmox = dados.qtAlmox || 0;
  var falta = Math.max(0, Math.round((qtTotal - qtPedida - qtAlmox) * 1000) / 1000);
  var excedente = Math.max(0, Math.round((qtPedida + qtAlmox - qtTotal) * 1000) / 1000);
  function registrar() {
    var n = parseNumBR(qt);
    if (!n || n <= 0) { alert("INFORME UMA QUANTIDADE MAIOR QUE ZERO."); return; }
    if (falta <= 0) { alert("ESTE ITEM JÁ ESTÁ 100% ATENDIDO. NÃO HÁ SALDO PARA REGISTRAR."); return; }
    if (n > falta + 0.0000001) { alert("QUANTIDADE (" + fmtQtdSaldo(n) + ") MAIOR QUE O SALDO DO ITEM (" + fmtQtdSaldo(falta) + ")."); return; }
    onRegistrar({ id: uid(), qt: n, data: new Date().toISOString(), por: por.trim().toUpperCase(), obs: obs.trim().toUpperCase(), estornado: false });
    setQt(""); setObs("");
  }
  var kpi = function (rot, val, cor) {
    return React.createElement("div", { style: { background: "#f6f8fc", border: "1px solid #e0e5f0", borderRadius: 6, padding: 6, textAlign: "center" } },
      React.createElement("div", { style: { fontSize: 9, color: "#777", textTransform: "uppercase" } }, rot),
      React.createElement("div", { "data-kpi": rot, style: { fontSize: 16, fontWeight: 700, color: cor } }, fmtQtdSaldo(val)));
  };
  var sec = function (t) { return React.createElement("div", { style: { fontSize: 10, fontWeight: 700, color: "#555", textTransform: "uppercase", margin: "12px 0 5px" } }, t); };
  var lin = { display: "flex", gap: 8, alignItems: "center", fontSize: 12, padding: "5px 0", borderBottom: "1px solid #eee" };
  var inpSt = { border: "1px solid #bbb", borderRadius: 4, padding: "6px 8px", fontSize: 12, width: "100%", boxSizing: "border-box" };
  return React.createElement("div", {
    "data-modal-almox": "1",
    onClick: function (e) { if (e.target === e.currentTarget) onClose(); },
    style: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 9500, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 12, overscrollBehavior: "none" }
  },
    React.createElement("div", { style: { background: "#fff", borderRadius: 8, overflow: "hidden", width: "100%", maxWidth: 540, maxHeight: "92vh", display: "flex", flexDirection: "column", boxShadow: "0 8px 32px rgba(0,0,0,0.3)" } },
      React.createElement("div", { style: { background: "#2a5298", color: "#fff", padding: "11px 14px", fontWeight: 700, fontSize: 12, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 } },
        React.createElement("span", null, "📦 ATENDIMENTO — ITEM " + item.num + " · " + (item.descricao || "") + (item.detalhe ? " — " + item.detalhe : "")),
        React.createElement("span", { "data-fechar-almox": "1", onClick: onClose, style: { cursor: "pointer", fontSize: 16 } }, "✕")),
      React.createElement("div", { style: { padding: 14, overflowY: "auto", flex: 1 } },
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6 } },
          kpi("Solicitado", qtTotal, "#2a5298"), kpi("Pedido", qtPedida, "#186818"), kpi("Almox.", qtAlmox, "#1a4aa0"), kpi("Falta", falta, "#b34700")),
        excedente > 0 && React.createElement("div", { style: { marginTop: 8, fontSize: 11, color: "#c0392b", background: "#FCEBEB", padding: "4px 8px", borderRadius: 4 } }, "⚠ Pedido + almoxarifado passam a quantidade solicitada em " + fmtQtdSaldo(excedente) + "."),
        sec("Pedidos (só leitura — vêm da tela Pedidos)"),
        (dados.pedidos || []).length === 0
          ? React.createElement("div", { style: { fontSize: 11, color: "#999" } }, "Nenhum pedido para este item.")
          : (dados.pedidos || []).map(function (p, i) {
              return React.createElement("div", { key: i, style: lin },
                React.createElement("span", { style: { flex: 1 } }, React.createElement("b", { style: { color: "#7c3aed" } }, p.num), " · " + p.forn + " · " + fmtQtdSaldo(p.qt) + " un"),
                React.createElement("span", { style: { background: "#EAF3DE", color: "#3B6D11", padding: "1px 7px", borderRadius: 99, fontSize: 9 } }, p.status));
            }),
        sec("Atendido pelo almoxarifado"),
        lista.length === 0
          ? React.createElement("div", { "data-almox-vazio": "1", style: { fontSize: 11, color: "#999" } }, "Nenhuma retirada registrada.")
          : lista.map(function (r) {
              var est = !!r.estornado;
              return React.createElement("div", { key: r.id, "data-almox-reg": est ? "estornada" : "ativa", style: Object.assign({}, lin, est ? { color: "#999", background: "#fafafa" } : {}) },
                React.createElement("span", { style: { flex: 1, textDecoration: est ? "line-through" : "none" } },
                  fmtDataAlmox(r.data) + " · ", React.createElement("b", null, fmtQtdSaldo(r.qt) + " un"),
                  (r.por ? " · " + r.por : "") + (r.obs ? " · “" + r.obs + "”" : "")),
                est
                  ? React.createElement("span", { style: { background: "#fdecea", color: "#a32d2d", borderRadius: 8, padding: "0 6px", fontSize: 9 } }, "ESTORNADA")
                  : React.createElement("span", {
                      "data-estornar": "1",
                      onClick: function () {
                        if (!confirm("Estornar a retirada de " + fmtQtdSaldo(r.qt) + " un (" + fmtDataAlmox(r.data) + ")?\n\nEla continua registrada como ESTORNADA, mas deixa de contar no saldo.")) return;
                        onEstornar(r.id);
                      },
                      style: { color: "#c0392b", fontSize: 12, cursor: "pointer" }
                    }, "🗑 estornar"));
            }),
        sec("Registrar nova retirada"),
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "100px 1fr 1fr", gap: 8 } },
          React.createElement("input", { "data-campo": "qt", value: qt, inputMode: "decimal", placeholder: "Qtd. (máx " + fmtQtdSaldo(falta) + ")", onChange: function (e) { setQt(e.target.value.replace(/[^0-9.,]/g, "")); }, style: inpSt }),
          React.createElement("input", { "data-campo": "por", value: por, placeholder: "Retirado por", maxLength: 40, onChange: function (e) { setPor(e.target.value.toUpperCase()); }, style: Object.assign({}, inpSt, { textTransform: "uppercase" }) }),
          React.createElement("input", { "data-campo": "obs", value: obs, placeholder: "Observação (OS...)", maxLength: 80, onChange: function (e) { setObs(e.target.value.toUpperCase()); }, style: Object.assign({}, inpSt, { textTransform: "uppercase" }) })),
        React.createElement("div", { style: { display: "flex", gap: 8, marginTop: 8, alignItems: "center" } },
          React.createElement("button", { "data-saldo-todo": "1", onClick: function () { if (falta > 0) setQt(String(falta).replace(".", ",")); }, disabled: falta <= 0, style: { background: "#f0f0f0", border: "none", borderRadius: 4, padding: "7px 10px", fontSize: 11, cursor: falta > 0 ? "pointer" : "not-allowed", opacity: falta > 0 ? 1 : 0.5 } }, "Atender todo o saldo (" + fmtQtdSaldo(falta) + ")"),
          React.createElement("span", { style: { flex: 1 } }),
          React.createElement("button", { "data-registrar": "1", onClick: registrar, style: { background: "#1a4aa0", color: "#fff", border: "none", borderRadius: 4, padding: "8px 16px", fontSize: 12, fontWeight: 700, cursor: "pointer" } }, "Registrar")))));
}
// NOVO (pedido do Claudio, 08/10/2026 — transferência do almoxarifado em LOTE): o ícone 📦 abre
// uma janela com TODOS os itens do mapa; marcam-se os que saem do almoxarifado, ajusta-se a
// quantidade de cada um e "Transferir" grava tudo de uma vez (uma retirada por item, no MESMO
// formato de mapa.almox já existente, mais o campo "lote"). A janela de um item (ModalAlmox, logo
// acima) continua intacta e abre pelo link "histórico" de cada linha (estorno / pedidos do item).
// Regra de saldo idêntica à da janela de um item: quantidade nunca passa de
// solicitado − pedido − almoxarifado ativo.
function almoxFaltaItem(dados) {
  var d = dados || {};
  return Math.max(0, Math.round(((d.qtTotal || 0) - (d.qtPedida || 0) - (d.qtAlmox || 0)) * 1000) / 1000);
}
function ModalAlmoxLote(_refLt) {
  var h = React.createElement;
  var todosItens = _refLt.itens || [], dadosMap = _refLt.dadosMap || {}, almox = _refLt.almox || {};
  var titulo = _refLt.titulo || "", itemFoco = _refLt.itemFoco || null;
  var onTransferir = _refLt.onTransferir, onHistorico = _refLt.onHistorico, onClose = _refLt.onClose;
  // Itens excluídos (✂) não entram na lista; os "ocultos" (👁) só estão escondidos na tela, entram.
  var itens = todosItens.filter(function (i) { return i && !i.excluido; });
  var _e = React.useState(function () {
    var s = {}, q = {};
    if (itemFoco) {
      var fl = almoxFaltaItem(dadosMap[itemFoco]);
      var existe = itens.some(function (i) { return i.id === itemFoco; });
      if (existe && fl > 0) { s[itemFoco] = true; q[itemFoco] = String(fl).replace(".", ","); }
    }
    return { sel: s, qtd: q };
  });
  var est = _e[0], setEst = _e[1];
  var _b = React.useState(""), busca = _b[0], setBusca = _b[1];
  var _so = React.useState(false), soSaldo = _so[0], setSoSaldo = _so[1];
  var _p = React.useState(""), por = _p[0], setPor = _p[1];
  var _o = React.useState(""), obs = _o[0], setObs = _o[1];
  var _w = React.useState(typeof window !== "undefined" ? window.innerWidth : 1200), larg = _w[0], setLarg = _w[1];
  var enviandoRef = React.useRef(false);
  // Depois de transferir, a janela fica ~0,35 s com o botão travado ("Gravando…") antes de fechar:
  // um duplo clique cai no botão travado em vez de "atravessar" para o mapa que está por trás.
  var _en = React.useState(false), enviando = _en[0], setEnviando = _en[1];
  var listaRef = React.useRef(null);
  React.useEffect(function () {
    var f = function () { setLarg(window.innerWidth); };
    window.addEventListener("resize", f);
    return function () { window.removeEventListener("resize", f); };
  }, []);
  React.useEffect(function () {
    try {
      var el = listaRef.current && listaRef.current.querySelector('[data-lote-foco="1"]');
      if (el && el.scrollIntoView) el.scrollIntoView({ block: "center" });
    } catch (e) {}
  }, []);
  var compacto = larg < 640;

  var linhas = itens.map(function (it) {
    var d = dadosMap[it.id] || {};
    var falta = almoxFaltaItem(d);
    var semQt = !(d.qtTotal > 0);
    var off = semQt || falta <= 0;
    var on = !!est.sel[it.id] && !off;
    var v = on ? parseNumBR(est.qtd[it.id]) : null;
    var erro = "";
    if (on) {
      if (isNaN(v) || !(v > 0)) erro = "Informe a quantidade";
      else if (v > falta + 0.0000001) erro = "Máx. " + fmtQtdSaldo(falta);
    }
    return { it: it, d: d, falta: falta, semQt: semQt, off: off, on: on, v: v, erro: erro, nHist: ((almox[it.id]) || []).length };
  });
  var termo = busca.trim().toUpperCase();
  var visiveis = linhas.filter(function (l) {
    if (soSaldo && l.off) return false;
    if (!termo) return true;
    return ((l.it.descricao || "") + " " + (l.it.detalhe || "") + " " + (l.it.num != null ? l.it.num : "")).toUpperCase().indexOf(termo) >= 0;
  });
  var nComSaldo = linhas.filter(function (l) { return !l.off; }).length;
  var marcados = linhas.filter(function (l) { return l.on; });
  var temErro = marcados.some(function (l) { return !!l.erro; });
  var porUnid = {}, ordemUnid = [];
  marcados.forEach(function (l) {
    if (l.erro) return;
    var u = (l.it.unid || "").trim().toUpperCase() || "(SEM UN.)";
    if (!(u in porUnid)) { porUnid[u] = 0; ordemUnid.push(u); }
    porUnid[u] = Math.round((porUnid[u] + l.v) * 1000) / 1000;
  });

  function marcar(id, on, falta) {
    setEst(function (p) {
      var s = Object.assign({}, p.sel), q = Object.assign({}, p.qtd);
      s[id] = !!on;
      if (on && (q[id] === undefined || q[id] === null || q[id] === "")) q[id] = String(falta).replace(".", ",");
      return { sel: s, qtd: q };
    });
  }
  function digitar(id, v) {
    var limpo = String(v).replace(/[^0-9,]/g, "");
    var i = limpo.indexOf(",");
    if (i >= 0) limpo = limpo.slice(0, i + 1) + limpo.slice(i + 1).replace(/,/g, "");
    setEst(function (p) { var q = Object.assign({}, p.qtd); q[id] = limpo; return { sel: p.sel, qtd: q }; });
  }
  function marcarTodos() {
    setEst(function (p) {
      var s = Object.assign({}, p.sel), q = Object.assign({}, p.qtd);
      visiveis.forEach(function (l) {
        if (l.off) return;
        s[l.it.id] = true;
        if (q[l.it.id] === undefined || q[l.it.id] === null || q[l.it.id] === "") q[l.it.id] = String(l.falta).replace(".", ",");
      });
      return { sel: s, qtd: q };
    });
  }
  function limpar() { setEst({ sel: {}, qtd: {} }); }
  function transferir() {
    if (enviandoRef.current) return;
    var ok = linhas.filter(function (l) { return l.on && !l.erro; });
    if (!ok.length || temErro) return;
    enviandoRef.current = true;
    setEnviando(true);
    var agora = new Date().toISOString(), lote = uid();
    var porT = por.trim().toUpperCase(), obsT = obs.trim().toUpperCase();
    onTransferir(ok.map(function (l) {
      return { itemId: l.it.id, reg: { id: uid(), qt: l.v, data: agora, por: porT, obs: obsT, estornado: false, lote: lote } };
    }));
    setTimeout(function () { onClose(); }, 350);
  }

  var inpSt = { border: "1px solid #bbb", borderRadius: 4, padding: "6px 8px", fontSize: 12, boxSizing: "border-box" };
  var thSt = { position: "sticky", top: 0, background: "#eef2fa", color: "#2a5298", fontSize: 9, padding: "6px 5px", textAlign: "center", textTransform: "uppercase", whiteSpace: "nowrap", borderBottom: "1px solid #d5dbea", zIndex: 1 };
  var tdSt = { padding: 5, borderBottom: "1px solid #eee", textAlign: "center", verticalAlign: "middle" };
  var btnCinza = { background: "#f0f0f0", border: "none", borderRadius: 4, padding: "7px 10px", fontSize: 11, cursor: "pointer", color: "#333" };
  var corLinha = function (l) { return l.erro ? "#fff1f0" : (l.on ? "#eaf3ff" : (l.off ? "#fafafa" : "#fff")); };
  var pillAtendido = function (l) {
    return h("span", { "data-lote-atendido": "1", style: { background: "#e7f3df", color: "#3b6d11", padding: "1px 8px", borderRadius: 99, fontSize: 9, fontWeight: 700, whiteSpace: "nowrap" } }, l.semQt ? "SEM QT." : "✔ 100% ATENDIDO");
  };
  var linkHist = function (l) {
    if (!(l.nHist > 0)) return null;
    return h("span", { "data-lote-hist": l.it.id, onClick: function () { onHistorico(l.it.id); }, title: "Abre a janela do item (retiradas e estorno)", style: { color: "#2a5298", fontSize: 11, cursor: "pointer", textDecoration: "underline", whiteSpace: "nowrap" } }, "histórico (" + l.nHist + ")");
  };
  var campoQt = function (l, estiloExtra) {
    return h("input", {
      "data-lote-qt": l.it.id, value: l.on ? (est.qtd[l.it.id] || "") : "", disabled: !l.on, inputMode: "decimal",
      placeholder: l.on ? "0" : "",
      onChange: function (e) { digitar(l.it.id, e.target.value); },
      style: Object.assign({}, inpSt, { width: 84, textAlign: "center", borderColor: l.erro ? "#c0392b" : "#bbb", background: l.on ? "#fff" : "#f3f3f3" }, estiloExtra || {})
    });
  };
  var chk = function (l) {
    return h("input", {
      type: "checkbox", "data-lote-chk": l.it.id, checked: l.on, disabled: l.off,
      onChange: function (e) { marcar(l.it.id, e.target.checked, l.falta); },
      style: { width: 16, height: 16, cursor: l.off ? "not-allowed" : "pointer", accentColor: "#1a4aa0" }
    });
  };
  var descr = function (l) {
    return h("div", { style: { textAlign: "left" } },
      h("b", { style: { fontSize: 12 } }, l.it.descricao || "(sem descrição)"),
      l.it.detalhe ? h("div", { style: { fontSize: 9, color: "#888" } }, l.it.detalhe) : null);
  };

  var corpoLista;
  if (visiveis.length === 0) {
    corpoLista = h("div", { "data-lote-vazio": "1", style: { padding: 18, color: "#999", textAlign: "center", fontSize: 12 } }, "Nenhum item encontrado.");
  } else if (!compacto) {
    corpoLista = h("table", { style: { borderCollapse: "collapse", width: "100%", fontSize: 12 } },
      h("thead", null, h("tr", null,
        h("th", { style: Object.assign({}, thSt, { width: 34 }) }, ""), h("th", { style: thSt }, "Nº"),
        h("th", { style: Object.assign({}, thSt, { textAlign: "left" }) }, "Insumo"), h("th", { style: thSt }, "UN"),
        h("th", { style: thSt }, "Solic."), h("th", { style: thSt }, "Pedido"), h("th", { style: thSt }, "Almox."),
        h("th", { style: thSt }, "Falta"), h("th", { style: thSt }, "Qtd. a transferir"), h("th", { style: thSt }, ""))),
      h("tbody", null, visiveis.map(function (l) {
        var foco = l.it.id === itemFoco;
        var cor = l.off ? { color: "#999" } : {};
        return h("tr", { key: l.it.id, "data-lote-linha": l.it.id, "data-lote-foco": foco ? "1" : undefined, "data-lote-erro": l.erro ? "1" : undefined, style: { background: corLinha(l) } },
          h("td", { style: Object.assign({}, tdSt, foco ? { boxShadow: "inset 4px 0 0 #e8a200" } : {}) }, chk(l)),
          h("td", { style: Object.assign({}, tdSt, cor) }, l.it.num),
          h("td", { style: Object.assign({}, tdSt, cor, { textAlign: "left" }) }, descr(l)),
          h("td", { style: Object.assign({}, tdSt, cor) }, l.it.unid || ""),
          h("td", { style: Object.assign({}, tdSt, cor) }, fmtQtdSaldo(l.d.qtTotal || 0)),
          h("td", { style: Object.assign({}, tdSt, { color: l.d.qtPedida > 0 ? "#186818" : "#999", fontWeight: 700 }) }, l.d.qtPedida > 0 ? fmtQtdSaldo(l.d.qtPedida) : "—"),
          h("td", { style: Object.assign({}, tdSt, { color: l.d.qtAlmox > 0 ? "#1a4aa0" : "#999", fontWeight: 700 }) }, l.d.qtAlmox > 0 ? fmtQtdSaldo(l.d.qtAlmox) : "—"),
          h("td", { "data-lote-falta": String(l.falta), style: tdSt }, l.off ? pillAtendido(l) : h("span", { style: { color: "#b34700", fontWeight: 800 } }, fmtQtdSaldo(l.falta))),
          h("td", { style: tdSt }, l.off ? null : h(React.Fragment, null, campoQt(l), l.erro ? h("span", { "data-lote-msg": "1", style: { display: "block", color: "#c0392b", fontSize: 10, marginTop: 2 } }, l.erro) : null)),
          h("td", { style: tdSt }, linkHist(l)));
      })));
  } else {
    corpoLista = visiveis.map(function (l) {
      var foco = l.it.id === itemFoco;
      return h("div", { key: l.it.id, "data-lote-linha": l.it.id, "data-lote-foco": foco ? "1" : undefined, "data-lote-erro": l.erro ? "1" : undefined,
        style: { display: "grid", gridTemplateColumns: "22px 1fr 92px", gap: "4px 8px", padding: "8px 10px", borderBottom: "1px solid #eee", alignItems: "center", background: corLinha(l), color: l.off ? "#999" : "#222", boxShadow: foco ? "inset 4px 0 0 #e8a200" : "none" } },
        chk(l),
        h("div", { style: { fontSize: 12, lineHeight: 1.25 } }, h("b", null, l.it.num + " · " + (l.it.descricao || "(sem descrição)")), l.it.detalhe ? h("div", { style: { fontSize: 9, color: "#888" } }, l.it.detalhe) : null),
        h("div", { style: { gridRow: "1 / 3", gridColumn: 3, textAlign: "center" } },
          l.off ? pillAtendido(l) : h(React.Fragment, null, campoQt(l, { width: "100%", fontSize: 13 }), h("small", { "data-lote-msg": l.erro ? "1" : undefined, style: { display: "block", fontSize: 9, color: l.erro ? "#c0392b" : "#777" } }, l.erro || ((l.it.unid || "") + " · máx " + fmtQtdSaldo(l.falta))))),
        h("div", { style: { gridColumn: 2, fontSize: 10, color: "#555" } },
          "Solic. " + fmtQtdSaldo(l.d.qtTotal || 0) + " · Pedido " + fmtQtdSaldo(l.d.qtPedida || 0) + " · Almox. " + fmtQtdSaldo(l.d.qtAlmox || 0) + " · ",
          h("b", { "data-lote-falta": String(l.falta), style: { color: "#b34700" } }, "Falta " + fmtQtdSaldo(l.falta)), l.nHist > 0 ? " · " : null, linkHist(l)));
    });
  }

  var rotuloBtn = marcados.length === 0 ? "Transferir" : "Transferir " + marcados.length + (marcados.length === 1 ? " item" : " itens");
  var txtTotais = marcados.length === 0 ? "Nenhum item marcado."
    : marcados.length + (marcados.length === 1 ? " item marcado" : " itens marcados") + (ordemUnid.length ? " · Total: " : "");
  var btnOff = marcados.length === 0 || temErro || enviando;
  return h("div", {
    "data-modal-almox-lote": "1",
    style: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 9400, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: compacto ? 6 : 12, overscrollBehavior: "none" }
  },
    h("div", { style: { background: "#fff", borderRadius: 8, overflow: "hidden", width: "100%", maxWidth: 900, maxHeight: "94vh", display: "flex", flexDirection: "column", boxShadow: "0 8px 32px rgba(0,0,0,0.3)" } },
      h("div", { style: { background: "#2a5298", color: "#fff", padding: "11px 14px", fontWeight: 700, fontSize: compacto ? 11 : 12, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flex: "none" } },
        h("span", null, "📦 TRANSFERÊNCIA DO ALMOXARIFADO" + (titulo ? " — " + titulo : "")),
        h("span", { "data-fechar-lote": "1", onClick: onClose, style: { cursor: "pointer", fontSize: 16 } }, "✕")),
      !compacto && h("div", { style: { padding: "8px 14px", background: "#f6f8fc", borderBottom: "1px solid #e0e5f0", color: "#445", fontSize: 11, flex: "none" } },
        "Marque os itens que saem do almoxarifado e confira a quantidade de cada um. Ao clicar em ", h("b", null, "Transferir"), ", tudo é gravado ", h("b", null, "de uma vez"), " (ou nada é gravado, se algo estiver errado)."),
      h("div", { style: { display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", padding: compacto ? "8px 10px" : "8px 14px", borderBottom: "1px solid #eee", flex: "none" } },
        h("input", { "data-lote-busca": "1", value: busca, placeholder: "🔎 Buscar item…", onChange: function (e) { setBusca(e.target.value.toUpperCase()); }, style: Object.assign({}, inpSt, { flex: 1, minWidth: compacto ? "100%" : 200, textTransform: "uppercase" }) }),
        h("label", { style: { fontSize: 11, color: "#444", display: "flex", gap: 5, alignItems: "center", cursor: "pointer" } },
          h("input", { type: "checkbox", "data-lote-so-saldo": "1", checked: soSaldo, onChange: function (e) { setSoSaldo(e.target.checked); } }),
          "Mostrar só itens com saldo (" + nComSaldo + " de " + linhas.length + ")"),
        h("button", { "data-lote-marcar-todos": "1", onClick: marcarTodos, style: btnCinza }, "Marcar todos com saldo"),
        h("button", { "data-lote-limpar": "1", onClick: limpar, style: btnCinza }, "Limpar seleção")),
      h("div", { ref: listaRef, "data-lote-lista": "1", style: { overflow: "auto", flex: "1 1 auto", minHeight: 0 } }, corpoLista),
      temErro && h("div", { "data-lote-erro-geral": "1", style: { background: "#fcebeb", color: "#c0392b", padding: "6px 14px", fontSize: 11, flex: "none" } }, "⚠ Corrija as linhas em vermelho para poder transferir. Nada é gravado enquanto houver erro."),
      h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: compacto ? "8px 10px" : "10px 14px", borderTop: "1px solid #eee", background: "#fafbfe", flex: "none" } },
        h("div", null, h("small", { style: { display: "block", fontSize: 9, color: "#777", marginBottom: 2, textTransform: "uppercase", fontWeight: 700 } }, compacto ? "Retirado por" : "Retirado por (vale para todos os marcados)"),
          h("input", { "data-lote-por": "1", value: por, maxLength: 40, placeholder: "Retirado por", onChange: function (e) { setPor(e.target.value.toUpperCase()); }, style: Object.assign({}, inpSt, { width: "100%", textTransform: "uppercase" }) })),
        h("div", null, h("small", { style: { display: "block", fontSize: 9, color: "#777", marginBottom: 2, textTransform: "uppercase", fontWeight: 700 } }, compacto ? "Observação" : "Observação (vale para todos os marcados)"),
          h("input", { "data-lote-obs": "1", value: obs, maxLength: 80, placeholder: "Observação (OS...)", onChange: function (e) { setObs(e.target.value.toUpperCase()); }, style: Object.assign({}, inpSt, { width: "100%", textTransform: "uppercase" }) }))),
      h("div", { style: { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", padding: compacto ? "8px 10px" : "10px 14px", borderTop: "1px solid #ddd", background: "#fff", flex: "none" } },
        h("div", { "data-lote-totais": "1", style: { flex: compacto ? "1 1 100%" : 1, fontSize: 12, color: "#223" } }, txtTotais,
          ordemUnid.map(function (u, i) { return h("span", { key: u }, i > 0 ? " · " : "", h("b", { style: { color: "#1a4aa0" } }, fmtQtdSaldo(porUnid[u]) + " " + u)); })),
        h("button", { "data-lote-cancelar": "1", onClick: onClose, style: { background: "#f0f0f0", color: "#333", border: "none", borderRadius: 4, padding: "9px 14px", fontSize: 12, cursor: "pointer", flex: compacto ? 1 : "none" } }, "Cancelar"),
        h("button", { "data-lote-transferir": "1", onClick: transferir, disabled: btnOff, style: { background: btnOff ? "#9db3d6" : "#1a4aa0", color: "#fff", border: "none", borderRadius: 4, padding: "9px 18px", fontSize: 12, fontWeight: 700, cursor: btnOff ? "not-allowed" : "pointer", flex: compacto ? 2 : "none" } }, enviando ? "Gravando…" : rotuloBtn))));
}
function AnexoClipBtn(_refClip) {
  var qtd = _refClip.qtd,
    onClick = _refClip.onClick,
    claro = _refClip.claro; // "claro" = versão para fundo escuro (cabeçalho azul)
  return /*#__PURE__*/React.createElement("span", {
    onClick: function (e) { e.stopPropagation(); onClick(); },
    title: qtd > 0 ? (qtd + " arquivo(s) anexado(s) — toque para ver") : "Anexar PDF ou Excel",
    style: {
      position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center",
      width: 23, height: 21, marginLeft: 6, borderRadius: 5, cursor: "pointer", flexShrink: 0,
      verticalAlign: "middle",
      background: claro ? "rgba(255,255,255,0.15)" : (qtd > 0 ? "#eef2fb" : "#f5f7fb"),
      border: "1px solid " + (claro ? "rgba(255,255,255,0.35)" : (qtd > 0 ? "#c3d0ec" : "#e0e4ee")),
      color: claro ? "#fff" : "#2a5298"
    }
  }, /*#__PURE__*/React.createElement(IcoAnexo, { w: 12 }),
  qtd > 0 && /*#__PURE__*/React.createElement("span", {
    style: {
      position: "absolute", top: -6, right: -6, background: "#e0731f", color: "#fff",
      fontSize: 8.5, fontWeight: 800, borderRadius: 8, minWidth: 14, height: 14,
      display: "flex", alignItems: "center", justifyContent: "center", padding: "0 3px",
      border: "1.5px solid #fff", lineHeight: 1
    }
  }, qtd));
}
function MapEditor(_ref15) {
  var init = _ref15.mapa,
    onBack = _ref15.onBack,
    onSave = _ref15.onSave,
    cadastros = _ref15.cadastros,
    addCadastro = _ref15.addCadastro,
    removeCadastro = _ref15.removeCadastro,
    editCadastro = _ref15.editCadastro,
    setObsFornecedor = _ref15.setObsFornecedor || function(){},
    // FIX (mesma correção — sem desestruturar aqui, essas props chegariam como "undefined" e
    // cairiam no mesmo substituto vazio, mesmo já vindo corretas de mapacot-9-app.js):
    setVendedorFornecedor = _ref15.setVendedorFornecedor || function(){},
    setVendedorEFormasPagamentoEmLote = _ref15.setVendedorEFormasPagamentoEmLote || function(){},
    restaurarBackupCadastros = _ref15.restaurarBackupCadastros || function(){ return Promise.resolve({ ok: false, motivo: 'Indisponível.' }); },
    restaurarBackupInsumos = _ref15.restaurarBackupInsumos || function(){ return Promise.resolve({ ok: false, motivo: 'Indisponível.' }); },
    setFormasPagamentoFornecedor = _ref15.setFormasPagamentoFornecedor || function(){},
    orcamentos = _ref15.orcamentos || {},
    associacoes = _ref15.associacoes || [],
    onSaveOrcamento = _ref15.onSaveOrcamento || null,
    onLimparOrcamento = _ref15.onLimparOrcamento || null,
    onGerenciarOrcamento = _ref15.onGerenciarOrcamento || null,
    onCriarAssociacao = _ref15.onCriarAssociacao || null,
    onRemoverAssociacao = _ref15.onRemoverAssociacao || null,
    onSubstituirAssociacoes = _ref15.onSubstituirAssociacoes || null,
    mapas = _ref15.mapas || [];
var gerOrcMapEditor = onGerenciarOrcamento;
  var _useStateGerEd = useState(false);
var showGerEd = _slicedToArray(_useStateGerEd,2)[0], setShowGerEd = _slicedToArray(_useStateGerEd,2)[1];
var _useStateObraGerEd = useState(null);
var obraGerEd = _slicedToArray(_useStateObraGerEd,2)[0], setObraGerEd = _slicedToArray(_useStateObraGerEd,2)[1];
var _useState27 = useState(init),
    _useState28 = _slicedToArray(_useState27, 2),
    mapa = _useState28[0],
    setMapa = _useState28[1];
  var _useState29 = useState(true),
    _useState30 = _slicedToArray(_useState29, 2),
    saved = _useState30[0],
    setSaved = _useState30[1];
  var _useState31 = useState(""),
    _useState32 = _slicedToArray(_useState31, 2),
    filter = _useState32[0],
    setFilter = _useState32[1];
  var _useStateOcultos = useState(new Set()),
    ocultos = _slicedToArray(_useStateOcultos, 2)[0],
    setOcultos = _slicedToArray(_useStateOcultos, 2)[1];
  var toggleOculto = function(id) {
    setOcultos(function(prev) {
      var next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };
  var toggleExcluido = function(id) {
    var item = itens.find(function(i){ return i.id === id; });
    if (item) updItem(id, 'excluido', !item.excluido);
  };
  var _useStateFornOcultos = useState(new Set()),
    fornOcultos = _slicedToArray(_useStateFornOcultos, 2)[0],
    setFornOcultos = _slicedToArray(_useStateFornOcultos, 2)[1];
  var toggleFornOculto = function(id) {
    setFornOcultos(function(prev) {
      var next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };
  var _useState33 = useState(false),
    _useState34 = _slicedToArray(_useState33, 2),
    showTheme = _useState34[0],
    setShowTheme = _useState34[1];
  var _useStateCasar=useState(false),showCasar=_slicedToArray(_useStateCasar,2)[0],setShowCasar=_slicedToArray(_useStateCasar,2)[1];
  var _useStateIA=useState(false),showLerIA=_slicedToArray(_useStateIA,2)[0],setShowLerIA=_slicedToArray(_useStateIA,2)[1];
  var _useStateAnal=useState(false),inclAnalise=_slicedToArray(_useStateAnal,2)[0],setInclAnalise=_slicedToArray(_useStateAnal,2)[1];
  var _useStateDash=useState(false),showDashboard=_slicedToArray(_useStateDash,2)[0],setShowDashboard=_slicedToArray(_useStateDash,2)[1];
  // ── V4 CSS — Estados de Pedidos de Compra ──────────────────────────────────
  var _useStatePOM=useState(false),showPedidoModal=_slicedToArray(_useStatePOM,2)[0],setShowPedidoModal=_slicedToArray(_useStatePOM,2)[1];
  var _useStatePOC=useState(false),showPedidoConfig=_slicedToArray(_useStatePOC,2)[0],setShowPedidoConfig=_slicedToArray(_useStatePOC,2)[1];
  var _useStatePOS=useState(false),showPedidos=_slicedToArray(_useStatePOS,2)[0],setShowPedidos=_slicedToArray(_useStatePOS,2)[1];
  // Estados para edição de pedido existente
  var _useStatePOEdit=useState(null),poEmEdicao=_slicedToArray(_useStatePOEdit,2)[0],setPoEmEdicao=_slicedToArray(_useStatePOEdit,2)[1];
  var _useStatePOEShow=useState(false),showPedidoEdicao=_slicedToArray(_useStatePOEShow,2)[0],setShowPedidoEdicao=_slicedToArray(_useStatePOEShow,2)[1];
  var _useStateCfgEd=useState({}),configEdicao=_slicedToArray(_useStateCfgEd,2)[0],setConfigEdicao=_slicedToArray(_useStateCfgEd,2)[1];
  // NOVO (pedido do Claudio, 09/10/2026 — adicionar itens esquecidos a um pedido já criado): itens
  // trazidos nesta edição (ainda NÃO gravados) e se a janela de escolha está aberta. Só existem
  // enquanto a edição está aberta; zerados ao abrir, fechar e ao gravar. Nada disso vai para o banco.
  var _useStateNovosEd=useState([]),itensNovosEdicao=_slicedToArray(_useStateNovosEd,2)[0],setItensNovosEdicao=_slicedToArray(_useStateNovosEd,2)[1];
  var _useStateAddPO=useState(false),showAdicionarItensPO=_slicedToArray(_useStateAddPO,2)[0],setShowAdicionarItensPO=_slicedToArray(_useStateAddPO,2)[1];
  // FIX (pedido do Claudio, implementação alinhada com layout aprovado): rastreia quais OUTROS
  // mapas (da mesma obra) foram incluídos na seleção de itens do pedido em andamento. Fica vazio
  // ([]) na maior parte do tempo — só é usado enquanto o modal de criar pedido está aberto, e é
  // limpo ao fechar. Puramente aditivo: não interfere em nada do fluxo de um único mapa (o caso
  // mais comum), que continua funcionando exatamente igual quando esta lista está vazia.
  var _useStateMapasAdic=useState([]),mapasAdicionaisPO=_slicedToArray(_useStateMapasAdic,2)[0],setMapasAdicionaisPO=_slicedToArray(_useStateMapasAdic,2)[1];
  // FIX (pedido do Claudio — poder restaurar backup de mapa, sem precisar de mim): mesmo padrão
  // de estados já usado no painel de backups de cadastros/insumos.
  var _useStateShowBkMapa = useState(false), showBackupsMapa = _slicedToArray(_useStateShowBkMapa, 2)[0], setShowBackupsMapa = _slicedToArray(_useStateShowBkMapa, 2)[1];
  var _useStateListaBkMapa = useState(null), listaBackupsMapa = _slicedToArray(_useStateListaBkMapa, 2)[0], setListaBackupsMapa = _slicedToArray(_useStateListaBkMapa, 2)[1];
  var _useStateCarregBkMapa = useState(false), carregandoBackupsMapa = _slicedToArray(_useStateCarregBkMapa, 2)[0], setCarregandoBackupsMapa = _slicedToArray(_useStateCarregBkMapa, 2)[1];
  var _useStateRestBkMapa = useState(false), restaurandoMapa = _slicedToArray(_useStateRestBkMapa, 2)[0], setRestaurandoMapa = _slicedToArray(_useStateRestBkMapa, 2)[1];
  var _useStateResRestBkMapa = useState(null), resultadoRestauracaoMapa = _slicedToArray(_useStateResRestBkMapa, 2)[0], setResultadoRestauracaoMapa = _slicedToArray(_useStateResRestBkMapa, 2)[1];
  var _useStateImpExcel=useState(false),showImportExcel=_slicedToArray(_useStateImpExcel,2)[0],setShowImportExcel=_slicedToArray(_useStateImpExcel,2)[1];
  var _useStateSIP=useState([]),itensSelecionadosPO=_slicedToArray(_useStateSIP,2)[0],setItensSelecionadosPO=_slicedToArray(_useStateSIP,2)[1];
  var _useStatePOCfg=useState({}),pedidoConfig=_slicedToArray(_useStatePOCfg,2)[0],setPedidoConfig=_slicedToArray(_useStatePOCfg,2)[1];
  var _useStatePOFin=useState({}),poFinanceiro=_slicedToArray(_useStatePOFin,2)[0],setPoFinanceiro=_slicedToArray(_useStatePOFin,2)[1];
  var _useStatePedidos=useState([]),pedidos=_slicedToArray(_useStatePedidos,2)[0],setPedidos=_slicedToArray(_useStatePedidos,2)[1];
  // NOVO (09/10/2026 — atendimento no Resumo): visão do Resumo. "comprar" (padrão) = o que FALTA
  // comprar × menor preço; "solicitado" = Qt. cheia do item (como era antes). Só aparece o
  // interruptor quando o mapa tem algum item com pedido e/ou almoxarifado.
  var _useStateModoAtend=useState('comprar'),modoAtend=_slicedToArray(_useStateModoAtend,2)[0],setModoAtend=_slicedToArray(_useStateModoAtend,2)[1];
  var _useStatePOFiltros=useState({obra:'',periodo:'',insumo:'',fornecedor:'',status:''}),pedidoFiltros=_slicedToArray(_useStatePOFiltros,2)[0],setPedidoFiltros=_slicedToArray(_useStatePOFiltros,2)[1];
  var _useStateTooltip=useState(null),tooltipItemId=_slicedToArray(_useStateTooltip,2)[0],setTooltipItemId=_slicedToArray(_useStateTooltip,2)[1];
  var _useStateAlmoxItem=useState(null),almoxItemId=_slicedToArray(_useStateAlmoxItem,2)[0],setAlmoxItemId=_slicedToArray(_useStateAlmoxItem,2)[1];
  // Janela de transferência em lote (📦): null = fechada; { foco: id do item clicado }.
  var _useStateAlmoxLote=useState(null),almoxLote=_slicedToArray(_useStateAlmoxLote,2)[0],setAlmoxLote=_slicedToArray(_useStateAlmoxLote,2)[1];
  // ───────────────────────────────────────────────────────────────────────────
  var _useStateIAD=useState({leituras:0,custo:0}),iaUsoDia=_slicedToArray(_useStateIAD,2)[0],setIaUsoDia=_slicedToArray(_useStateIAD,2)[1];
  useEffect(function(){ sbGetIaUsoDia().then(function(d){ setIaUsoDia(d); }); },[]);
  var _useStateApr=useState({}),aprendizados=_slicedToArray(_useStateApr,2)[0],setAprendizados=_slicedToArray(_useStateApr,2)[1];
  // FIX (pedido do Claudio, 14/09 — unidade também tem que cruzar e "ensinar" como insumo já faz):
  // reaproveita a MESMA tabela de aprendizado (só um "texto original → valor oficial" genérico),
  // sem precisar de tabela nova — a chave de unidade é gravada com um prefixo ("UNID::") só pra
  // nunca colidir com uma chave de insumo. Um ÚNICO carregamento já separa os dois mapas aqui,
  // então "aprendizados" (usado por casarComCatalogoInsumos) nunca vê uma chave de unidade, e
  // vice-versa — cada função de cruzamento continua enxergando só o que é dela.
  var _useStateAprU=useState({}),aprendizadosUnidade=_slicedToArray(_useStateAprU,2)[0],setAprendizadosUnidade=_slicedToArray(_useStateAprU,2)[1];
  var PREFIXO_APRENDIZADO_UNIDADE = "UNID::";
  // v17 (conferência de unidade/quantidade/preço com "conta"): as contas que o Claudio mandou LEMBRAR ficam na
  // MESMA tabela de aprendizado, com a chave "CONTA::FORNECEDOR::TEXTO DO ORÇAMENTO" e o valor "mul|100|RL"
  // (operação | número | unidade do insumo do mapa). Guardadas aqui com a chave inteira, separadas dos outros dois
  // tipos para nunca aparecerem como "insumo ensinado" nem como "unidade ensinada".
  var _useStateAprC=useState({}),aprendizadosConta=_slicedToArray(_useStateAprC,2)[0],setAprendizadosConta=_slicedToArray(_useStateAprC,2)[1];
  var PREFIXO_APRENDIZADO_CONTA = "CONTA::";
  // v18 (Mapa Automático): CNPJ do fornecedor lembrado ("CNPJ::00000000000000" → nome do fornecedor no cadastro).
  // Mesma tabela, terceiro grupo: guardado com a chave inteira e separado dos outros para nunca aparecer como "insumo ensinado".
  var _useStateAprN=useState({}),aprendizadosCnpj=_slicedToArray(_useStateAprN,2)[0],setAprendizadosCnpj=_slicedToArray(_useStateAprN,2)[1];
  var PREFIXO_APRENDIZADO_CNPJ = "CNPJ::";
  useEffect(function(){
    sbBuscarAprendizados().then(function(m){
      var soInsumo = {}, soUnidade = {}, soConta = {}, soCnpj = {};
      Object.keys(m||{}).forEach(function(chave){
        if (chave.indexOf(PREFIXO_APRENDIZADO_UNIDADE) === 0) soUnidade[chave.slice(PREFIXO_APRENDIZADO_UNIDADE.length)] = m[chave];
        else if (chave.indexOf(PREFIXO_APRENDIZADO_CONTA) === 0) soConta[chave] = m[chave];
        else if (chave.indexOf(PREFIXO_APRENDIZADO_CNPJ) === 0) soCnpj[chave] = m[chave];
        else soInsumo[chave] = m[chave];
      });
      setAprendizados(soInsumo);
      setAprendizadosUnidade(soUnidade);
      setAprendizadosConta(soConta);
      setAprendizadosCnpj(soCnpj);
    });
  },[]);
  var registrarAprendizadoConta = function(fornNome, textoOrcamento, valor){
    var chave = ConfUn.chaveMem(fornNome, textoOrcamento);
    logEventoDiag("ENSINAR SISTEMA (conta): \"" + chave.slice(0,60) + "\" \u2192 " + valor);
    // se já existia uma conta lembrada para esta chave, apaga a antiga antes de gravar a nova (nunca fica linha duplicada,
    // mesmo que a tabela não tenha chave única nessa coluna)
    var jaExistia = aprendizadosConta[chave] !== undefined;
    var gravar = function(){ return sbSalvarAprendizado(chave, valor); };
    (jaExistia ? sbExcluirAprendizado(chave).then(gravar) : gravar()).catch(function(){
      window.avisarErroSalvamento('Não foi possível salvar a conta para lembrar. Verifique sua conexão.');
    });
    setAprendizadosConta(function(prev){ var n = Object.assign({}, prev); n[chave] = valor; return n; });
  };
  var esquecerAprendizadoConta = function(fornNome, textoOrcamento){
    var chave = ConfUn.chaveMem(fornNome, textoOrcamento);
    logEventoDiag("ENSINAR SISTEMA (esquecer conta): \"" + chave.slice(0,60) + "\"");
    sbExcluirAprendizado(chave).then(function(ok){
      if(ok) setAprendizadosConta(function(prev){ var n = Object.assign({}, prev); delete n[chave]; return n; });
    });
  };
  var registrarAprendizado = function(textoOriginal, insumoDescricao){
    logEventoDiag("ENSINAR SISTEMA: \"" + String(textoOriginal||'').slice(0,40) + "\" \u2192 " + insumoDescricao);
    sbSalvarAprendizado(textoOriginal, insumoDescricao).catch(function(){
      window.avisarErroSalvamento('Não foi possível salvar o aprendizado. Verifique sua conexão.');
    });
    var chave = String(textoOriginal||'').trim().toUpperCase();
    setAprendizados(function(prev){ var n = Object.assign({}, prev); n[chave] = insumoDescricao; return n; });
  };
  var registrarAprendizadoUnidade = function(textoOriginal, unidadeOficial){
    logEventoDiag("ENSINAR SISTEMA (unidade): \"" + String(textoOriginal||'').slice(0,40) + "\" \u2192 " + unidadeOficial);
    sbSalvarAprendizado(PREFIXO_APRENDIZADO_UNIDADE + String(textoOriginal||'').trim().toUpperCase(), unidadeOficial).catch(function(){
      window.avisarErroSalvamento('Não foi possível salvar o aprendizado de unidade. Verifique sua conexão.');
    });
    var chave = String(textoOriginal||'').trim().toUpperCase();
    setAprendizadosUnidade(function(prev){ var n = Object.assign({}, prev); n[chave] = unidadeOficial; return n; });
  };
  var desfazerAprendizado = function(textoOriginal){
    var chave = String(textoOriginal||'').trim().toUpperCase();
    logEventoDiag("ENSINAR SISTEMA (desfazer): \"" + chave.slice(0,40) + "\"");
    return sbExcluirAprendizado(chave).then(function(ok){
      if(ok){
        setAprendizados(function(prev){ var n = Object.assign({}, prev); delete n[chave]; return n; });
      }
      return ok;
    });
  };
  // v18 (Mapa Automático): grava a resposta SUBSTITUINDO a anterior do mesmo texto (nunca fica linha duplicada).
  var registrarAprendizadoUnico = function(textoOriginal, insumoDescricao){
    var chave = String(textoOriginal||'').trim().toUpperCase();
    logEventoDiag("ENSINAR SISTEMA (substituir): \"" + chave.slice(0,40) + "\" \u2192 " + insumoDescricao);
    sbExcluirAprendizado(chave).then(function(){ return sbSalvarAprendizado(textoOriginal, insumoDescricao); }).catch(function(){
      window.avisarErroSalvamento('Não foi possível salvar o aprendizado. Verifique sua conexão.');
    });
    setAprendizados(function(prev){ var n = Object.assign({}, prev); n[chave] = insumoDescricao; return n; });
  };
  // v18 (Mapa Automático) — "Desfazer o que foi ensinado": devolve TODAS as respostas que o texto tinha antes (com as datas de antes),
  // na mesma ordem, para que um texto que tinha duas respostas guardadas volte a ter as duas.
  var restaurarAprendizadoLista = function(textoOriginal, lista){
    var chave = String(textoOriginal||'').trim().toUpperCase();
    if (!chave || !lista || !lista.length) return;
    logEventoDiag("ENSINAR SISTEMA (restaurar): \"" + chave.slice(0,40) + "\" \u2192 " + lista.length + " resposta(s)");
    sbExcluirAprendizado(chave).then(function(){
      return lista.reduce(function(p, a){
        return p.then(function(){
          return fetch(SUPABASE_URL + "/rest/v1/insumo_aprendizado", { method: "POST", headers: SB,
            body: JSON.stringify({ texto_original: chave, insumo_descricao: a.insumo, atualizado_em: a.data || new Date().toISOString() }) })
            .then(function(r){ if (!r.ok) throw new Error('Erro ao restaurar aprendizado (' + r.status + ')'); });
        });
      }, Promise.resolve());
    }).catch(function(){
      window.avisarErroSalvamento('Não foi possível devolver as respostas de antes. Verifique sua conexão.');
    });
    setAprendizados(function(prev){ var n = Object.assign({}, prev); n[chave] = lista[lista.length - 1].insumo; return n; });
  };
  var registrarCnpj = function(cnpj, nomeFornecedor){
    var chave = PREFIXO_APRENDIZADO_CNPJ + String(cnpj||'').replace(/\D/g, '');
    if (chave === PREFIXO_APRENDIZADO_CNPJ || !nomeFornecedor) return;
    logEventoDiag("ENSINAR SISTEMA (CNPJ): " + chave + " \u2192 " + nomeFornecedor);
    var jaExistia = aprendizadosCnpj[chave] !== undefined;
    var gravar = function(){ return sbSalvarAprendizado(chave, nomeFornecedor); };
    (jaExistia ? sbExcluirAprendizado(chave).then(gravar) : gravar()).catch(function(){
      window.avisarErroSalvamento('Não foi possível salvar o CNPJ do fornecedor. Verifique sua conexão.');
    });
    setAprendizadosCnpj(function(prev){ var n = Object.assign({}, prev); n[chave] = nomeFornecedor; return n; });
  };
  var esquecerCnpj = function(cnpj){
    var chave = PREFIXO_APRENDIZADO_CNPJ + String(cnpj||'').replace(/\D/g, '');
    logEventoDiag("ENSINAR SISTEMA (esquecer CNPJ): " + chave);
    sbExcluirAprendizado(chave).then(function(ok){
      if(ok) setAprendizadosCnpj(function(prev){ var n = Object.assign({}, prev); delete n[chave]; return n; });
    });
  };
  // v=13 (robô): desfazer o aprendizado de UNIDADE (mesmo caminho do desfazer de insumo, com o prefixo "UNID::")
  var desfazerAprendizadoUnidade = function(textoOriginal){
    var chave = String(textoOriginal||'').trim().toUpperCase();
    logEventoDiag("ENSINAR SISTEMA (desfazer unidade): \"" + chave.slice(0,40) + "\"");
    return sbExcluirAprendizado(PREFIXO_APRENDIZADO_UNIDADE + chave).then(function(ok){
      if(ok){
        setAprendizadosUnidade(function(prev){ var n = Object.assign({}, prev); delete n[chave]; return n; });
      }
      return ok;
    });
  };
  var _useStateEns=useState(false),showEnsinarSistema=_slicedToArray(_useStateEns,2)[0],setShowEnsinarSistema=_slicedToArray(_useStateEns,2)[1];
  var _useStateAV=useState(false),showAdicionarVarios=_slicedToArray(_useStateAV,2)[0],setShowAdicionarVarios=_slicedToArray(_useStateAV,2)[1];
  // v18 — MAPA AUTOMÁTICO (lista de materiais + PDFs dos fornecedores → mapa preenchido): janela nova, aditiva. Nada muda nas janelas que já existiam.
  var _useStateMA=useState(false),showMapaAuto=_slicedToArray(_useStateMA,2)[0],setShowMapaAuto=_slicedToArray(_useStateMA,2)[1];
  // FIX (pedido do Claudio — nome do fornecedor cortado no cabeçalho, ex: "ACREFERRO COMERC...";
  // já que o campo é um input de digitação, HTML não permite input quebrar em várias linhas —
  // essa é uma limitação do próprio navegador, não do código): guarda quais fornecedores estão
  // com o nome sendo editado agora. Quando NÃO está editando, mostra o nome completo como texto
  // (podendo quebrar linha); ao clicar, vira o campo de edição de sempre.
  var _useStateFE=useState(function(){ return new Set(); }),fornEditandoNome=_slicedToArray(_useStateFE,2)[0],setFornEditandoNome=_slicedToArray(_useStateFE,2)[1];
  useEffect(function(){ sbGetPedidos().then(function(d){ setPedidos(d||[]); }); },[]);
  useEffect(function(){
    if(mapa && mapa.id){ sbGetPedidos().then(function(d){ setPedidos(d||[]); }); }
  },[mapa && mapa.id]);
  var _useState35 = useState(new Date()),
    _useState36 = _slicedToArray(_useState35, 2),
    clock = _useState36[0],
    setClock = _useState36[1];
  // FIX: data de criação do mapa, validada (cai para "clock" se ausente ou corrompida) — usada
  // para mostrar "CRIADO EM" separado de "VISUALIZADO EM" no cabeçalho da tela.
  var dataCriacaoMapaValida = (function () {
    if (!mapa.criadoEm) return clock; // FIX: new Date(null/undefined/"") viraria 1970 (data "válida" mas errada)
    var d = new Date(mapa.criadoEm);
    return isNaN(d.getTime()) ? clock : d;
  })();
  var saveTimer = useRef();
  // FIX: ref que sempre aponta para o valor MAIS RECENTE de "mapa" — necessária porque a
  // variável "mapa" capturada dentro de um onClick (closure) fica presa no valor de QUANDO o
  // clique aconteceu; se atrasarmos a ação com setTimeout (para esperar um campo confirmar),
  // usar a variável direta ainda pegaria o valor ANTIGO. A ref sempre reflete o estado atual.
  var mapaRef = useRef(mapa);
  // FIX: rastreia, de forma síncrona (sem depender de re-render), se há uma edição feita mas
  // ainda não enviada para salvar — necessária para flushSalvar decidir corretamente mesmo
  // quando chamada imediatamente após uma edição, antes do React atualizar o state "saved".
  var pendenteRef = useRef(false);
  useEffect(function(){ mapaRef.current = mapa; }, [mapa]);
  // FIX: popup de observação do fornecedor — aparece ao escolher um fornecedor que tem
  // observação salva, e só fecha quando o usuário clicar em qualquer outro lugar da tela.
  var _useStateObsPopup = useState(null),
    obsPopupFornecedor = _slicedToArray(_useStateObsPopup, 2)[0],
    setObsPopupFornecedor = _slicedToArray(_useStateObsPopup, 2)[1];
  // FIX: fecha o popup de observação assim que o usuário clicar em qualquer lugar da tela
  // (o próprio popup também tem um X, mas o pedido era "só sumir ao clicar em outro campo").
  useEffect(function () {
    if (!obsPopupFornecedor) return;
    var fechar = function () { setObsPopupFornecedor(null); };
    // setTimeout(0) evita que o MESMO clique que abriu o popup (o commit do nome) já o feche
    var t = setTimeout(function () { document.addEventListener("click", fechar); }, 0);
    return function () { clearTimeout(t); document.removeEventListener("click", fechar); };
  }, [obsPopupFornecedor]);
  // NOVO (pedido do Claudio — anexar PDF/Excel, 30/09/2026): qual painel de anexos está aberto
  // agora — null (fechado), {tipo:"forn", fornId, fornNome} ou {tipo:"geral"}. Só um por vez,
  // mesmo padrão do obsPopupFornecedor acima.
  var _useStateAnexosAberto = useState(null),
    anexosAbertoPara = _slicedToArray(_useStateAnexosAberto, 2)[0],
    setAnexosAbertoPara = _slicedToArray(_useStateAnexosAberto, 2)[1];
  var _useStateAnexosEnv = useState(false),
    anexosEnviando = _slicedToArray(_useStateAnexosEnv, 2)[0],
    setAnexosEnviando = _slicedToArray(_useStateAnexosEnv, 2)[1];
  var _useStateAnexosErro = useState(""),
    anexosErro = _slicedToArray(_useStateAnexosErro, 2)[0],
    setAnexosErro = _slicedToArray(_useStateAnexosErro, 2)[1];
  // NOVO (v25 — pedido do Claudio, 06/11/2026: anexar VÁRIOS arquivos de uma vez): estado extra do envio em lote.
  //   anexosOk         → aviso verde "✅ N arquivos anexados." (some ao fechar o painel ou ao começar outro envio)
  //   anexosLote       → progresso do envio em andamento {chave, rotulo, atual, total, nome}; null = nada sendo enviado
  //   anexosLoteRef    → trava SÍNCRONA: só um envio em lote por vez (o botão também fica desligado enquanto envia)
  //   anexosAbertoRef  → qual painel está aberto AGORA (para avisar uma falha que termine depois de o painel ter sido fechado)
  //   anexosMontadoRef → false depois que o usuário sai do mapa (aí o envio para de mandar arquivos novos)
  //   anexosListaRef   → caixa rolável da lista (rola até o fim quando entra arquivo novo)
  var _useStateAnexosOk = useState(""),
    anexosOk = _slicedToArray(_useStateAnexosOk, 2)[0],
    setAnexosOk = _slicedToArray(_useStateAnexosOk, 2)[1];
  var _useStateAnexosLote = useState(null),
    anexosLote = _slicedToArray(_useStateAnexosLote, 2)[0],
    setAnexosLote = _slicedToArray(_useStateAnexosLote, 2)[1];
  var anexosLoteRef = useRef(null);
  var anexosAbertoRef = useRef(null);
  var anexosMontadoRef = useRef(true);
  var anexosListaRef = useRef(null);
  anexosAbertoRef.current = anexosAbertoPara;
  useEffect(function () {
    anexosMontadoRef.current = true;
    return function () { anexosMontadoRef.current = false; };
  }, []);
  var anexosLoteAqui = !!(anexosLote && anexosAbertoPara && anexosLote.chave === (anexosAbertoPara.tipo === "geral" ? "geral" : "forn_" + anexosAbertoPara.fornId));
  var qtdAnexosAbertos = !anexosAbertoPara ? 0 : (anexosAbertoPara.tipo === "geral" ? (mapa.anexosGerais || []).length : ((((mapa.rodape || {})[anexosAbertoPara.fornId]) || {}).anexos || []).length);
  // Quando entra arquivo novo com a MESMA janela aberta, a lista rola até o fim (o novo fica à vista). Ao abrir a janela, não rola.
  var anexosQtdAntRef = useRef({ chave: null, qtd: 0 });
  useEffect(function () {
    var chaveAtual = anexosAbertoPara ? (anexosAbertoPara.tipo === "geral" ? "geral" : "forn_" + anexosAbertoPara.fornId) : null;
    var ant = anexosQtdAntRef.current;
    var el = anexosListaRef.current;
    if (chaveAtual && ant.chave === chaveAtual && qtdAnexosAbertos > ant.qtd && el) el.scrollTop = el.scrollHeight;
    anexosQtdAntRef.current = { chave: chaveAtual, qtd: qtdAnexosAbertos };
  }, [qtdAnexosAbertos, anexosAbertoPara]);
  var mapContainerRef = useRef();
  var tableRef = useRef();
  // Estados do modal de associação
  var _sIA = React.useState(null), itemAssociando = _slicedToArray(_sIA,2)[0], setItemAssociando = _slicedToArray(_sIA,2)[1];
  var _sBu = React.useState(""), assocBusca = _slicedToArray(_sBu,2)[0], setAssocBusca = _slicedToArray(_sBu,2)[1];
  var _sSug = React.useState(null), assocSug = _slicedToArray(_sSug,2)[0], setAssocSug = _slicedToArray(_sSug,2)[1];
  var _sSel = React.useState({}), assocSelecionados = _slicedToArray(_sSel,2)[0], setAssocSelecionados = _slicedToArray(_sSel,2)[1];
  // Estados modal importação dentro do editor
  var _sIE = React.useState(false), showImpEd = _slicedToArray(_sIE,2)[0], setShowImpEd = _slicedToArray(_sIE,2)[1];
  var _sOE = React.useState(null), obraImpEd = _slicedToArray(_sOE,2)[0], setObraImpEd = _slicedToArray(_sOE,2)[1];
  // Carregar orçamento desta obra ao montar
  React.useEffect(function() {
    if (!init.obra || !onSaveOrcamento) return;
    sbCarregarOrcamento(init.obra).then(function(dados) {
      if (dados) onSaveOrcamento(init.obra, zerarConsumido(dados));
    }).catch(function(){ window.avisarErroSalvamento('Não foi possível salvar as alterações do mapa. Verifique sua conexão.'); });
  }, []);
  var _useState37 = useState(false),
    _useState38 = _slicedToArray(_useState37, 2),
    showColPanel = _useState38[0],
    setShowColPanel = _useState38[1];
  var _useStateConfigMenu = useState(false),
    _useStateConfigMenu2 = _slicedToArray(_useStateConfigMenu, 2),
    showConfigMenu = _useStateConfigMenu2[0],
    setShowConfigMenu = _useStateConfigMenu2[1];
  var configBtnRef = useRef(null); // FIX: ref do botão, para calcular a posição do portal
  var configPortalRef = useRef(null); // FIX: ref do conteúdo do menu (agora fora da árvore original)
  var _useStateConfigPos = useState(null),
    _useStateConfigPos2 = _slicedToArray(_useStateConfigPos, 2),
    configMenuPos = _useStateConfigPos2[0],
    setConfigMenuPos = _useStateConfigPos2[1];
  useEffect(function(){
    function aoClicarForaConfig(e){
      var cliqueNoBotao = configBtnRef.current && configBtnRef.current.contains(e.target);
      var cliqueNoPortal = configPortalRef.current && configPortalRef.current.contains(e.target);
      if (!cliqueNoBotao && !cliqueNoPortal) {
        setShowConfigMenu(false);
      }
    }
    document.addEventListener('mousedown', aoClicarForaConfig);
    // FIX: fecha o menu se a página rolar, para evitar posição desatualizada (menu via portal usa position:fixed)
    // FIX (14/09 — pedido do Claudio: "a barra de rolagem do menu fecha ele direto"): este
    // listener usa captura no window, então pegava TAMBÉM a rolagem de DENTRO do próprio menu
    // (que tem barra própria, maxHeight 70vh). Bastou o menu ganhar o 12º item em 11/09 para
    // passar de 70% da tela e a barra aparecer — e rolar nela fechava o menu na hora. Agora
    // ignora a rolagem cujo alvo está dentro do menu; rolagem da PÁGINA continua fechando.
    function aoRolar(e){
      // e.target só é um nó do DOM em eventos de scroll de elemento/documento; no 'resize' (que
      // também usa este handler) o alvo é o window — por isso a checagem de nodeType antes do contains.
      if (e && e.target && e.target.nodeType && configPortalRef.current && configPortalRef.current.contains(e.target)) return;
      setShowConfigMenu(false);
    }
    window.addEventListener('scroll', aoRolar, true);
    window.addEventListener('resize', aoRolar);
    return function(){
      document.removeEventListener('mousedown', aoClicarForaConfig);
      window.removeEventListener('scroll', aoRolar, true);
      window.removeEventListener('resize', aoRolar);
    };
  }, []);
  var _useStatePctMassa = useState(null),
    pctMassa = _slicedToArray(_useStatePctMassa, 2)[0],
    setPctMassa = _slicedToArray(_useStatePctMassa, 2)[1];
  var _useStateAudMapa = useState(false),
    showAudMapa = _slicedToArray(_useStateAudMapa, 2)[0],
    setShowAudMapa = _slicedToArray(_useStateAudMapa, 2)[1];
  var _useStateCad = useState(false),
    _useStateCad2 = _slicedToArray(_useStateCad, 2),
    showCadEditor = _useStateCad2[0],
    setShowCadEditor = _useStateCad2[1];
  var _useState39 = useState({
      resumo: false,
      orcamento: false
    }),
    _useState40 = _slicedToArray(_useState39, 2),
    hiddenCols = _useState40[0],
    setHiddenCols = _useState40[1];

  var toggleCol = function toggleCol(key) {
    return setHiddenCols(function (prev) {
      logEventoDiag((prev[key] ? "MOSTRAR" : "OCULTAR") + " coluna: " + key + " (mapa " + (mapa && mapa.numero != null ? mapa.numero : "?") + ", local)");
      return _objectSpread(_objectSpread({}, prev), {}, _defineProperty({}, key, !prev[key]));
    });
  };
  // Estado para ocultar coluna ORÇADO (fica visível riscada, igual a fornecedores/linhas)
  var _useStateOrcOculto = useState(false),
    orcOculto = _slicedToArray(_useStateOrcOculto, 2)[0],
    setOrcOculto = _slicedToArray(_useStateOrcOculto, 2)[1];
  useEffect(function () {
    var t = setInterval(function () {
      return setClock(new Date());
    }, 30000);
    return function () {
      return clearInterval(t);
    };
  }, []);
  var update = useCallback(function (fn) {
    setMapa(function (prev) {
      return fn(_objectSpread(_objectSpread({}, prev), {}, {
        precos: _objectSpread({}, prev.precos),
        rodape: _objectSpread({}, prev.rodape),
        atualizadoEm: new Date().toISOString()
      }));
    });
    pendenteRef.current = true; // FIX: marca IMEDIATAMENTE (síncrono) que há uma edição não
    // salva ainda — ver explicação completa abaixo, junto de flushSalvar.
    setSaved(false);
  }, []);
  var updateUI = function updateUI(fn) {
    setMapa(function (prev) {
      return fn(_objectSpread(_objectSpread({}, prev), {}, {
        precos: _objectSpread({}, prev.precos),
        rodape: _objectSpread({}, prev.rodape)
      }));
    });
  };
  // FIX (pedido do Claudio — poder restaurar um backup de mapa, sem precisar de mim): diferente
  // de cadastros/insumos (onde dá pra mesclar com segurança), um MAPA tem itens, preços e
  // fornecedores interligados de um jeito complexo demais pra mesclar automaticamente sem risco
  // de misturar coisas de forma estranha. Por isso aqui a restauração é uma SUBSTITUIÇÃO COMPLETA
  // (como "restaurar uma versão anterior" no Google Docs) — simples e previsível. Antes de
  // qualquer coisa, guarda uma cópia do estado ATUAL (mesmo que pareça "errado"), então dá pra
  // desfazer a restauração também, se não for o que a pessoa queria.
  var restaurarBackupDesteMapa = function restaurarBackupDesteMapa(idBackup) {
    var idMapaAtual = mapaRef.current.id;
    return sbBackupMapa(idMapaAtual, mapaRef.current).then(function () {
      return sbBuscarConteudoBackup(idBackup);
    }).then(function (linha) {
      if (!linha || !linha.dados) return { ok: false, motivo: 'Backup não encontrado.' };
      var dadosBackup = linha.dados;
      update(function (prev) {
        return Object.assign({}, dadosBackup, { id: prev.id }); // mantém o id atual, troca o resto
      });
      return { ok: true, qtdItens: (dadosBackup.itens || []).length, qtdFornecedores: (dadosBackup.fornecedores || []).length };
    }).catch(function () {
      return { ok: false, motivo: 'Não foi possível restaurar agora. Verifique sua conexão e tente de novo.' };
    });
  };
  // v18 — MAPA AUTOMÁTICO: grava tudo de uma vez (itens novos, colunas de fornecedor, preços, Detalhe) dentro de UM update().
  // A conta é feita por funções puras do motor (MapaAutoMotor.aplicarNoMapa); os ids novos são gerados aqui, antes, para o resultado ser sempre o mesmo.
  var aplicarMapaAuto = function(planoMapa){
    var ids = { itens: (planoMapa.novosItens||[]).map(function(){ return uid(); }), forn: (planoMapa.fornecedores||[]).map(function(){ return uid(); }) };
    var r = MapaAutoMotor.aplicarNoMapa(mapaRef.current, planoMapa, ids);
    try { logEventoDiag("MAPA AUTOMATICO: " + r.resumo.valores + " valor(es) gravado(s), " + r.resumo.itensNovos + " item(ns) novo(s), " + r.resumo.fornCriados + " coluna(s) nova(s)"); } catch (e) {}
    update(function(prev){ return MapaAutoMotor.aplicarNoMapa(prev, planoMapa, ids).mapa; });
    return { desfazer: r.desfazer, resumo: r.resumo };
  };
  var desfazerMapaAuto = function(d){
    var r = MapaAutoMotor.desfazerNoMapa(mapaRef.current, d);
    try { logEventoDiag("MAPA AUTOMATICO: aplicacao desfeita (" + r.desfeitas + " celula(s) voltaram, " + r.mantidas + " mantida(s))"); } catch (e) {}
    update(function(prev){ return MapaAutoMotor.desfazerNoMapa(prev, d).mapa; });
    return { desfeitas: r.desfeitas, mantidas: r.mantidas, itensRemovidos: r.itensRemovidos };
  };
  // v33 — FASE 5 (rodapé pelo cadastro): só CONTATO e CONDIÇÕES DE PAGAMENTO, só onde está vazio. Funções puras do motor; aqui só grava no mapa.
  var aplicarRodapeAuto = function(escolhas){
    var r = MapaAutoMotor.aplicarRodape(mapaRef.current, escolhas);
    try { logEventoDiag("MAPA AUTOMATICO: rodape preenchido pelo cadastro (" + r.resumo.gravados + " campo(s), " + r.resumo.pulados.length + " pulado(s))"); } catch (e) {}
    update(function(prev){ return MapaAutoMotor.aplicarRodape(prev, escolhas).mapa; });
    return { desfazer: r.desfazer, resumo: r.resumo };
  };
  var desfazerRodapeAuto = function(d){
    var r = MapaAutoMotor.desfazerRodape(mapaRef.current, d);
    try { logEventoDiag("MAPA AUTOMATICO: rodape desfeito (" + r.desfeitos + " campo(s) voltaram, " + r.mantidos + " mantido(s))"); } catch (e) {}
    update(function(prev){ return MapaAutoMotor.desfazerRodape(prev, d).mapa; });
    return { desfeitos: r.desfeitos, mantidos: r.mantidos };
  };
  var handleAbrirBackupsMapa = function() {
    setShowBackupsMapa(true);
    setResultadoRestauracaoMapa(null);
    setCarregandoBackupsMapa(true);
    sbListarBackupsMapa(mapaRef.current.id).then(function(lista){
      setListaBackupsMapa(lista);
      setCarregandoBackupsMapa(false);
    });
  };
  var handleRestaurarBackupMapa = function(idBackup) {
    var confirmou = window.confirm("Isso vai SUBSTITUIR TODO o conteúdo deste mapa (itens, preços, fornecedores) pelo que estava salvo nessa cópia.\n\nUma cópia do que está na tela AGORA também é guardada antes, então dá para desfazer se precisar.\n\nConfirma a restauração?");
    if (!confirmou) return;
    setRestaurandoMapa(true);
    setResultadoRestauracaoMapa(null);
    restaurarBackupDesteMapa(idBackup).then(function(resultado){
      setRestaurandoMapa(false);
      setResultadoRestauracaoMapa(resultado);
      if (resultado && resultado.ok) {
        sbListarBackupsMapa(mapaRef.current.id).then(function(lista){ setListaBackupsMapa(lista); });
      }
    });
  };
  // FIX: reescrita completa do mecanismo de salvamento (debounce real), motivada por relatos
  // reais de dados perdidos que persistiam mesmo após várias correções pontuais. ANTES: cada
  // edição disparava uma requisição de salvamento quase imediata, exigindo uma fila complexa de
  // versionamento no servidor para lidar com múltiplas chamadas simultâneas — essa complexidade
  // se mostrou frágil. AGORA: só existe UM salvamento pendente por vez; uma nova edição CANCELA
  // e SUBSTITUI o anterior (debounce de verdade, só salva depois de uma pausa real na digitação);
  // e ao sair do mapa, um "flush" explícito FORÇA o salvamento imediato e AGUARDA ele completar
  // antes de navegar, sempre usando o valor mais recente (via mapaRef, não a variável capturada).
  //
  // FIX ADICIONAL (encontrado numa releitura cuidadosa, sem esperar por outro relato): usar a
  // variável "saved" (state do React) para decidir se há algo pendente era uma falha real —
  // "saved" só reflete o valor mais recente DEPOIS que o React termina de re-renderizar. Se o
  // usuário editar um campo e clicar em "voltar" muito rapidamente (antes desse re-render
  // acontecer), flushSalvar podia enxergar o "saved" ANTIGO (ainda true, de antes da edição) e
  // concluir — errado — que não havia nada para salvar. pendenteRef resolve isso: é atualizada
  // de forma síncrona e imediata dentro de update(), sem depender do ciclo de render do React.
  var dispararSalvamento = function() {
    pendenteRef.current = false;
    return onSave(mapaRef.current).then(function(){ setSaved(true); }).catch(function(){ setSaved(true); });
  };
  useEffect(function () {
    if (saved) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(dispararSalvamento, 900);
    return function(){ clearTimeout(saveTimer.current); };
  }, [mapa, saved]);
  var flushSalvar = function() {
    clearTimeout(saveTimer.current);
    if (!pendenteRef.current) return Promise.resolve();
    return dispararSalvamento();
  };
  // FIX (multi-abas, causa real do "editei e não salvou / voltou ao valor anterior"): quando o
  // usuário mantém o MESMO mapa aberto em duas abas e alterna entre elas, a aba que ficou em
  // segundo plano continua com dados VELHOS. Antes, qualquer edição feita nela era bloqueada
  // pela proteção de conflito (para não sobrescrever o servidor) — correto, mas o trabalho do
  // usuário era descartado após o aviso, parecendo que "não salvou nada". Agora: sempre que a
  // aba volta a ficar visível/em foco, se NÃO há edição local pendente, buscamos a versão do
  // servidor; se houver algo mais novo (salvo pela outra aba), recarregamos os dados
  // automaticamente. Assim o usuário sempre edita em cima da versão mais recente e o
  // salvamento seguinte funciona normalmente, sem conflito e sem perda.
  var verificandoVersaoRef = useRef(false);
  useEffect(function () {
    var aoGanharFoco = function () {
      if (document.visibilityState && document.visibilityState !== "visible") return;
      if (verificandoVersaoRef.current) return;         // já tem uma verificação em andamento
      if (pendenteRef.current) return;                   // há edição local ainda não enviada
      if (saveTimer.current) { /* timer de debounce pode estar ativo */ }
      if (!saved) return;                                // salvamento em andamento/pendente
      var idMapa = mapaRef.current && mapaRef.current.id;
      if (!idMapa) return;
      verificandoVersaoRef.current = true;
      var estadoSv = (typeof estadoSalvamentoMapa !== "undefined" && estadoSalvamentoMapa[idMapa]) || null;
      var versaoLocal = (estadoSv && estadoSv.ultimaVersaoConhecida) || mapaRef.current._versaoServidor || null;
      fetch("".concat(SUPABASE_URL, "/rest/v1/mapas?id=eq.").concat(idMapa, "&select=dados,atualizado_em"), { headers: SB, cache: "no-store" })
        .then(function(r){ return r.ok ? r.json() : null; })
        .then(function(rows){
          var linha = rows && rows[0];
          if (!linha || !linha.dados) return;
          if (versaoLocal && mesmaVersaoTs(linha.atualizado_em, versaoLocal)) return; // nada mudou
          // Outra aba/dispositivo salvou algo mais novo: recarrega silenciosamente.
          if (pendenteRef.current) { logEventoDiag("FOCO: servidor mais novo, mas h\u00e1 edi\u00e7\u00e3o local pendente \u2014 atualiza\u00e7\u00e3o adiada (dados locais preservados)"); return; } // re-checa: usuário pode ter editado durante o fetch
          logEventoDiag("FOCO: servidor mais novo \u2014 mapa recarregado automaticamente (vers\u00e3o " + linha.atualizado_em + ", " + (((linha.dados||{}).itens||[]).length) + " itens)");
          var atualizado = Object.assign({}, linha.dados, { _versaoServidor: linha.atualizado_em });
          setMapa(atualizado);
          setSaved(true);
          if (estadoSv) estadoSv.ultimaVersaoConhecida = linha.atualizado_em;
          else if (typeof estadoSalvamentoMapa !== "undefined") {
            estadoSalvamentoMapa[idMapa] = { fila: Promise.resolve(), ultimaVersaoConhecida: linha.atualizado_em };
          }
        })
        .catch(function(){ /* falha de rede: mantém o que está na tela, sem bloquear */ })
        .then(function(){ verificandoVersaoRef.current = false; });
    };
    document.addEventListener("visibilitychange", aoGanharFoco);
    window.addEventListener("focus", aoGanharFoco);
    return function () {
      document.removeEventListener("visibilitychange", aoGanharFoco);
      window.removeEventListener("focus", aoGanharFoco);
    };
  }, [saved]);
  // FIX (pedido do Claudio — estender backup automático para mapas): mesmos dois gatilhos já
  // usados para cadastros/insumos (sair da aba, e a cada 10 minutos), agora para o mapa que está
  // ABERTO nesta tela. Usa "mapaRef.current" (já existe, sempre atualizado) — não precisa de uma
  // ref nova. Só o mapa REALMENTE aberto ganha essas cópias extras, não o sistema inteiro.
  useEffect(function () {
    var aoSairDaAba = function () {
      if (document.visibilityState !== "hidden") return;
      var m = mapaRef.current;
      if (!m || !m.id) return;
      sbBackupMapa(m.id, m);
    };
    document.addEventListener("visibilitychange", aoSairDaAba);
    return function () { document.removeEventListener("visibilitychange", aoSairDaAba); };
  }, []);
  useEffect(function () {
    var INTERVALO_BACKUP_MAPA_MS = (typeof window !== "undefined" && window.__INTERVALO_BACKUP_TESTE_MS) || (10 * 60 * 1000); // 10 minutos
    var timer = setInterval(function () {
      var m = mapaRef.current;
      if (!m || !m.id) return;
      sbBackupMapa(m.id, m);
    }, INTERVALO_BACKUP_MAPA_MS);
    return function () { clearInterval(timer); };
  }, []);
  var addItem = function addItem() {
    try { logEventoDiag("ADD item " + (((mapaRef.current && mapaRef.current.itens) || []).length + 1)); } catch (e) {}
    return update(function (m) {
      return _objectSpread(_objectSpread({}, m), {}, {
        itens: [].concat(_toConsumableArray(m.itens), [emptyItem(m.itens.length + 1)])
      });
    });
  };
  // FIX (correção de um erro real, achado testando no navegador — "parsearListaColada is not
  // defined"): as 3 funções puras usadas aqui (parsearLinhaColada, parsearListaColada,
  // casarComCatalogoInsumos) foram movidas pra escopo global, em mapacot-1-core.js — o NOVO
  // modal que as usa é um componente SEPARADO deste (MapEditor), então precisava delas
  // acessíveis globalmente, do mesmo jeito que já foi feito com "wordScore"/"normalizar".
  // FIX (pedido do Claudio — adicionar vários itens de uma vez): mesmo padrão de "addItem" (uma
  // linha acima) — cada item novo pega o próximo número disponível, entrando SEMPRE depois dos
  // itens que já existem no mapa (item novo, mapa vazio ou com itens, o comportamento é o
  // mesmo: sempre no final da lista atual). Recebe uma lista de {qtd, unid, descricao} JÁ
  // RESOLVIDA (ou seja, cada descrição já é o nome OFICIAL do catálogo — a decisão de "isso pode
  // entrar" já foi tomada antes de chegar aqui).
  var addVariosItens = function addVariosItens(itensParaAdicionar) {
    if (!itensParaAdicionar || !itensParaAdicionar.length) return Promise.resolve();
    try { logEventoDiag("ADD " + itensParaAdicionar.length + " itens de uma vez (lista colada)"); } catch (e) {}
    return update(function (m) {
      var baseNum = m.itens.length;
      var novos = itensParaAdicionar.map(function(it, idx) {
        return {
          id: uid(),
          num: baseNum + idx + 1,
          descricao: it.descricao || '',
          // v=15: o robô pode mandar o detalhe de cada insumo (campo opcional); sem detalhe continua vazio, como sempre
          detalhe: it.detalhe ? String(it.detalhe) : '',
          qt: it.qtd || '',
          unid: it.unid || ''
        };
      });
      return _objectSpread(_objectSpread({}, m), {}, {
        itens: [].concat(_toConsumableArray(m.itens), novos)
      });
    });
  };
  var removeItem = function removeItem(id) {
    return update(function (m) {
      var itens = m.itens.filter(function (i) {
        return i.id !== id;
      }).map(function (x, i) {
        return _objectSpread(_objectSpread({}, x), {}, {
          num: i + 1
        });
      });
      var precos = _objectSpread({}, m.precos);
      Object.keys(precos).forEach(function (k) {
        if (k.startsWith(id)) delete precos[k];
      });
      return _objectSpread(_objectSpread({}, m), {}, {
        itens: itens,
        precos: precos
      });
    });
  };
  var updItem = function updItem(id, f, v) {
    // DIAGNÓSTICO: registra cada edição de campo que ENTRA no estado. Se uma digitação não
    // aparecer aqui, ela nunca chegou ao estado (problema no commit do campo); se aparecer
    // aqui mas não no servidor, o problema está no salvamento/sobrescrita.
    try {
      var itemDiag = (mapaRef.current && mapaRef.current.itens || []).find(function (x) { return x.id === id; });
      logEventoDiag("EDIT item " + (itemDiag ? itemDiag.num : "?") + " " + f + " = \"" + (v === null || v === undefined ? "" : String(v)) + "\"");
    } catch (e) {}
    update(function (m) {
      return _objectSpread(_objectSpread({}, m), {}, {
        itens: m.itens.map(function (i) {
          return i.id === id ? _objectSpread(_objectSpread({}, i), {}, _defineProperty({}, f, v)) : i;
        })
      });
    });
  };
  // Almoxarifado: registra / estorna retirada de um item (guardado em mapa.almox[itemId]). Estorno
  // só marca a retirada como "estornado" — nunca apaga —, para o relatório poder conferir.
  var almoxRegistrar = function almoxRegistrar(itemId, reg) {
    try { logEventoDiag("ALMOX registrada: item " + itemId + " qt " + reg.qt + (reg.por ? " por " + reg.por : "")); } catch (e) {}
    update(function (m) {
      var a = _objectSpread({}, m.almox || {});
      a[itemId] = (a[itemId] || []).concat([reg]);
      return _objectSpread(_objectSpread({}, m), {}, { almox: a });
    });
  };
  // Lote: grava várias retiradas (uma por item) numa ÚNICA atualização do mapa => um único
  // salvamento, tudo ou nada. lista = [{ itemId, reg }]. Itens que não existem mais no mapa são
  // ignorados (defesa; a janela só lista itens existentes).
  var almoxRegistrarLote = function almoxRegistrarLote(lista) {
    if (!lista || !lista.length) return;
    try { logEventoDiag("ALMOX lote registrado: " + lista.length + " item(ns)" + ((lista[0].reg && lista[0].reg.por) ? " por " + lista[0].reg.por : "")); } catch (e) {}
    update(function (m) {
      var a = _objectSpread({}, m.almox || {});
      var ids = {};
      (m.itens || []).forEach(function (i) { ids[i.id] = true; });
      lista.forEach(function (x) {
        if (!x || !ids[x.itemId]) return;
        a[x.itemId] = (a[x.itemId] || []).concat([x.reg]);
      });
      return _objectSpread(_objectSpread({}, m), {}, { almox: a });
    });
  };
  var almoxEstornar = function almoxEstornar(itemId, regId) {
    try { logEventoDiag("ALMOX estornada: item " + itemId + " reg " + regId); } catch (e) {}
    update(function (m) {
      var a = _objectSpread({}, m.almox || {});
      a[itemId] = (a[itemId] || []).map(function (r) {
        return r.id === regId ? _objectSpread(_objectSpread({}, r), {}, { estornado: true, estornadoEm: new Date().toISOString() }) : r;
      });
      return _objectSpread(_objectSpread({}, m), {}, { almox: a });
    });
  };
  var addForn = function addForn() {
    return update(function (m) {
      return _objectSpread(_objectSpread({}, m), {}, {
        fornecedores: [].concat(_toConsumableArray(m.fornecedores), [emptyForn()])
      });
    });
  };
  var removeForn = function removeForn(id) {
    return update(function (m) {
      var fornecedores = m.fornecedores.filter(function (f) {
        return f.id !== id;
      });
      var precos = _objectSpread({}, m.precos);
      Object.keys(precos).forEach(function (k) {
        if (k.endsWith("_".concat(id))) delete precos[k];
      });
      var rodape = _objectSpread({}, m.rodape);
      delete rodape[id];
      return _objectSpread(_objectSpread({}, m), {}, {
        fornecedores: fornecedores,
        precos: precos,
        rodape: rodape
      });
    });
  };
  var updForn = function updForn(id, f, v, skipSave) {
    (skipSave ? updateUI : update)(function (m) {
      return _objectSpread(_objectSpread({}, m), {}, {
        fornecedores: m.fornecedores.map(function (x) {
          return x.id === id ? _objectSpread(_objectSpread({}, x), {}, _defineProperty({}, f, v)) : x;
        })
      });
    });
  };
  var setPreco = function setPreco(iid, fid, v) {
    return update(function (m) {
      return _objectSpread(_objectSpread({}, m), {}, {
        precos: _objectSpread(_objectSpread({}, m.precos), {}, _defineProperty({}, "".concat(iid, "_").concat(fid), v))
      });
    });
  };
  // FIX (achado numa verificação extra, depois de perguntar "certeza?" sobre as casas decimais):
  // "Casar Insumos" e "Ler com IA" atualizam o preço de um item chamando "setPreco" direto — o
  // que já existia antes desta funcionalidade e continua correto para itens SEM percentual. O
  // problema: se um item JÁ tinha um percentual aplicado, importar um preço novo por esses
  // caminhos deixava a tela mostrando uma informação enganosa — o preço base e o % antigos
  // continuavam aparecendo, mas sem bater mais com o preço final real (que a importação acabou
  // de trocar). Esta função trata o preço importado como "o valor final de verdade" (sem
  // percentual nenhum aplicado por cima, silenciosamente) — evita qualquer confusão sobre de
  // onde veio o número mostrado na tela.
  var setPrecoDireto = function setPrecoDireto(iid, fid, v) {
    return update(function (m) {
      var key = "".concat(iid, "_").concat(fid);
      return _objectSpread(_objectSpread({}, m), {}, {
        precos: _objectSpread(_objectSpread({}, m.precos), {}, _defineProperty({}, key, v)),
        precosBase: _objectSpread(_objectSpread({}, m.precosBase), {}, _defineProperty({}, key, v)),
        percentuais: _objectSpread(_objectSpread({}, m.percentuais), {}, _defineProperty({}, key, ""))
      });
    });
  };
  // FIX (pedido do Claudio — percentual por insumo/fornecedor, pra substituir o cálculo manual
  // que ele fazia no Excel antes de digitar no sistema): a decisão de arquitetura aqui foi
  // deliberada — em vez de mudar os MUITOS lugares do sistema que já leem "mapa.precos"
  // diretamente (o RESUMO/melhor preço, o ranking de cores, o total por fornecedor no rodapé, a
  // geração de pedido, os relatórios e o PDF — ao todo 15 pontos diferentes, mapeados um a um
  // antes de decidir isso), o percentual é aplicado e o RESULTADO JÁ CALCULADO é gravado
  // diretamente em "mapa.precos" — o mesmo campo que o sistema inteiro já usa, exatamente como
  // se o usuário tivesse digitado esse número final. Isso significa: zero mudança em qualquer um
  // desses 15 pontos — todos continuam funcionando exatamente como sempre funcionaram, incluindo
  // a geração de pedidos, que vai puxar o valor já calculado automaticamente. O preço "base"
  // (sem percentual) e o percentual em si são guardados à parte, só para exibição/edição.
  // FIX (achado durante os testes — o Claudio pediu especificamente pra testar bastante antes
  // de entregar, e este foi um problema real encontrado): cálculos como "9,50 + 15%" davam
  // 10,924999999999999 em vez de 10,925 exatos, por causa de como computadores representam
  // casas decimais (limitação conhecida de aritmética de ponto flutuante) — isso fazia o
  // arredondamento cair errado (10,92 em vez de 10,93) bem na fronteira entre um centavo e
  // outro. Esta função corrige isso adicionando uma margem mínima antes de arredondar, grande o
  // bastante para corrigir esse tipo de erro de representação, mas pequena o bastante para não
  // alterar nenhum resultado que já estava correto (testado com múltiplos casos, incluindo
  // valores grandes, pequenos, e percentuais fracionados).
  var arredondarMoeda = function arredondarMoeda(n) {
    return Math.round(n * 100 + 1e-6) / 100;
  };
  // FIX URGENTE (achado por relato real do Claudio — "1,098652" virava "1,10" ao sair do campo,
  // perdendo a precisão que ele digitou de propósito): a correção anterior, que fazia "36" virar
  // "36,00" ao sair do campo, usava "fmtBRL", que sempre força EXATAMENTE 2 casas — isso resolve
  // o caso de faltar casas, mas também CORTA quando o usuário já digitou mais casas de propósito
  // (útil para preços unitários muito pequenos, onde a diferença nas casas extras importa muito
  // ao multiplicar por grandes quantidades). O comportamento original do sistema (antes de
  // qualquer uma dessas correções) nunca alterava o dado salvo — só a exibição. Esta função
  // reproduz esse espírito: preenche com zero até ter 2 casas quando FALTAM, mas nunca corta
  // quando o usuário já tem 2 ou mais. Funciona direto em cima do texto digitado (nunca convertendo
  // para número e de volta), evitando qualquer risco de imprecisão de cálculo.
  var garantirMinimoDuasCasas = function garantirMinimoDuasCasas(textoDigitado) {
    var s = String(textoDigitado || "").trim();
    if (!s) return s;
    var partes = s.split(",");
    var parteInteira = partes[0].replace(/\D/g, "") || "0";
    var parteDecimal = partes[1] || "";
    if (parteDecimal.length < 2) {
      parteDecimal = (parteDecimal + "00").slice(0, 2);
    }
    parteInteira = parteInteira.replace(/(\d)(?=(\d{3})+$)/g, "$1.");
    return parteInteira + "," + parteDecimal;
  };
  var recalcularPrecoComPct = function recalcularPrecoComPct(iid, fid, baseStr, pctStr) {
    return update(function (m) {
      var key = "".concat(iid, "_").concat(fid);
      var base = parseMoney(baseStr);
      var pct = parseNumBR(pctStr || "") || 0;
      // FIX URGENTE (continuação do relato do Claudio — "1,098652" virava "1,10"): quando NÃO
      // há percentual real aplicado (pct === 0), o preço final é simplesmente o preço base, sem
      // nenhum cálculo — nesse caso, preserva a precisão original digitada em vez de forçar
      // "fmtBRL" (que sempre corta pra 2 casas). Só quando HÁ um percentual de verdade (pct !== 0)
      // é que faz sentido arredondar o RESULTADO do cálculo pra 2 casas, já que aí é um novo
      // valor monetário calculado de verdade.
      var finalStr = base === null ? "" : (pct !== 0 ? fmtBRL(arredondarMoeda(base * (1 + pct / 100))) : garantirMinimoDuasCasas(baseStr));
      return _objectSpread(_objectSpread({}, m), {}, {
        precosBase: _objectSpread(_objectSpread({}, m.precosBase), {}, _defineProperty({}, key, baseStr)),
        percentuais: _objectSpread(_objectSpread({}, m.percentuais), {}, _defineProperty({}, key, pctStr)),
        precos: _objectSpread(_objectSpread({}, m.precos), {}, _defineProperty({}, key, finalStr))
      });
    });
  };
  // Aplica o mesmo percentual em TODOS os itens visíveis de um fornecedor de uma vez (linha
  // "bulk" no topo da coluna) — só nos itens que já têm um preço base digitado; itens sem preço
  // base ainda são ignorados (não há o que calcular).
  var aplicarPctEmMassa = function aplicarPctEmMassa(fid, pctStr) {
    return update(function (m) {
      var novoPrecosBase = _objectSpread({}, m.precosBase);
      var novoPercentuais = _objectSpread({}, m.percentuais);
      var novoPrecos = _objectSpread({}, m.precos);
      var pct = parseNumBR(pctStr || "") || 0;
      (itensAtivos || []).forEach(function (item) {
        var key = "".concat(item.id, "_").concat(fid);
        if ((itensAtendidosMap[item.id] || {}).atendido) return; // item já atendido: célula travada, o % em massa não mexe
        var baseAtual = novoPrecosBase[key] !== undefined ? novoPrecosBase[key] : m.precos[key];
        var base = parseMoney(baseAtual);
        if (base === null) return; // sem preço base ainda — nada a calcular
        novoPrecosBase[key] = baseAtual;
        novoPercentuais[key] = pctStr;
        // FIX (mesma correção de recalcularPrecoComPct, por consistência e segurança — mesmo
        // sendo raro o usuário digitar 0% no prompt de aplicar em massa): preserva a precisão
        // original quando não há percentual real.
        novoPrecos[key] = pct !== 0 ? fmtBRL(arredondarMoeda(base * (1 + pct / 100))) : garantirMinimoDuasCasas(baseAtual);
      });
      return _objectSpread(_objectSpread({}, m), {}, {
        precosBase: novoPrecosBase,
        percentuais: novoPercentuais,
        precos: novoPrecos
      });
    });
  };
  var setDetalheForn = function setDetalheForn(iid, fid, v) {
    return update(function (m) {
      return _objectSpread(_objectSpread({}, m), {}, {
        detalhes: _objectSpread(_objectSpread({}, m.detalhes || {}), {}, _defineProperty({}, "".concat(iid, "_").concat(fid), v))
      });
    });
  };
  // v16 (pedido do Claudio — Ler com IA / Casar insumos): ao clicar em PREENCHER MAPA / CARREGAR,
  // além do VALOR, a descrição que veio no orçamento acompanha cada valor e vai para o DETALHE
  // daquele fornecedor naquele insumo (o mesmo campo "+ DETALHE" que fica embaixo do valor).
  // Regras (decididas com o Claudio, conforme o layout aprovado):
  //  - só os itens que ele associou (ligs); item sem correspondência não leva nada;
  //  - vai para o fornecedor escolhido na tela; o Detalhe de outro fornecedor não é tocado;
  //  - NUNCA apaga o que o próprio Claudio digitou: só grava se o Detalhe está vazio, OU se o texto
  //    que está lá ainda é exatamente o que o sistema gravou numa carga anterior (assim, ao
  //    recarregar um orçamento revisado do mesmo fornecedor, o texto acompanha o novo valor);
  //  - o texto gravado pelo sistema fica anotado em "detalhesOrc" (campo novo, só para essa
  //    comparação; nenhuma outra parte do sistema lê esse campo).
  var textoDetalheDoOrcamento = function textoDetalheDoOrcamento(desc) {
    return String(desc == null ? "" : desc).replace(/\s+/g, " ").trim().toUpperCase();
  };
  var setDetalhesDoOrcamento = function setDetalhesDoOrcamento(ligs) {
    return update(function (m) {
      var det = m.detalhes || {};
      var auto = m.detalhesOrc || {};
      var novoDet = null, novoAuto = null;
      Object.keys(ligs || {}).forEach(function (itemMapaId) {
        var lig = ligs[itemMapaId];
        if (!lig || !lig.fornId) return;
        var txt = textoDetalheDoOrcamento(lig.descPDF);
        if (!txt) return;
        // v17: quando o preço entrou convertido pela "conta" do Claudio, o Detalhe registra a origem (ex.: "... · R$ 4,20 POR MT × 100")
        if (lig.conta && lig.conta.nota) txt = textoDetalheDoOrcamento(txt + " \u00B7 " + lig.conta.nota);
        var key = itemMapaId + "_" + lig.fornId;
        var atual = String(det[key] == null ? "" : det[key]).trim();
        var gravadoAntes = auto[key] == null ? null : String(auto[key]).trim();
        if (atual === txt) return;
        if (atual !== "" && gravadoAntes !== atual) return; // texto do próprio usuário: não mexe
        if (!novoDet) { novoDet = Object.assign({}, det); novoAuto = Object.assign({}, auto); }
        novoDet[key] = txt;
        novoAuto[key] = txt;
      });
      if (!novoDet) return m;
      return Object.assign({}, m, { detalhes: novoDet, detalhesOrc: novoAuto });
    });
  };
  var setRodape = function setRodape(fid, f, v) {
    return update(function (m) {
      return _objectSpread(_objectSpread({}, m), {}, {
        rodape: _objectSpread(_objectSpread({}, m.rodape), {}, _defineProperty({}, fid, _objectSpread(_objectSpread({}, m.rodape[fid] || {}), {}, _defineProperty({}, f, v))))
      });
    });
  };
  var setRodapeResumo = function setRodapeResumo(f, v) {
    return setRodape("__resumo__", f, v);
  };
  var setObsGeral = function setObsGeral(v) {
    return update(function (m) {
      return _objectSpread(_objectSpread({}, m), {}, {
        obsGeral: v
      });
    });
  };
  // NOVO (pedido do Claudio — anexar PDF/Excel, 30/09/2026): mesmo padrão exato do setObsGeral
  // acima — o "update()" salva o objeto do mapa inteiro, então este campo novo nunca corre o
  // risco de ser descartado silenciosamente ao salvar (ver comentário grande em sbSaveCadastros,
  // no mapacot-1-core.js, sobre esse bug já ter acontecido 3 vezes com outro tipo de campo).
  var setAnexosGerais = function setAnexosGerais(v) {
    return update(function (m) {
      return _objectSpread(_objectSpread({}, m), {}, {
        anexosGerais: v
      });
    });
  };
  // NOVO (pedido do Claudio — anexar PDF/Excel, 30/09/2026): helpers do painel de anexos.
  // "alvo" é sempre {tipo:"geral"} ou {tipo:"forn", fornId, fornNome}.
  var anexosDe = function anexosDe(alvo) {
    if (!alvo) return [];
    if (alvo.tipo === "geral") return mapa.anexosGerais || [];
    return (rodape[alvo.fornId] || {}).anexos || [];
  };
  var salvarListaAnexos = function salvarListaAnexos(alvo, novaLista) {
    if (alvo.tipo === "geral") setAnexosGerais(novaLista);
    else setRodape(alvo.fornId, "anexos", novaLista);
  };
  var anexoChave = function anexoChave(alvo) {
    return alvo.tipo === "geral" ? "geral" : "forn_" + alvo.fornId;
  };
  var anexoRotulo = function anexoRotulo(alvo) {
    return alvo.tipo === "geral" ? "OBSERVAÇÃO GERAL DO MAPA" : (alvo.fornNome || "FORNECEDOR");
  };
  // NOVO (v25): acrescenta/tira arquivos da lista olhando SEMPRE o estado mais novo do mapa (a função roda
  // dentro do update), nunca a lista que estava na tela quando o clique aconteceu. Sem isso, um arquivo que
  // acabou de subir podia ser apagado da lista por uma exclusão feita no meio de um envio em lote.
  // (salvarListaAnexos, acima, troca a lista INTEIRA — não usar para acrescentar nem para remover.)
  var mudarListaAnexos = function mudarListaAnexos(alvo, fn) {
    update(function (m) {
      if (alvo.tipo === "geral") return _objectSpread(_objectSpread({}, m), {}, { anexosGerais: fn(m.anexosGerais || []) });
      var rod = m.rodape || {};
      var linha = rod[alvo.fornId] || {};
      return _objectSpread(_objectSpread({}, m), {}, {
        rodape: _objectSpread(_objectSpread({}, rod), {}, _defineProperty({}, alvo.fornId, _objectSpread(_objectSpread({}, linha), {}, { anexos: fn(linha.anexos || []) })))
      });
    });
  };
  var motivoCurtoAnexo = function motivoCurtoAnexo(texto) {
    if (/Tipo n.o permitido/.test(texto)) return "tipo não permitido (só PDF ou Excel)";
    if (/muito grande/.test(texto)) return "maior que 15MB";
    return texto;
  };
  var motivoFalhaEnvio = function motivoFalhaEnvio(e) {
    var msg = (e && e.message) || "";
    var m = msg.match(/\((\d{3})\)/);
    if (/^Falha ao enviar/.test(msg) && m) return "o servidor recusou o envio (código " + m[1] + ")";
    if (e && e.name === "TypeError") return "falha de conexão — verifique a internet";
    return msg || "falha ao enviar";
  };
  // NOVO (v25): envia 1 ou VÁRIOS arquivos, um de cada vez (na ordem escolhida). Cada arquivo é conferido
  // (tipo e tamanho) e enviado separadamente: um que falhe NÃO impede os outros. No fim, mostra quantos
  // entraram e, se algum não entrou, o nome e o motivo. Com 1 arquivo só, as mensagens de erro são as mesmas de antes.
  var handleUploadAnexos = function handleUploadAnexos(alvo, arquivos) {
    if (!alvo || !arquivos || !arquivos.length) return;
    if (anexosLoteRef.current) { setAnexosErro("Aguarde: já há arquivos sendo enviados."); return; }
    setAnexosErro("");
    setAnexosOk("");
    var unico = arquivos.length === 1;
    var mapaId = mapaRef.current.id;
    var chave = anexoChave(alvo);
    var rotulo = anexoRotulo(alvo);
    var problemas = []; // {i, nome, motivo, completo, envio}
    var fila = [];      // {i, file} — só os que passaram na conferência
    arquivos.forEach(function (f, i) {
      var ev = anexoValidar(f);
      if (ev) problemas.push({ i: i, nome: f.name, motivo: motivoCurtoAnexo(ev), completo: ev, envio: false });
      else fila.push({ i: i, file: f });
    });
    var enviados = 0;
    var finalizar = function finalizar() {
      anexosLoteRef.current = null; // libera a trava SEMPRE, aconteça o que acontecer depois
      try {
        setAnexosLote(null);
        setAnexosEnviando(false);
        problemas.sort(function (a, b) { return a.i - b.i; });
        var okTxt = enviados > 0 ? "✅ " + enviados + (enviados === 1 ? " arquivo anexado." : " arquivos anexados.") : "";
        var erroTxt = "";
        if (problemas.length) {
          if (unico) erroTxt = problemas[0].completo;
          else {
            erroTxt = problemas.length + (problemas.length === 1 ? " arquivo NÃO foi anexado:" : " arquivos NÃO foram anexados:") + "\n" +
              problemas.map(function (p) { return "• " + p.nome + " — " + p.motivo; }).join("\n");
            if (problemas.some(function (p) { return p.envio; })) erroTxt += "\nTente enviar de novo só os que falharam.";
          }
        }
        var painelAberto = !!(anexosAbertoRef.current && anexoChave(anexosAbertoRef.current) === chave);
        if (!anexosMontadoRef.current || !painelAberto) {
          // O painel já foi fechado (ou o usuário saiu do mapa): se algo falhou, avisa por alerta, senão ninguém ficaria sabendo.
          if (erroTxt) alert("📎 ARQUIVOS — " + rotulo + "\n\n" + (okTxt ? okTxt + "\n\n" : "") + "❌ " + erroTxt);
          return;
        }
        setAnexosOk(okTxt);
        setAnexosErro(erroTxt);
      } catch (x) {}
    };
    if (!fila.length) { finalizar(); return; } // nada passou na conferência: só mostra os avisos
    anexosLoteRef.current = { chave: chave };
    setAnexosEnviando(true);
    var passo = function passo(k) {
      if (k >= fila.length) return Promise.resolve();
      if (!anexosMontadoRef.current) {
        // saiu do mapa no meio do envio: o que já subiu fica; o resto NÃO é enviado (e será avisado)
        for (var j = k; j < fila.length; j++) problemas.push({ i: fila[j].i, nome: fila[j].file.name, motivo: "não enviado — você saiu do mapa antes do fim do envio", completo: "", envio: true });
        return Promise.resolve();
      }
      var it = fila[k];
      setAnexosLote({ chave: chave, rotulo: rotulo, atual: k + 1, total: fila.length, nome: it.file.name });
      return sbUploadAnexo(mapaId, chave, it.file).then(function (meta) { return { meta: meta }; }, function (e) { return { erro: e }; }).then(function (r) {
        if (r.meta) {
          var aqui = anexosMontadoRef.current && mapaRef.current && mapaRef.current.id === mapaId;
          if (aqui) {
            mudarListaAnexos(alvo, function (l) { return l.concat([r.meta]); });
            enviados++;
          } else {
            // O arquivo subiu, mas o usuário já saiu do mapa: ninguém enxergaria este arquivo — não deixa lixo no armazenamento.
            sbExcluirAnexo(r.meta.caminho).catch(function () {});
            problemas.push({ i: it.i, nome: it.file.name, motivo: "não anexado — você saiu do mapa antes de terminar", completo: "", envio: true });
          }
        } else {
          var e = r.erro;
          problemas.push({ i: it.i, nome: it.file.name, motivo: motivoFalhaEnvio(e), completo: (e && e.message) || "Falha ao enviar o arquivo. Verifique sua internet e tente de novo.", envio: true });
          try { logEventoDiag("✖ Anexo não enviado (" + rotulo + "): " + it.file.name + " — " + ((e && e.message) || "erro desconhecido")); } catch (x) {}
        }
        return passo(k + 1);
      });
    };
    passo(0).then(finalizar, finalizar);
  };
  var handleExcluirAnexo = function handleExcluirAnexo(alvo, idx) {
    var listaAtual = anexosDe(alvo);
    var item = listaAtual[idx];
    if (!item) return;
    if (!window.confirm("Remover \"" + item.nome + "\"? Esta ação não pode ser desfeita.")) return;
    setAnexosErro("");
    setAnexosOk("");
    sbExcluirAnexo(item.caminho).then(function () {
      // v25: tira da lista MAIS NOVA, pelo caminho (único) — não apaga da lista um arquivo que acabou de subir durante um envio em lote.
      mudarListaAnexos(alvo, function (l) { return l.filter(function (x) { return x.caminho !== item.caminho; }); });
    }).catch(function (e) {
      setAnexosErro((e && e.message) || "Falha ao excluir o arquivo. Verifique sua internet e tente de novo.");
    });
  };
  // ── Helpers de orçamento ──────────────────────────────────────────────────
  var obraOrc = mapa.obra ? (orcamentos[mapa.obra]||null) : null;
  var obraOrcItens = obraOrc ? (Array.isArray(obraOrc) ? obraOrc : (obraOrc.itens||[])) : [];
  var temOrcamento = obraOrcItens.length > 0;
  var getAssocItem = function(iid) {
    return associacoes.find(function(a){ return a.mapaId===mapa.id && a.itemMapaId===iid; })||null;
  };
  var getAssocItens = function(iid) {
    return associacoes.filter(function(a){ return a.mapaId===mapa.id && a.itemMapaId===iid; });
  };
  var calcVlOrc = function(assoc) {
    if (!assoc) return null;
    var oi = obraOrcItens.find(function(it){ return it.codigo===assoc.orcItemCodigo; });
    return oi ? (parseFloat(oi.valorUnitario)||0) * (parseFloat(assoc.fator)||1) : null;
  };
  var calcRes = function(item, assoc) {
    if (!assoc) return null;
    var vlo = calcVlOrc(assoc); if (!vlo) return null;
    var res = calcResumo(item, mapa.fornecedores, mapa.precos);
    if (res.vlUnit === null) return null;
    var diff = vlo - res.vlUnit;
    var qt = parseNumBR(item.qt)||0;
    return { diff: diff, pct: (diff/vlo)*100, lucro: diff>=0, total: diff*qt };
  };
  var abrirAssoc = function(item) {
    if (!temOrcamento) return;
    var aes = getAssocItens(item.id);
    setItemAssociando(item);
    setAssocBusca(item.descricao||"");
    var selInicial = {};
    aes.forEach(function(ae) {
      var idx = ae.orcItemIndex != null ? ae.orcItemIndex : obraOrcItens.findIndex(function(it){ return it.codigo===ae.orcItemCodigo; });
      if (idx >= 0) selInicial[idx] = { qt: String(ae.qtCompra||""), fator: String(ae.fator||"1") };
    });
    setAssocSelecionados(selInicial);
  };
  var confirmarAssoc = function() {
    if (!itemAssociando || !onCriarAssociacao) return;
    var indices = Object.keys(assocSelecionados);
    if (indices.length === 0) return;
    var aesExistentes = getAssocItens(itemAssociando.id);
    var idsRemover = aesExistentes.map(function(ae){ return ae.id; });
    var novasAssocs = [];
    indices.forEach(function(idxStr) {
      var idx = parseInt(idxStr, 10);
      var orcItem = obraOrcItens[idx];
      if (!orcItem) return;
      var sel = assocSelecionados[idxStr];
      var fator = parseFloat(sel.fator)||1;
      var qt = parseNumBR(sel.qt)||0;
      if (qt <= 0) return;
      novasAssocs.push({
        id: uid(), mapaId: mapa.id, itemMapaId: itemAssociando.id,
        obraId: mapa.obra, orcItemCodigo: orcItem.codigo,
        orcItemIndex: idx,
        orcItemDesc: orcItem.descricao, fator: fator,
        unidMapa: itemAssociando.unid, unidOrc: orcItem.unidade,
        qtCompra: qt, excedente: 0, justificativa: ""
      });
    });
    if (onSubstituirAssociacoes) onSubstituirAssociacoes(idsRemover, novasAssocs);
    setItemAssociando(null);
  };

  var itens = mapa.itens,
    fornecedores = mapa.fornecedores,
    precos = mapa.precos,
    precosBase = mapa.precosBase || {},
    percentuais = mapa.percentuais || {},
    detalhes = mapa.detalhes || {},
    rodape = mapa.rodape;
  var rodapeResumo = rodape["__resumo__"] || {};
  var T = getTheme(mapa.corTema);
  // filteredItens e itensVisiveis ANTES de totalBruto e bestFornId (que os usam)
  var filteredItens = filter ? itens.filter(function (i) {
    var termo = filter.trim().toUpperCase();
    if (!termo) return true;
    return (i.descricao||'').toUpperCase().includes(termo) ||
           (i.detalhe||'').toUpperCase().includes(termo);
  }) : itens;
  var itensVisiveis = filteredItens.filter(function(i) { return !ocultos.has(i.id); });
  var fornecedoresVisiveis = fornecedores.filter(function(f) { return !fornOcultos.has(f.id) && !f.excluido; });
  // NOVO (v26): cópia só para os IMPRESSOS (PDF, Análise, Dashboard) com o número da coluna na lista completa (numForn).
  // A lista original (fornecedoresVisiveis) continua igual para todo o resto da tela.
  var fornecedoresVisiveisNum = fornecedoresVisiveis.map(function(f) { return Object.assign({}, f, { numForn: fornecedores.indexOf(f) + 1 }); });
  var itensAtivos = itensVisiveis.filter(function(i) { return !i.excluido; });
  // FIX (implementação alinhada com layout aprovado pelo Claudio): mapas da MESMA obra que o
  // mapa aberto agora, disponíveis para trazer itens ao pedido em andamento — nunca de outra
  // obra, por segurança. Recalculado a cada render (lista pequena, sem custo perceptível),
  // seguindo o mesmo padrão já usado para "itensAtivos" logo acima.
  var mapasDaMesmaObra = (mapas||[]).filter(function(m){ return m && m.id !== mapa.id && (m.obra||'') === (mapa.obra||''); });
  // Lista combinada: itens do mapa aberto agora + itens dos mapas adicionados à seleção (se
  // houver). Cada item ganha 2 campos novos (_mapaOrigemId, _mapaOrigemNumero) que não existiam
  // antes — são só informativos, não interferem em nenhum campo já usado pelo resto do sistema.
  // Quando "mapasAdicionaisPO" está vazio (o caso mais comum, um só mapa), esta lista é
  // idêntica a "itensAtivos" — o fluxo de um único mapa continua funcionando exatamente igual.
  // Almoxarifado: quantidade ATIVA (sem estornos) já atendida por retirada/transferência de cada
  // item. Só leitura de mapa.almox — campo derivado, nunca gravado no pedido (o pedido salva os
  // campos um a um). Item sem almox => 0 => comportamento idêntico ao anterior.
  var _qtAlmoxDe = function(m, it){
    return almoxSomaAtivas(((m && m.almox) || {})[it.id]);
  };
  var itensCombinadosPO = itensAtivos.map(function(it){
    return Object.assign({}, it, { _mapaOrigemId: mapa.id, _mapaOrigemNumero: mapa.numero, _qtAlmox: _qtAlmoxDe(mapa, it) });
  });
  mapasAdicionaisPO.forEach(function(mapaId){
    var m = (mapas||[]).find(function(mm){ return mm && mm.id === mapaId; });
    if (!m) return;
    (m.itens||[]).filter(function(it){ return !it.excluido; }).forEach(function(it){
      itensCombinadosPO.push(Object.assign({}, it, { _mapaOrigemId: m.id, _mapaOrigemNumero: m.numero, _qtAlmox: _qtAlmoxDe(m, it) }));
    });
  });
  // NOVO (09/10/2026 — itens esquecidos): o mapa ABERTO entra na lista com os dados ao vivo (não a cópia
  // salva); cada item trazido na edição é resolvido de novo a cada tela (descrição, quantidade, preço e
  // almoxarifado sempre atuais). Sem item novo, "itensEdicaoComNovos" é idêntico ao que a edição sempre usou.
  var mapasComAberto = (mapas||[]).map(function(m){ return (m && mapa && m.id === mapa.id) ? mapa : m; });
  var novosEdicao = (itensNovosEdicao||[]).map(function(r){
    var m = mapasComAberto.find(function(mm){ return mm && mm.id === r.mapaId; });
    var it = m ? (m.itens||[]).find(function(i){ return i.id === r.id; }) : null;
    return it ? { item: it, mapa: m } : null;
  }).filter(Boolean);
  var novosEdicaoPorId = {};
  novosEdicao.forEach(function(x){ novosEdicaoPorId[x.item.id] = x; });
  var itensEdicaoComNovos = ((mapa && mapa.itens)||[]).map(function(it){ return Object.assign({}, it, { _qtAlmox: _qtAlmoxDe(mapa, it) }); });
  novosEdicao.forEach(function(x){
    if (!itensEdicaoComNovos.some(function(i){ return i.id === x.item.id; })) {
      itensEdicaoComNovos.push(Object.assign({}, x.item, { _mapaOrigemId: x.mapa.id, _mapaOrigemNumero: x.mapa.numero, _qtAlmox: _qtAlmoxDe(x.mapa, x.item) }));
    }
  });
  // ── V4 CSS — Mapa de itens totalmente atendidos por pedidos ───────────────
  var itensAtendidosMap = {};
  // Usa mapa.itens (lista completa) em vez de itensAtivos (filtra ocultos/excluídos)
  var _itensParaAtend = (mapa && mapa.itens)||[];
  _itensParaAtend.forEach(function(item){
    var qtTotal = parseNumBR(item.qt)||0;
    var qtPedida = 0;
    var pedidosVinculados = [];
    // FIX (mesma causa raiz já corrigida em ModalPedidoStep1 — achado ao testar mais um
    // cenário da função de pedido multi-mapa): antes disso, só contava pedidos cujo mapa
    // ÂNCORA era exatamente este mapa aberto agora. Se um item deste mapa foi incluído num
    // pedido criado a partir de OUTRO mapa (a função nova permite isso), o "cadeado" de item
    // atendido nunca aparecia aqui, mesmo o item já tendo sido pedido de verdade. Como
    // "item.id" já é globalmente único, basta procurar por ele — sem precisar também bater o
    // mapa_id do pedido.
    (pedidos||[]).filter(function(po){ return po.status!=='cancelado'; }).forEach(function(po){
      var it = (po.itens||[]).find(function(i){ return i.item_id===item.id; });
      if(it){
        qtPedida += Number(it.qt_pedida)||0;
        pedidosVinculados.push({ num:'PO-'+String(po.numero).padStart(3,'0'), forn:po.fornecedor_nome, qt:it.qt_pedida, status:po.status });
      }
    });
    // Almoxarifado (retiradas NÃO estornadas) conta para o "atendido" junto com os pedidos, mas
    // qtPedida continua sendo SÓ pedidos (é o que a tela Pedidos e o PDF dela enxergam).
    var _almoxAtivas = (((mapa && mapa.almox) || {})[item.id] || []).filter(function (r) { return r && !r.estornado; });
    var qtAlmox = almoxSomaAtivas(_almoxAtivas);
    itensAtendidosMap[item.id] = {
      atendido: qtTotal > 0 && (qtPedida + qtAlmox) >= qtTotal,
      qtTotal: qtTotal,
      qtPedida: qtPedida,
      qtAlmox: qtAlmox,
      almox: _almoxAtivas,
      pedidos: pedidosVinculados
    };
  });
  // ─────────────────────────────────────────────────────────────────────────
  // NOVO (09/10/2026 — atendimento no Resumo): o Resumo (VL. TOTAL de cada item, TOTAL e VALOR
  // LÍQUIDO) passa a descontar o que já foi atendido (pedidos + almoxarifado) quando a visão é
  // "A comprar": falta × menor preço. Usa os MESMOS números do selo PEDIDO/ALMOX/FALTA
  // (itensAtendidosMap, acima) e a mesma função do PDF (qtBaseDe, arquivo 1) — por isso tela e
  // PDF não divergem. Nada disto é gravado: cancelou pedido / estornou almoxarifado, o valor volta.
  var temAtendTela = itensAtivos.some(function (it) { return atendTemAtend(itensAtendidosMap[it.id]); });
  var modoComprarTela = temAtendTela && modoAtend === 'comprar';
  var mapaAtendTela = temAtendTela ? { modo: modoComprarTela ? 'comprar' : 'solicitado', porItem: itensAtendidosMap } : undefined;
  // item riscado (✂) fica fora da conta, como sempre: usa a Qt. cheia (só aparece riscado)
  var qtBaseTela = function (item) { return item.excluido ? undefined : qtBaseDe({ _atend: mapaAtendTela }, item); };
  var _totZeroOkTela = modoComprarTela && itensAtivos.some(function (it) { return calcResumo(it, fornecedoresVisiveis, precos).vlUnit !== null; });
  var fmtTotalResumo = function (v) { return v > 0 || (v === 0 && _totZeroOkTela) ? fmtMoney(v) : "—"; };
  // legenda pequena sob o VL. TOTAL do item: "falta 5 × 6,97" (ou "100% atendido")
  var legendaFaltaTela = function (item, r) {
    if (!modoComprarTela || item.excluido || r.vlUnit === null) return null;
    var sA = itensAtendidosMap[item.id];
    if (!atendTemAtend(sA)) return null;
    var f = atendFalta(sA);
    return /*#__PURE__*/React.createElement("div", {
      "data-resumo-falta": f > 0 ? "1" : "0",
      style: { fontSize: 9, fontWeight: 400, color: f > 0 ? "#6b7a99" : "#186818", marginTop: 2, whiteSpace: "nowrap" }
    }, f > 0 ? "falta " + fmtQtdSaldo(f) + " \u00d7 " + fmtMoney(r.vlUnit) : "100% atendido");
  };
  // interruptor (mesma ideia do "Ver Pedidos"): só quando existe atendimento no mapa
  var interruptorAtend = !temAtendTela ? null : /*#__PURE__*/React.createElement("span", {
    "data-atend-seg": "1",
    title: "Muda só o valor do RESUMO (VL. TOTAL, TOTAL e VALOR L\u00cdQUIDO). Colunas dos fornecedores, OR\u00c7AMENTO, Dashboard e An\u00e1lise continuam na cota\u00e7\u00e3o cheia.",
    style: { display: "inline-flex", marginTop: 4, borderRadius: 5, overflow: "hidden", border: "1px solid rgba(255,255,255,0.55)" }
  }, [{ k: "comprar", t: "\uD83D\uDED2 A comprar (falta)" }, { k: "solicitado", t: "\uD83D\uDCCB Solicitado (cheio)" }].map(function (o) {
    var on = modoAtend === o.k;
    return /*#__PURE__*/React.createElement("button", {
      key: o.k, type: "button", "data-atend-modo": o.k, "aria-pressed": on ? "true" : "false",
      onClick: function (e) { e.stopPropagation(); setModoAtend(o.k); },
      style: { border: "none", cursor: "pointer", fontSize: 10, fontWeight: 700, padding: "3px 8px", whiteSpace: "nowrap", fontFamily: "inherit",
        background: on ? "#fff" : "transparent", color: on ? "#1a3a6a" : "#fff" }
    }, o.t);
  }));
  var totalBruto = function totalBruto(fid) {
    return itensAtivos.reduce(function (acc, item) {
      var v = parseMoney(precos["".concat(item.id, "_").concat(fid)]);
      var qt = parseNumBR(item.qt);
      return acc + (v !== null && !isNaN(qt) && qt > 0 ? v * qt : 0);
    }, 0);
  };
  var calcVL = function calcVL(fid) {
    var r = rodape[fid] || {};
    return totalBruto(fid) - Math.max(0, parseMoney(r.desconto) || 0) + Math.max(0, parseMoney(r.impostos) || 0) + Math.max(0, parseMoney(r.frete) || 0) + Math.max(0, parseMoney(r.outros) || 0); // FIX: protege contra valor negativo digitado por engano, que inverteria a conta
  };
  var bestFornId = function () {
    var minVal = null,
      minId = null;
    fornecedoresVisiveis.forEach(function (f) {
      var vl = calcVL(f.id);
      if (vl > 0 && (minVal === null || vl < minVal)) {
        minVal = vl;
        minId = f.id;
      }
    });
    return minId;
  }();
  var resumoTotal = itensAtivos.reduce(function (acc, item) {
    var r = calcResumo(item, fornecedoresVisiveis, precos, qtBaseTela(item));
    return acc + (r.vlTotal || 0);
  }, 0);
  var calcVLResumo = function calcVLResumo() {
    return resumoTotal - Math.max(0, parseMoney(rodapeResumo.desconto) || 0) + Math.max(0, parseMoney(rodapeResumo.impostos) || 0) + Math.max(0, parseMoney(rodapeResumo.frete) || 0) + Math.max(0, parseMoney(rodapeResumo.outros) || 0); // FIX: protege contra valor negativo digitado por engano, que inverteria a conta
  };
  // FIX 5: usar "fornecedores" (lista completa) na TELA, não "fornecedoresVisiveis" (filtrada).
  // Antes, ocultar um fornecedor (clicando no "olho") o removia por completo das colunas
  // renderizadas — junto com o próprio botão de reverter, sem nenhuma forma de trazê-lo de volta
  // a não ser saindo e voltando ao mapa. Agora a coluna nunca desaparece, só fica esmaecida
  // (opacity já tratada mais abaixo) — clicar de novo no mesmo botão reverte normalmente.
  // O PDF gerado a partir desta tela (mapaVis, mais abaixo) continua usando fornecedoresVisiveis
  // e por isso continua excluindo corretamente os fornecedores ocultos do relatório — sem mudança.
  var chunks = [];
  for (var i = 0; i < fornecedores.length; i += CHUNK_SIZE) chunks.push(fornecedores.slice(i, i + CHUNK_SIZE));
  if (chunks.length === 0) chunks.push([]);
  // NOVO (v26 — pedido do Claudio, 01/12/2026: numerar os fornecedores como os itens): o número do fornecedor é a
  // POSIÇÃO dele na lista COMPLETA do mapa + 1. Nada é gravado (é calculado na hora), então mapas antigos, duplicados
  // e backups já saem numerados. Ocultar (👁 ou "Ocultar Colunas") NÃO renumera; excluir renumera, como nos itens.
  var fornNumDe = function (id) { for (var q = 0; q < fornecedores.length; q++) if (fornecedores[q].id === id) return q + 1; return null; };
  var RODAPE_ROWS = [{
    key: "desconto",
    label: "DESCONTO",
    money: true
  }, {
    key: "impostos",
    label: "IMPOSTOS",
    money: true
  }, {
    key: "frete",
    label: "FRETE",
    money: true
  }, {
    key: "outros",
    label: "OUTROS",
    money: true
  }, {
    key: "valorLiquido",
    label: "VALOR LÍQUIDO",
    computed: true
  }, {
    key: "condicoesPagamento",
    label: "CONDIÇÕES DE PAGAMENTO",
    maxLen: 200,
    formaPagamento: true // flag especial: mostra sugestões vindas do cadastro do fornecedor (ver loop de renderização abaixo)
  }, {
    key: "contato",
    label: "CONTATO",
    maxLen: 1000,
    mostrarVendedorSugestoes: true // FIX (pedido do Claudio — vários vendedores por fornecedor): mostra os vendedores cadastrados como sugestão, igual à linha de condições de pagamento
  }, {
    key: "observacao",
    label: "OBSERVAÇÕES",
    maxLen: 2000
  }];
  var thC = _objectSpread(_objectSpread({}, SC.th), {}, {
    background: T.hdr,
    color: "#fff"
  });
  var thS = _objectSpread(_objectSpread({}, SC.th), {}, {
    background: T.sub,
    color: "#333"
  });
   var calcResMulti = function(item, aes, orcItens) {
     if (!aes || aes.length === 0) return null;
     var orcList = orcItens || obraOrcItens;
     var res = calcResumo(item, fornecedoresVisiveis, mapa.precos);
     if (res.vlUnit === null) return null;
     var qtItem = parseNumBR(item.qt)||0;
     if (qtItem <= 0) return null;
     // CORRECAO: usa qtItem x fator (igual ao PDF)
     // CORRECAO 2: busca por CODIGO (igual ao PDF) — mais confiavel que indice
     // quando o orcamento e reimportado, o indice fica desatualizado mas o codigo nao
     // FIX: faltava aqui o mesmo ajuste que o PDF (gerarRelatorioOrcamento) já fazia —
     // usar o MENOR valor entre a quantidade de compra salva no momento da associação
     // e a quantidade ATUAL do item no mapa (que pode ter mudado depois), e multiplicar
     // pelo fator de conversão de unidade. Sem isso, editar a quantidade do item DEPOIS
     // de associar ao orçamento fazia a tela mostrar um resultado bem diferente do PDF
     // (a mesma raiz do bug histórico documentado de "lucro várias vezes maior").
     var vlOrcTotal = aes.reduce(function(ac,a){
       // Lookup robusto para todos os casos:
       // 1) index válido E código confere → usa index (distingue itens com mesmo código)
       // 2) código não confere no index → busca por código (orçamento reimportado)
       var oi = null;
       var idx = a.orcItemIndex;
       if (idx != null && idx >= 0 && idx < orcList.length) {
         var byIdx = orcList[idx];
         if (byIdx && byIdx.codigo === a.orcItemCodigo) oi = byIdx;
       }
       if (!oi) oi = orcList.find(function(it){ return it.codigo===a.orcItemCodigo; });
       if (!oi) return ac;
       var qtSalva = parseNumBR(a.qtCompra) || 0;
       var fator = parseFloat(a.fator) || 1;
       var qtAtual = (qtSalva > 0 && qtSalva < qtItem) ? qtSalva : (qtItem || qtSalva);
       return ac + (parseFloat(oi.valorUnitario||oi.vl_unitario)||0) * qtAtual * fator;
     }, 0);
     if (vlOrcTotal <= 0) return null;
     var vlCotadoTotal = (res.vlUnit||0) * qtItem;
     var resultado = vlOrcTotal - vlCotadoTotal;
     var vloMedio = vlOrcTotal / qtItem;
     var diff = vloMedio - res.vlUnit;
     return { diff: diff, pct: (diff/vloMedio)*100, lucro: resultado>=0, total: resultado, vloMedio: vloMedio };
   };
  var renderChunk = function renderChunk(chunk, ci) {
    var hiddenCols = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
    var isFirst = ci === 0,
      isLast = ci === chunks.length - 1;
    var showResumo = isFirst && !hiddenCols.resumo;
    var showOrcamento = temOrcamento && isFirst && !hiddenCols.orcamento;
    var visibleChunk = chunk.filter(function (f) {
      return !hiddenCols[f.id];
    });
    var emptyChunk = visibleChunk.length === 0;
    return /*#__PURE__*/React.createElement("div", {
      key: ci,
      "data-chunk": ci,
      style: {
        marginBottom: 24
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        background: T.hdr,
        padding: "8px 14px",
        borderRadius: "6px 6px 0 0",
        display: "flex",
        alignItems: "center",
        gap: 16,
        flexWrap: "wrap"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontFamily: "'Syne',sans-serif",
        fontWeight: 800,
        fontSize: 14,
        color: "#fff",
        whiteSpace: "nowrap"
      }
    }, "MAPA DE COTA\xC7\xC3O"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: "rgba(255,255,255,0.9)",
        fontWeight: 700,
        whiteSpace: "nowrap",
        borderLeft: "1px solid rgba(255,255,255,0.3)",
        paddingLeft: 14
      }
    }, "MP N\xBA: ", mapa.numero || 1), mapa.obra && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: "rgba(255,255,255,0.9)",
        fontWeight: 600,
        flex: 1,
        borderLeft: "1px solid rgba(255,255,255,0.3)",
        paddingLeft: 14,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap"
      }
    }, "OBRA: ", mapa.obra), mapa.responsavel && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 10,
        color: "rgba(255,255,255,0.75)",
        borderLeft: "1px solid rgba(255,255,255,0.3)",
        paddingLeft: 14,
        whiteSpace: "nowrap"
      }
    }, "RESP.: ", mapa.responsavel), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 1,
        alignItems: "flex-end",
        marginLeft: "auto",
        borderLeft: "1px solid rgba(255,255,255,0.3)",
        paddingLeft: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: { fontSize: 9.5, color: "rgba(255,255,255,0.65)", whiteSpace: "nowrap" }
    }, "CRIADO EM ", /*#__PURE__*/React.createElement("span", { style: { color: "#fff", fontWeight: 600 } },
      fmtDate(dataCriacaoMapaValida), " ", fmtHora(dataCriacaoMapaValida))
    ), /*#__PURE__*/React.createElement("div", {
      style: { fontSize: 9.5, color: "rgba(255,255,255,0.65)", whiteSpace: "nowrap" }
    }, "VISUALIZADO EM ", /*#__PURE__*/React.createElement("span", { style: { color: "#fff", fontWeight: 600 } },
      fmtDate(clock), " ", fmtHora(clock))
    ))),
    /*#__PURE__*/React.createElement("div", {
      className: "scroll-mirror"
    }, /*#__PURE__*/React.createElement("div", {className:"scroll-mirror-inner"})),
    /*#__PURE__*/React.createElement("div", {
      style: SC.tableScroll
    }, /*#__PURE__*/(function() {
      // FIX: colunas com largura travada (colgroup + table-layout:fixed) para que a largura de
      // cada fornecedor seja sempre a mesma, independente do bloco (com ou sem ORÇAMENTO/RESUMO),
      // de quantos fornecedores tem naquele bloco, ou de texto longo em qualquer célula (ex: uma
      // observação grande não deve mais esticar a coluna — só aumenta a altura da linha).
      // FIX 2: a coluna DESCRIÇÃO fica SEM largura fixa no colgroup — ela absorve sozinha o espaço
      // que sobra, para a tabela continuar preenchendo 100% da tela como sempre preencheu, em vez
      // de ficar mais estreita e "flutuar" à esquerda quando o bloco tem menos colunas (bug visto
      // nas páginas sem RESUMO/ORÇAMENTO, onde sobrava um vão vazio à direita).
      // FIX 3: ícones de excluir/ocultar do fornecedor movidos para ACIMA do nome (não do lado),
      // permitindo reduzir a largura da coluna de fornecedor. Ficam ACIMA (não abaixo) de propósito:
      // o dropdown de sugestões do AutocompleteInput sempre abre para BAIXO do campo — colocando os
      // ícones abaixo, o dropdown ficaria sobrepondo eles sempre que alguém buscasse um fornecedor.
      // Testado e confirmado com Puppeteer que colocá-los acima elimina esse risco por completo.
      //
      // FIX 4: TODAS as colunas (incluindo DESCRIÇÃO) têm largura FIXA e explícita — nenhuma fica
      // "auto"/sem valor. Isso impede DESCRIÇÃO de colapsar a zero em zoom alto, e impede que ela
      // (ou o FORNECEDOR) fiquem desproporcionalmente largos quando sobra espaço.
      //
      // FIX 5 (revertido): tentei forçar TODOS os blocos a terem a MESMA largura total (usando uma
      // coluna extra sem conteúdo para "completar" a diferença nos blocos com menos colunas). Isso
      // resolvia a inconsistência de largura total entre blocos, mas criava um problema pior: um
      // vão vazio enorme e visível depois do último fornecedor — relatado como "fica um pedaço
      // enorme após o quarto fornecedor". Tentei então dar a largura NATURAL a cada bloco (sem
      // nada artificial), mas isso trouxe um problema pior: como cada página passou a ter uma
      // largura TOTAL diferente, a coluna de fornecedor da página 2 ficava visualmente alinhada
      // embaixo da coluna RESUMO da página 1 (colunas de páginas diferentes não bateam mais entre
      // si) — relatado como "a última coluna de fornecedor da segunda página está pegando embaixo
      // da coluna resumo da primeira página".
      //
      // Correção final: a largura TOTAL de todas as páginas volta a ser igual (calculada como o
      // maior valor entre todos os blocos do mapa) — isso resolve o alinhamento entre páginas. Mas,
      // em vez de uma coluna vazia separada (fantasma) para completar a diferença nos blocos com
      // menos colunas, é a própria coluna DESCRIÇÃO — que já tem conteúdo real — quem absorve essa
      // diferença. Como ela nunca fica "vazia" (sempre tem a descrição do item dentro), não parece
      // uma caixa quebrada/sobrando — só uma coluna de descrição um pouco mais larga nas páginas
      // com menos colunas de orçamento/resumo. A tabela usa width:"100%" (não um valor fixo
      // calculado) para que TODAS as páginas terminem exatamente na mesma posição horizontal —
      // resolvendo o desalinhamento relatado ("a última coluna da página 2 fica embaixo da coluna
      // RESUMO da página 1"). FORNECEDOR é SEMPRE 140px, em QUALQUER página, sem exceção — isso já
      // foi testado e confirmado repetidamente hoje e não deve variar entre páginas nunca mais.
      // FIX (pedido do Claudio — nomes de fornecedor cortados, ex: "ACREFERRO COMERC...";
      // aprovado por ele um aumento de ~35% depois de ver a comparação lado a lado): largura
      // aumentada de 140 para 190, dando mais espaço pro nome completo aparecer com menos linhas
      // de quebra, sem deixar a tabela excessivamente larga com muitos fornecedores.
      var LARG_FORN_COL = 190;
      var qtdFornAtual = emptyChunk ? 1 : visibleChunk.length;
      var colsFornecedor = emptyChunk
        ? [/*#__PURE__*/React.createElement("col", { key: "colForn_empty", style: { width: LARG_FORN_COL } })]
        : visibleChunk.map(function (f) {
            return /*#__PURE__*/React.createElement("col", { key: "colForn_" + f.id, style: { width: LARG_FORN_COL } });
          });
      var colgroupEl = /*#__PURE__*/React.createElement("colgroup", null,
        /*#__PURE__*/React.createElement("col", { style: { width: 55 } }),
        /*#__PURE__*/React.createElement("col", { style: { width: 46 } }),
        /*#__PURE__*/React.createElement("col", { style: { width: 56 } }),
        /*#__PURE__*/React.createElement("col", { style: { width: 58 } }),
        /*#__PURE__*/React.createElement("col", { style: { minWidth: 200 } }),
        showOrcamento && /*#__PURE__*/React.createElement("col", { key: "colOrc1", style: { width: 125 } }),
        showOrcamento && /*#__PURE__*/React.createElement("col", { key: "colOrc2", style: { width: 125 } }),
        showResumo && /*#__PURE__*/React.createElement("col", { key: "colRes1", style: { width: 95 } }),
        showResumo && /*#__PURE__*/React.createElement("col", { key: "colRes2", style: { width: 95 } }),
        showResumo && /*#__PURE__*/React.createElement("col", { key: "colRes3", style: { width: 155 } }),
        colsFornecedor,
        /*#__PURE__*/React.createElement("col", { style: { width: 30 } })
      );
      return /*#__PURE__*/React.createElement("table", {
      style: _objectSpread(_objectSpread({}, SC.table), {}, { tableLayout: "fixed", width: "100%" })
    }, colgroupEl, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
      rowSpan: 3,
      style: _objectSpread(_objectSpread({}, thC), {}, {
        width: 55, textAlign: "center", fontSize: 9, padding: "4px 2px"
      })
    }, "COMPRA"), /*#__PURE__*/React.createElement("th", {
      rowSpan: 3,
      style: _objectSpread(_objectSpread({}, thC), {}, {
        width: 46,
        textAlign: "center"
      })
    }, "ITEM"), /*#__PURE__*/React.createElement("th", {
      rowSpan: 3,
      style: _objectSpread(_objectSpread({}, thC), {}, {
        width: 56,
        textAlign: "center"
      })
    }, "QT."), /*#__PURE__*/React.createElement("th", {
      rowSpan: 3,
      style: _objectSpread(_objectSpread({}, thC), {}, {
        width: 58,
        textAlign: "center"
      })
    }, "UNID."), /*#__PURE__*/React.createElement("th", {
      style: _objectSpread(_objectSpread({}, thC), {}, {
        minWidth: 180,
        textAlign: "left",
        paddingLeft: 10
      })
    }, "DESCRI\xC7\xC3O"),
    showOrcamento && /*#__PURE__*/React.createElement("th", {
      colSpan: 2,
      style: _objectSpread(_objectSpread({}, thC), {}, { textAlign:"center", background: orcOculto ? "#999" : "#b87800", borderLeft:"2px solid rgba(255,255,255,0.3)", borderRight:"2px solid rgba(255,255,255,0.3)", opacity: orcOculto ? 0.45 : 1 })
    }, /*#__PURE__*/React.createElement("div", {
      style: { display:"flex", alignItems:"center", justifyContent:"center", gap:6 }
    }, "OR\xC7AMENTO",
      /*#__PURE__*/React.createElement("span", {
        onClick: function(e){ e.stopPropagation(); setOrcOculto(function(v){ return !v; }); },
        title: orcOculto ? "Mostrar coluna OR\u00c7AMENTO" : "Ocultar coluna OR\u00c7AMENTO",
        style: { cursor:"pointer", fontSize:13, userSelect:"none", marginLeft:2, display:"inline-flex", alignItems:"center" }
      }, orcOculto ? "\uD83D\uDEAB" : "\uD83D\uDC41")
    )),
    showResumo && /*#__PURE__*/React.createElement("th", {
      colSpan: 3,
      style: _objectSpread(_objectSpread({}, thC), {}, {
        textAlign: "center",
        borderLeft: "2px solid rgba(255,255,255,0.25)",
        borderRight: "2px solid rgba(255,255,255,0.25)"
      })
    }, "RESUMO", interruptorAtend ? /*#__PURE__*/React.createElement("div", null, interruptorAtend) : null), /*#__PURE__*/React.createElement("th", {
      colSpan: emptyChunk ? 1 : visibleChunk.length,
      style: _objectSpread(_objectSpread({}, thC), {}, {
        textAlign: "center",
        borderLeft: "2px solid rgba(255,255,255,0.25)"
      })
    }, "FORNECEDORES"), /*#__PURE__*/React.createElement("th", {
      style: _objectSpread(_objectSpread({}, SC.th), {}, {
        background: "#d0d4e0",
        width: 30
      })
    })), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
      style: _objectSpread(_objectSpread({}, thS), {}, {
        padding: "3px 7px"
      })
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 4
      }
    }, /*#__PURE__*/React.createElement(IcoSearch, null), /*#__PURE__*/React.createElement("input", {
      value: filter,
      onChange: function onChange(e) {
        return setFilter(e.target.value);
      },
      placeholder: "FILTRO...",
      style: {
        border: "none",
        background: "transparent",
        fontSize: 11,
        fontFamily: "inherit",
        textTransform: "uppercase",
        outline: "none",
        width: "100%",
        color: "#444"
      }
    }))),
    showOrcamento && /*#__PURE__*/React.createElement("th", { style:{background:orcOculto?"#aaa":"#d48800",color:"#fff",padding:"5px 8px",fontSize:10,fontWeight:600,textAlign:"center",borderLeft:"2px solid rgba(255,255,255,0.2)",opacity:orcOculto?0.45:1,textDecoration:orcOculto?"line-through":"none"} }, "VL. OR\xC7ADO"),
    showOrcamento && /*#__PURE__*/React.createElement("th", { style:{background:orcOculto?"#aaa":"#d48800",color:"#fff",padding:"5px 8px",fontSize:10,fontWeight:600,textAlign:"center",borderRight:"2px solid rgba(255,255,255,0.2)",opacity:orcOculto?0.45:1,textDecoration:orcOculto?"line-through":"none"} }, "RESULTADO"),
    showResumo && /*#__PURE__*/React.createElement("th", {
      colSpan: 3,
      style: _objectSpread(_objectSpread({}, thS), {}, {
        textAlign: "center",
        fontWeight: 700,
        borderLeft: "2px solid rgba(0,0,0,0.08)",
        borderRight: "2px solid rgba(0,0,0,0.08)"
      })
    }, "FORNECEDOR SELECIONADO"), visibleChunk.map(function (f) {
      var numIcons = React.createElement("span", { style: { marginRight: "auto", background: "rgba(255,255,255,.2)", borderRadius: 3, padding: "3px 6px", font: "800 10px/1 system-ui,sans-serif", letterSpacing: ".6px", whiteSpace: "nowrap" } }, "FORN. " + fornNumDe(f.id));
      return /*#__PURE__*/React.createElement("th", {
        key: f.id,
        style: _objectSpread(_objectSpread({}, thC), {}, {
          padding: "4px 6px",
          borderLeft: "1px solid rgba(255,255,255,0.2)",
          opacity: (fornOcultos.has(f.id) || f.excluido) ? 0.45 : 1
        })
      }, /*#__PURE__*/React.createElement("div", {
        style: { display: "flex", flexDirection: "column", alignItems: "stretch", gap: 4 }
      },
      // FIX (pedido do Claudio — ícones "flutuando" sozinhos, sem o nome, por um instante ao
      // rolar a tela): antes o nome ficava em cima e os ícones embaixo, empilhados na mesma
      // célula — como ocupavam alturas diferentes, ao rolar, o nome saía de vista primeiro e por
      // um instante só os ícones apareciam, sem contexto. Colocando os dois lado a lado, na MESMA
      // linha, eles sempre entram e saem de vista JUNTOS — o problema deixa de existir, sem
      // precisar de nenhum truque de "grudar no topo" (já tentado 4 vezes antes, sempre com o
      // mesmo efeito colateral: o primeiro item da lista ficava escondido atrás do cabeçalho).
      // FIX 6 (definitivo): nome do fornecedor vem PRIMEIRO (fica em cima, visualmente), e os
      // ícones de excluir/ocultar vêm DEPOIS (ficam embaixo) — exatamente como combinado
      // originalmente. A tentativa anterior de colocar os ícones acima (para evitar que o
      // dropdown de sugestões os cobrisse) foi uma decisão unilateral errada: o combinado sempre
      // foi nome em cima, ícones embaixo, e é isso que fica agora.
      fornEditandoNome.has(f.id) ? /*#__PURE__*/React.createElement(AutocompleteInput, {
        value: f.nome,
        onChange: function onChange(v) {
          return updForn(f.id, "nome", v, true);
        },
        onCommit: function onCommit(v) {
          // FIX: segunda camada de validação (redundante com a de dentro do AutocompleteInput)
          // que causava o mesmo problema real de dados perdidos — se a lista de fornecedores
          // cadastrados ainda não carregou (array vazio), aceita o valor digitado em vez de
          // rejeitar como se fosse inválido.
          var _fornAindaCarregando = !(cadastros.fornecedores || []).length;
          var fn = _fornAindaCarregando ? v : (v && cadastros.fornecedores.find(function (x) {
            return x.toUpperCase() === v.toUpperCase();
          }));
          updForn(f.id, "nome", fn || "");
          // FIX: se o fornecedor escolhido tiver observação salva, mostra num popup que só
          // fecha quando o usuário clicar em outro lugar da tela.
          if (fn) {
            var obsSalva = (cadastros.fornecedorObs || {})[normalize(fn)];
            if (obsSalva) setObsPopupFornecedor({ nome: fn, texto: obsSalva });
          }
          // FIX (pedido do Claudio): ao escolher um fornecedor com vendedor cadastrado,
          // preenche o campo "Contato" automaticamente — mas só se ele ainda estiver VAZIO
          // neste mapa (nunca sobrescreve algo que o usuário já digitou manualmente aqui).
          // O valor é COPIADO para dentro do mapa neste momento (não fica "ligado" ao
          // cadastro) — editar o vendedor no cadastro depois não muda mapas já preenchidos,
          // só passa a valer para o próximo fornecedor que for preenchido a partir dali.
          // FIX (pedido do Claudio — vários vendedores por fornecedor): com exatamente 1
          // vendedor cadastrado, continua preenchendo sozinho (comportamento de sempre); com
          // mais de 1, NÃO escolhe por conta própria — fica para o usuário escolher no campo
          // Contato (que agora mostra essas opções como sugestão, ver RODAPE_ROWS abaixo).
          if (fn) {
            var listaVendedoresFn = normalizeVendedorLista((cadastros.fornecedorVendedor || {})[normalize(fn)]);
            var contatoAtualNesteMapa = (rodape[f.id] || {}).contato;
            if (listaVendedoresFn.length === 1 && !contatoAtualNesteMapa) {
              setRodape(f.id, "contato", listaVendedoresFn[0]);
            }
          }
          // FIX (pedido do Claudio — nome cortado): ao terminar de editar (Enter, Tab, ou clicar
          // fora), volta pro modo "texto com nome completo" — sem essa linha, o campo de edição
          // ficaria aberto para sempre depois do primeiro clique.
          setFornEditandoNome(function(prev){ var novo = new Set(prev); novo.delete(f.id); return novo; });
        },
        suggestions: cadastros.fornecedores || [],
        strictMatch: true,
        placeholder: "NOME DO FORNECEDOR",
        autoFocus: true,
        inputStyle: {
          width: "100%",
          boxSizing: "border-box",
          textAlign: "center",
          textOverflow: "ellipsis",
          border: "1px solid rgba(255,255,255,0.3)",
          borderRadius: 3,
          background: "rgba(255,255,255,0.15)",
          padding: "3px 4px",
          fontSize: 11,
          fontWeight: 700,
          color: "#fff",
          outline: "none"
        },
        xStyle: {
          width: "100%"
        }
      }) : /*#__PURE__*/React.createElement("div", {
        onClick: function(){ setFornEditandoNome(function(prev){ var novo = new Set(prev); novo.add(f.id); return novo; }); },
        title: (f.nome ? (f.nome + " — ") : "") + "Clique para editar o nome",
        style: {
          maxWidth: "none", boxSizing: "border-box", textAlign: "center", cursor: "pointer", wordBreak: "break-word",
          border: "1px solid rgba(255,255,255,0.3)", borderRadius: 3,
          background: "rgba(255,255,255,0.15)", padding: "3px 6px",
          fontSize: 11, fontWeight: 700, color: "#fff",
          whiteSpace: "normal", overflow: "visible", textOverflow: "clip", lineHeight: 1.25, textDecoration: f.excluido ? "line-through" : "none"
        }
      }, f.nome || "NOME DO FORNECEDOR"),
      /*#__PURE__*/React.createElement("div", {
        style: { display: "flex", gap: 8, alignItems: "center", justifyContent: "center", position: "relative", zIndex: 60, flexShrink: 0 }
      }, numIcons, /*#__PURE__*/React.createElement("button", {
        onClick: function onClick() {
          if (window.confirm("EXCLUIR FORNECEDOR \"" + f.nome + "\"?")) removeForn(f.id);
        },
        style: {
          background: "rgba(255,80,80,0.25)",
          border: "none",
          borderRadius: 3,
          padding: "3px 4px",
          cursor: "pointer",
          color: "#ffaaaa",
          display: "flex",
          flexShrink: 0
        }
      }, /*#__PURE__*/React.createElement(IcoClose, null)),
      /*#__PURE__*/React.createElement("span", {
        onClick: function(){ return toggleFornOculto(f.id); },
        title: fornOcultos.has(f.id) ? "Mostrar fornecedor" : "Ocultar fornecedor",
        style: { cursor:"pointer", fontSize:13, userSelect:"none", display:"inline-flex", alignItems:"center" }
      }, fornOcultos.has(f.id) ? "\uD83D\uDEAB" : "\uD83D\uDC41"),
      // NOVO (pedido do Claudio, 01/12/2026): ✂ cancelar fornecedor — igual à ✂ da linha do item (clica: cancela e fica
      // gravado no mapa; clica de novo (🔒): volta). Não apaga nada e não renumera.
      /*#__PURE__*/React.createElement("span", {
        "data-btn-cancel-forn": f.excluido ? "1" : "0",
        role: "button",
        onClick: function onClick() { return updForn(f.id, "excluido", !f.excluido); },
        title: f.excluido ? "RESTAURAR FORNECEDOR AO MAPA" : "CANCELAR FORNECEDOR (sai da conta e do PDF; clique de novo para voltar)",
        style: { cursor: "pointer", fontSize: 13, userSelect: "none", display: "inline-flex", alignItems: "center", color: f.excluido ? "#fff" : "rgba(255,255,255,.75)", background: f.excluido ? "#c0392b" : "transparent", borderRadius: 3, padding: f.excluido ? "1px 3px" : 0 }
      }, f.excluido ? "\uD83D\uDD12" : "\u2702"),
      // FIX (pedido do Claudio — percentual por insumo): ícone pra aplicar um percentual de uma
      // vez em TODOS os itens deste fornecedor — junto dos ícones que já existiam aqui (excluir,
      // mostrar/ocultar), seguindo o mesmo padrão visual. Agora abre a janela SOMAR / DESCONTAR
      // (ModalPctMassa), no lugar do prompt nativo que só sabia somar.
      /*#__PURE__*/React.createElement("span", {
        onClick: function(){
          var cont = 0;
          (itensAtivos || []).forEach(function (it) { if ((itensAtendidosMap[it.id] || {}).atendido) return; var k = it.id + "_" + f.id; var b = (precosBase && precosBase[k] !== undefined) ? precosBase[k] : precos[k]; if (parseMoney(b) !== null) cont++; });
          setPctMassa({ fid: f.id, nome: f.nome, comPreco: cont, total: (itensAtivos || []).length });
        },
        title: "Somar ou descontar um percentual em todos os itens deste fornecedor",
        style: { cursor:"pointer", fontSize:11, userSelect:"none", display:"inline-flex", alignItems:"center", background:"rgba(255,255,255,0.2)", borderRadius:3, padding:"2px 4px", fontWeight:700 }
      }, "%"))));
    }), emptyChunk && /*#__PURE__*/React.createElement("th", {
      style: _objectSpread(_objectSpread({}, thC), {}, {
        borderLeft: "2px solid rgba(255,255,255,0.2)",
        color: "rgba(255,255,255,0.4)",
        textAlign: "center",
        fontSize: 11
      })
    }, "\u2014"), /*#__PURE__*/React.createElement("th", {
      style: _objectSpread(_objectSpread({}, SC.th), {}, {
        background: "#d0d4e0"
      })
    }, /*#__PURE__*/React.createElement("button", {
      onClick: addForn,
      style: {
        background: T.hdr,
        border: "none",
        borderRadius: 5,
        padding: "5px 7px",
        cursor: "pointer",
        color: "#fff",
        display: "flex"
      }
    }, /*#__PURE__*/React.createElement(IcoPlus, {
      w: 14
    })))), /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
      style: _objectSpread({}, thS)
    }),
    showOrcamento && /*#__PURE__*/React.createElement("th", { style:{background:orcOculto?"#ccc":"#eca820",color:orcOculto?"#999":"#6a3800",padding:"4px 8px",fontSize:10,textAlign:"center",borderLeft:"2px solid rgba(0,0,0,0.1)",opacity:orcOculto?0.45:1,textDecoration:orcOculto?"line-through":"none"} }, "por UNID. compra"),
    showOrcamento && /*#__PURE__*/React.createElement("th", { style:{background:orcOculto?"#ccc":"#eca820",color:orcOculto?"#999":"#6a3800",padding:"4px 8px",fontSize:10,textAlign:"center",borderRight:"2px solid rgba(0,0,0,0.1)",opacity:orcOculto?0.45:1,textDecoration:orcOculto?"line-through":"none"} }, "vs. melhor pre\xe7o"),
    showResumo && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("th", {
      style: _objectSpread(_objectSpread({}, thS), {}, {
        textAlign: "right",
        borderLeft: "2px solid rgba(0,0,0,0.08)",
        fontSize: 10
      })
    }, "VL. UNIT."), /*#__PURE__*/React.createElement("th", {
      style: _objectSpread(_objectSpread({}, thS), {}, {
        textAlign: "right",
        fontSize: 10
      })
    }, "VL. TOTAL"), /*#__PURE__*/React.createElement("th", {
      style: _objectSpread(_objectSpread({}, thS), {}, {
        fontSize: 10
      })
    }, "FORNECEDOR")), visibleChunk.map(function (f, fi) {
      return /*#__PURE__*/React.createElement("th", {
        key: "".concat(f.id, "l"),
        style: _objectSpread(_objectSpread({}, thS), {}, {
          textAlign: "center",
          borderLeft: fi === 0 ? "2px solid rgba(255,255,255,0.2)" : "1px solid rgba(0,0,0,0.1)",
          fontSize: 10,
          padding: "4px 6px"
        })
      }, /*#__PURE__*/React.createElement("div", {style:{display:"flex",flexDirection:"column",alignItems:"center",gap:3}},
        /*#__PURE__*/React.createElement("span", {style:{fontSize:10}}, "VL. UNIT.")
      ));
    }), emptyChunk && /*#__PURE__*/React.createElement("th", {
      style: _objectSpread(_objectSpread({}, thS), {}, {
        borderLeft: "2px solid rgba(0,0,0,0.1)"
      })
    }), /*#__PURE__*/React.createElement("th", {
      style: _objectSpread(_objectSpread({}, SC.th), {}, {
        background: "#d0d4e0"
      })
    }))), /*#__PURE__*/React.createElement("tbody", null, filteredItens.length === 0 && /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
      colSpan: 5 + (showOrcamento ? 2 : 0) + (showResumo ? 3 : 0) + (emptyChunk ? 1 : visibleChunk.length) + 1 + 1,
      style: {
        textAlign: "center",
        padding: 28,
        color: "#aaa",
        fontSize: 12
      }
    }, "NENHUM ITEM \u2014 CLIQUE EM \"+ ADICIONAR ITEM\"")), filteredItens.map(function (item, idx) {
      var resumo = calcResumo(item, fornecedoresVisiveis, precos, qtBaseTela(item));
      var _allPrices = [];
      fornecedoresVisiveis.forEach(function(f) { var _v = parseMoney(precos[item.id + "_" + f.id]); if (_v !== null && _v > 0) _allPrices.push(_v); });
      var _sortedUniq = _allPrices.filter(function(v, i, arr) { return arr.indexOf(v) === i; }).sort(function(a, b) { return a - b; });
      var _rank2Price = _sortedUniq.length > 1 ? _sortedUniq[1] : null;
      var _rank3Price = _sortedUniq.length > 2 ? _sortedUniq[2] : null;
      var bg = idx % 2 === 0 ? "#fff" : "#f7f9fc";
      var _isOculto = ocultos.has(item.id);
      var _isExcluido = !!item.excluido;
      var _dadosAtend = itensAtendidosMap[item.id]||{};
      var _isAtendido = !!_dadosAtend.atendido;
      var _tooltipTitle = _isAtendido
        ? '\uD83D\uDD12 TOTALMENTE ATENDIDO\n' + (_dadosAtend.pedidos||[]).map(function(p){ return p.num+' \u00B7 '+p.forn+' \u00B7 '+p.qt+' un ('+p.status+')'; }).concat((_dadosAtend.almox||[]).map(function(r){ return 'ALMOXARIFADO \u00B7 '+fmtQtdSaldo(r.qt)+' un \u00B7 '+fmtDataAlmox(r.data)+(r.por?' \u00B7 '+r.por:''); })).join('\n')
        : '';
      // Handlers para células estáticas (long press tablet + hover desktop)
      var _cellProps = _isAtendido ? {
        title: _tooltipTitle,
        onTouchStart: function(e){
          clearTimeout(window._poLockTimer);
          window._poLockStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          window._poLockTimer = setTimeout(function(){ setTooltipItemId(item.id); }, 800);
        },
        onTouchEnd: function(){ clearTimeout(window._poLockTimer); },
        onTouchMove: function(e){
          // Tolerar micro-movimentos (< 10px) sem cancelar
          if (!window._poLockStart) return;
          var dx = e.touches[0].clientX - window._poLockStart.x;
          var dy = e.touches[0].clientY - window._poLockStart.y;
          if (Math.sqrt(dx*dx+dy*dy) > 10) clearTimeout(window._poLockTimer);
        },
        style: { padding:'6px 8px', background:'#d4edda', color:'#555', cursor:'help', userSelect:'none', fontSize:11, textAlign:'center' }
      } : null;
      return /*#__PURE__*/React.createElement("tr", {
        key: item.id,
        style: {
          background: _isAtendido ? '#e8f5e9' : (_isExcluido ? "#fff5f5" : bg),
          opacity: _isOculto ? 0.35 : (_isExcluido ? 0.55 : 1),
          textDecoration: (_isOculto || _isExcluido) ? "line-through" : "none",
          position: 'relative'
        }
      }, /*#__PURE__*/React.createElement("td", {
        style: _objectSpread(_objectSpread({}, SC.td), {}, {
          textAlign: "center", padding: "4px 2px",
          borderLeft: item.comprado ? "3px solid #186818" : "3px solid transparent",
          background: item.comprado ? "#f0fff4" : "transparent"
        })
      }, /*#__PURE__*/React.createElement("input", {
        type: "checkbox", checked: !!item.comprado,
        onChange: function(e){ return updItem(item.id, "comprado", e.target.checked); },
        style: { width:15, height:15, cursor:"pointer", accentColor:"#2a5298" },
        title: item.comprado ? "Compra efetivada" : "Marcar como compra"
      }), /*#__PURE__*/React.createElement("span", {
        onClick: function(){ return toggleOculto(item.id); },
        title: _isOculto ? "Clique para mostrar este item" : "Clique para ocultar este item",
        style: { cursor:"pointer", fontSize:13, marginLeft:4, userSelect:"none", display:"block" }
      }, _isOculto ? "\uD83D\uDEAB" : "\uD83D\uDC41"),
      /*#__PURE__*/React.createElement("span", {
        onClick: function(){ return toggleExcluido(item.id); },
        title: _isExcluido ? "Restaurar item ao mapa" : "Excluir permanentemente do mapa",
        style: { cursor:"pointer", fontSize:13, marginLeft:2, userSelect:"none", display:"block", color: _isExcluido ? "#c0392b" : "#bbb" }
      }, _isExcluido ? "\uD83D\uDD12" : "\u2702"),
      /*#__PURE__*/React.createElement("span", {
        "data-btn-almox": "1",
        // Item excluído (✂): continua abrindo a janela de um item (como antes), porque ele não
        // aparece na lista do lote; assim o histórico/estorno dele segue acessível.
        onClick: function(){ if (_isExcluido) setAlmoxItemId(item.id); else setAlmoxLote({ foco: item.id }); },
        title: "Atendimento do item (pedido + almoxarifado)",
        style: { cursor:"pointer", fontSize:13, marginLeft:2, userSelect:"none", display:"block", opacity: (_dadosAtend.qtAlmox>0) ? 1 : 0.45 }
      }, "\uD83D\uDCE6")), /*#__PURE__*/React.createElement("td", {
        style: _objectSpread(_objectSpread({}, SC.td), {}, {
          textAlign: "center",
          color: "#666",
          fontSize: 11
        })
      }, item.num), _isAtendido
        ? /*#__PURE__*/React.createElement("td", Object.assign({}, _cellProps, { style: Object.assign({}, _cellProps.style, {textAlign:'center'}) }), item.qt)
        : /*#__PURE__*/React.createElement(EC, {
        value: item.qt,
        onChange: function onChange(v) {
          return updItem(item.id, "qt", v.replace(/[^0-9.,]/g, ""));
        },
        placeholder: "0",
        align: "center",
        tdSt: SC.td,
        numericOnly: true,
        guardEdit: true,
        // NOVO (06/10/2026 — saldo parcial): só aparece se há pedido E ainda sobra saldo. Sem
        // pedido (qtPedida 0) ou 100% atendido (esse caso nem chega aqui, usa o ramo travado acima)
        // o valor é undefined e o EC renderiza exatamente como antes.
        extra: (!_isExcluido && _dadosAtend.qtTotal > 0 && ((_dadosAtend.qtPedida||0) + (_dadosAtend.qtAlmox||0)) > 0 && ((_dadosAtend.qtPedida||0) + (_dadosAtend.qtAlmox||0)) < _dadosAtend.qtTotal)
          ? React.createElement(SaldoParcialSelo, {
            qtTotal: _dadosAtend.qtTotal, qtPedida: _dadosAtend.qtPedida, qtAlmox: _dadosAtend.qtAlmox, almox: _dadosAtend.almox, unid: item.unid, pedidos: _dadosAtend.pedidos,
            onLongPress: function(){ setTooltipItemId(item.id); }
          })
          : undefined
      }), _isAtendido
        ? /*#__PURE__*/React.createElement("td", Object.assign({}, _cellProps, { style: Object.assign({}, _cellProps.style, {textAlign:'center'}) }), item.unid)
        : /*#__PURE__*/React.createElement(EC, {
        value: item.unid,
        onChange: function onChange(v) {
          // FIX: mesma proteção contra cadastros ainda carregando - ver comentário completo
          // junto ao campo Fornecedor, acima.
          var _unidAindaCarregando = !(cadastros.unidades || []).length;
          var u = _unidAindaCarregando ? v : (cadastros.unidades.find(function (x) {
            return x.toUpperCase() === v.toUpperCase();
          }));
          updItem(item.id, "unid", u || "");
        },
        strictMatch: true,
        placeholder: "UN",
        align: "center",
        guardEdit: true,
        tdSt: _objectSpread(_objectSpread({}, SC.td), {}, {
          width: 58
        }),
        maxLen: 8,
        suggestions: cadastros.unidades || []
      }), _isAtendido
        ? /*#__PURE__*/React.createElement("td", Object.assign({}, _cellProps, { style: Object.assign({}, _cellProps.style, {textAlign:'left', minWidth:120}) }),
            /*#__PURE__*/React.createElement("div", {style:{fontWeight:'bold',fontSize:11}}, item.descricao||''),
            item.detalhe && /*#__PURE__*/React.createElement("div", {style:{fontSize:9,color:'#777'}}, item.detalhe)
          )
        : /*#__PURE__*/React.createElement(EC, {
        value: item.descricao,
        onChange: function onChange(v) {
          // FIX: mesma proteção contra cadastros ainda carregando - ver comentário completo
          // junto ao campo Fornecedor, acima. Esta é a causa raiz real confirmada do problema
          // de descrições salvas vazias mesmo com o texto certo digitado.
          var _descAindaCarregando = !(cadastros.insumos || []).length;
          var d = _descAindaCarregando ? v : (cadastros.insumos.find(function (x) {
            return x.toUpperCase() === v.toUpperCase();
          }));
          updItem(item.id, "descricao", d || "");
        },
        onBlur: function() {},
        strictMatch: true,
        placeholder: "DESCRI\xC7\xC3O DO INSUMO...",
        guardEdit: true,
        tdSt: SC.td,
        suggestions: cadastros.insumos || [],
        detailValue: item.detalhe !== undefined ? item.detalhe : "",
        onDetailChange: function onDetailChange(v) {
          updItem(item.id, "detalhe", v);
        },
        guardEdit: true
      }),
      showOrcamento && (function() {
                var aesR = getAssocItens(item.id);
        var assocR = aesR.length > 0 ? aesR[0] : null;
        var res = aesR.length > 0 ? calcResMulti(item, aesR, obraOrcItens) : null;
        var vloExib = res ? res.vloMedio : (aesR.length > 0 ? (function(){ var tot=0,qtTot=0; aesR.forEach(function(a){ var oi=obraOrcItens[a.orcItemIndex]; if(!oi)return; var fator=parseFloat(a.fator)||1; var qt=parseNumBR(a.qtCompra)||0; tot+=(parseFloat(oi.valorUnitario)||0)*fator*qt; qtTot+=qt; }); return qtTot>0?tot/qtTot:null; })() : null);
        return /*#__PURE__*/React.createElement(React.Fragment, null,
          /*#__PURE__*/React.createElement("td", {
            onClick: function(){ abrirAssoc(item); },
            style:{background:"#fffbee",borderLeft:"2px solid #e0bf30",padding:"5px 8px",textAlign:"right",cursor:"pointer",minWidth:110,verticalAlign:"middle",opacity:orcOculto?0.35:1,textDecoration:orcOculto?"line-through":"none"}
          }, aesR.length > 0 ? /*#__PURE__*/React.createElement(React.Fragment, null,
            /*#__PURE__*/React.createElement("div", {style:{fontSize:12,fontWeight:700,color:"#7a4400"}}, vloExib!==null?fmtMoney(vloExib):"\u2014"),
            /*#__PURE__*/React.createElement("div", {style:{fontSize:9,color:"#aaa",marginTop:1}}, aesR.length>1?(aesR.length+" fontes"):(assocR&&assocR.fator&&assocR.fator!=1?"1 "+(assocR.unidMapa||"UN")+"="+assocR.fator+" "+(assocR.unidOrc||""):"mesma unidade"))
          ) : /*#__PURE__*/React.createElement("span", {style:{fontSize:10,color:"#bbb",fontStyle:"italic"}}, "Toque para associar")),
          /*#__PURE__*/React.createElement("td", {
            onClick: function(){ abrirAssoc(item); },
            style:{background:"#fffbee",borderRight:"2px solid #e0bf30",padding:"5px 8px",textAlign:"center",cursor:"pointer",minWidth:120,verticalAlign:"middle",opacity:orcOculto?0.35:1,textDecoration:orcOculto?"line-through":"none"}
          }, res ? /*#__PURE__*/React.createElement(React.Fragment, null,
            /*#__PURE__*/React.createElement("div", {style:{fontSize:11,fontWeight:700,color:res.lucro?"#186818":"#aa1c1c"}}, res.lucro?"\u25cf LUCRO":"\u25cf PREJU\xcdZO"),
            /*#__PURE__*/React.createElement("div", {style:{fontSize:9,color:res.lucro?"#186818":"#aa1c1c"}}, (res.lucro?"+":"\u2212")+Math.abs(res.pct).toFixed(1)+"% \u00b7 "+fmtMoney(Math.abs(res.diff))+"/UN"),
            /*#__PURE__*/React.createElement("div", {style:{fontSize:10,fontWeight:700,color:res.lucro?"#186818":"#aa1c1c",marginTop:2,borderTop:"1px dotted "+(res.lucro?"#8ecba8":"#e8a0a0"),paddingTop:2}}, (res.lucro?"+ ":"\u2212 ")+fmtMoney(Math.abs(res.total))+" TOTAL")
          ) : /*#__PURE__*/React.createElement("span", {style:{fontSize:10,color:"#bbb"}}, "\u2014"))
        );
      })(),
      showResumo && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("td", {
        style: _objectSpread(_objectSpread({}, SC.td), {}, {
          textAlign: "right",
          background: "#f0f4ff",
          borderLeft: "2px solid #b8c8e8",
          // FIX (bagunca no bloco RESUMO com nota/link longo - pedido do Claudio): sem
          // verticalAlign definido, a celula caia no padrao "middle" do navegador; numa linha
          // esticada pela nota longa, o valor "flutuava" no meio da linha. Mesma correcao nas
          // 2 celulas abaixo (VL. TOTAL e FORNECEDOR), pra manterem sempre a mesma altura.
          verticalAlign: "top"
        })
      }, resumo.vlUnit !== null ? fmtMoney(resumo.vlUnit) : "",
      resumo.minFornId && (detalhes || {})[item.id + "_" + resumo.minFornId] ?
        /*#__PURE__*/React.createElement("div", {
          style: {
            fontSize: 9,
            color: "#4a6888",
            borderTop: "1px dotted #c0cce0",
            marginTop: 2,
            paddingTop: 2,
            textAlign: "left",
            fontWeight: 400,
            // FIX (bagunca no bloco RESUMO - pedido do Claudio): a nota podia conter um link
            // comprido sem espacos (ex: URL de marketplace); sem quebra de palavra, o texto
            // vazava pra fora da celula de 95px. Agora sempre quebra dentro da propria coluna.
            wordBreak: "break-word",
            overflowWrap: "anywhere"
          }
        }, "\u21b3 " + (detalhes || {})[item.id + "_" + resumo.minFornId]) : null
      ), /*#__PURE__*/React.createElement("td", {
        style: _objectSpread(_objectSpread({}, SC.td), {}, {
          textAlign: "right",
          fontWeight: 600,
          background: "#f0f4ff",
          verticalAlign: "top"
        })
      }, resumo.vlTotal !== null ? fmtMoney(resumo.vlTotal) : "", legendaFaltaTela(item, resumo)), /*#__PURE__*/React.createElement("td", {
        style: _objectSpread(_objectSpread({}, SC.td), {}, {
          fontSize: 11,
          background: "#f0f4ff",
          borderRight: "2px solid #b8c8e8",
          // FIX (pedido do Claudio — nome do fornecedor cortado, ex: "SIDERURGICA NO...";
          // aprovado depois de ver o layout comparando as opções): antes cortava com "..." numa
          // linha só; agora quebra em várias linhas, centralizado, mostrando o nome completo.
          textAlign: "center",
          whiteSpace: "normal",
          lineHeight: 1.3,
          verticalAlign: "top"
        })
      }, (resumo.minFornId && fornNumDe(resumo.minFornId)) ? [React.createElement("div", { key: "n", style: { display: "inline-block", background: "#1b3a7a", color: "#fff", borderRadius: 3, padding: "2px 7px", font: "800 10px/1.2 system-ui,sans-serif", letterSpacing: ".6px", marginBottom: 3 } }, "FORN. " + fornNumDe(resumo.minFornId)), React.createElement("div", { key: "t" }, resumo.forn)] : (resumo.forn || ""))), visibleChunk.map(function (f) {
        var _precos$key;
        var key = "".concat(item.id, "_").concat(f.id);
        var unit = parseMoney(precos[key]);
        var isMin = resumo.vlUnit !== null && unit !== null && unit > 0 && unit === resumo.vlUnit;
        var isRank2 = !isMin && _rank2Price !== null && unit !== null && unit > 0 && unit === _rank2Price;
        var isRank3 = !isMin && !isRank2 && _rank3Price !== null && unit !== null && unit > 0 && unit === _rank3Price;
        // FIX (pedido do Claudio — percentual por insumo): campo base (o que veio no orçamento,
        // sem cálculo nenhum) + campo de percentual — igual ao layout já aprovado com ele.
        var baseAtualStr = (precosBase && precosBase[key] !== undefined) ? precosBase[key] : ((_precos$key = precos[key]) !== null && _precos$key !== void 0 ? _precos$key : "");
        var pctAtualStr = (percentuais && percentuais[key] !== undefined) ? percentuais[key] : "";
        var pctAtualNum = parseNumBR(pctAtualStr || "") || 0;
        var pctNeg = String(pctAtualStr || "").charAt(0) === "-";
        var pctAbsStr = pctNeg ? String(pctAtualStr).slice(1) : pctAtualStr;
        var _fInativo = fornOcultos.has(f.id) || !!f.excluido;
        var cellBg = _fInativo ? bg : (isMin ? T.best : isRank2 ? "#ffe4b0" : isRank3 ? "#ffcece" : bg);
        var cellColor = _fInativo ? "#bbb" : (isMin ? "#1a6a1a" : isRank2 ? "#a05000" : isRank3 ? "#a01010" : undefined);
        return _isAtendido
          ? /*#__PURE__*/React.createElement("td", Object.assign({}, _cellProps, { key: key, style: Object.assign({}, _cellProps.style, {textAlign:'right'}, f.excluido ? { opacity: 0.4, textDecoration: 'line-through' } : {}) }), (_precos$key = precos[key]) ? _precos$key : '—')
          : /*#__PURE__*/React.createElement("td", {
              key: key,
              style: _objectSpread(_objectSpread({}, SC.td), {}, {
                borderLeft: "1px solid #e4e8f4",
                background: cellBg,
                padding: "3px 4px",
                opacity: _fInativo ? 0.35 : 1
              })
            },
              /*#__PURE__*/React.createElement("input", {
                value: baseAtualStr,
                placeholder: "0,00",
                disabled: _fInativo,
                onChange: function onChange(e) {
                  var v = e.target.value.replace(/[^0-9.,]/g, "");
                  if (pctAtualNum !== 0) {
                    recalcularPrecoComPct(item.id, f.id, v, pctAtualStr);
                  } else {
                    setPreco(item.id, f.id, v);
                    recalcularPrecoComPct(item.id, f.id, v, pctAtualStr || "0");
                  }
                },
                // FIX (regressão real reportada pelo Claudio): o campo de preço original, antes
                // desta funcionalidade existir, formatava o número pra "36,00" assim que o
                // usuário saía do campo (Tab ou Enter) — confirmado lendo o componente antigo
                // (a função "fmtMoneyDisplay", usada só na exibição, nunca no dado salvo). O
                // campo novo, criado para caber o preço base + o percentual na mesma célula, não
                // tinha esse mesmo comportamento. Esta correção reaplica exatamente o mesmo
                // resultado visual de antes — sem mexer em mais nada além disso.
                // FIX URGENTE (regressão real relatada pelo Claudio — "1,098652" virava "1,10"
                // ao sair do campo): trocado "fmtBRL(n)" (que sempre corta pra exatamente 2
                // casas) por "garantirMinimoDuasCasas(v)" — usa o TEXTO digitado, não o número
                // convertido, preservando qualquer casa decimal extra que o usuário digitou de
                // propósito, só completando com zero quando faltam casas (ex: "36" -> "36,00").
                onBlur: function onBlur(e) {
                  var v = e.target.value.replace(/[^0-9.,]/g, "");
                  var n = parseMoney(v);
                  if (n === null) return;
                  var formatado = garantirMinimoDuasCasas(v);
                  if (pctAtualNum !== 0) {
                    recalcularPrecoComPct(item.id, f.id, formatado, pctAtualStr);
                  } else {
                    setPreco(item.id, f.id, formatado);
                    recalcularPrecoComPct(item.id, f.id, formatado, pctAtualStr || "0");
                  }
                },
                onKeyDown: function onKeyDown(e) {
                  if (e.key === "Enter" || e.key === "Tab") { e.target.blur(); }
                },
                style: {
                  // FIX (pedido do Claudio — campo de VL. UNIT. baixo demais, difícil de tocar/
                  // ler): aumentado só o padding VERTICAL (2px → 8px), deixando o campo bem mais
                  // alto. O padding horizontal e o resto do estilo continuam os mesmos — o campo
                  // de % ao lado não foi tocado, só este de preço.
                  width: "100%", textAlign: "right", fontSize: 11, border: "1px solid #ddd",
                  borderRadius: 3, padding: "8px 4px", color: cellColor, fontWeight: isMin ? 700 : isRank2 ? 600 : isRank3 ? 600 : 400,
                  background: "#fff", textDecoration: f.excluido ? "line-through" : "none"
                }
              }),
              /*#__PURE__*/React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", gap: 2, marginTop: 2 } },
                // Área de toque maior que o botão desenhado (margem negativa: o layout da linha NÃO muda de tamanho).
                /*#__PURE__*/React.createElement("span", {
                  role: "button", "aria-disabled": _fInativo ? "true" : "false",
                  title: pctNeg ? "DESCONTO (\u2212). Toque para trocar para SOMA (+)" : "SOMA (+). Toque para trocar para DESCONTO (\u2212)",
                  onClick: function onClick() { if (_fInativo) return; if (!pctNeg && parseNumBR(pctAbsStr) >= 100) { alert("O desconto precisa ser menor que 100%. Reduza o percentual antes de trocar para desconto (−)."); return; } recalcularPrecoComPct(item.id, f.id, baseAtualStr, pctNeg ? pctAbsStr : "-" + pctAbsStr); },
                  style: { display: "inline-flex", padding: "5px 4px", margin: "-5px -4px", cursor: _fInativo ? "default" : "pointer", userSelect: "none", WebkitTapHighlightColor: "transparent" }
                }, /*#__PURE__*/React.createElement("span", {
                  "data-pct-sinal": pctNeg ? "desc" : "soma",
                  style: { width: 18, height: 14, boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, lineHeight: 1, borderRadius: 3,
                    opacity: _fInativo ? 0.5 : 1,
                    border: "1px solid " + (pctNeg ? "#2e9e5b" : "#ffb03a"), background: pctNeg ? "#e6f6ec" : "#fff8ec", color: pctNeg ? "#136c3a" : "#b06000" }
                }, pctNeg ? "\u2212" : "+")),
                /*#__PURE__*/React.createElement("input", {
                  value: pctAbsStr,
                  placeholder: "%",
                  disabled: _fInativo,
                  title: "Percentual sobre o preço deste item (botão ao lado: + soma, \u2212 desconto)",
                  onChange: function onChange(e) {
                    var v = e.target.value.replace(/[^0-9.,]/g, "");
                    if (pctNeg) { if (v !== "" && parseNumBR(v) >= 100) return; v = "-" + v; }
                    recalcularPrecoComPct(item.id, f.id, baseAtualStr, v);
                  },
                  style: {
                    width: 30, textAlign: "center", fontSize: 9, border: "1px solid " + (pctNeg ? "#2e9e5b" : "#ffb03a"),
                    background: pctNeg ? "#eefaf2" : "#fff8ec", color: pctNeg ? "#136c3a" : "#b06000", fontWeight: 700, borderRadius: 3, padding: "1px 2px"
                  }
                }),
                /*#__PURE__*/React.createElement("span", { style: { fontSize: 9, color: pctNeg ? "#136c3a" : "#b06000" } }, "%")
              ),
              // Só mostra o resultado calculado quando o percentual realmente muda o valor —
              // evita repetir o mesmo número duas vezes para fornecedores que não usam isso.
              pctAtualNum !== 0 && /*#__PURE__*/React.createElement("div", {
                style: { marginTop: 2, fontSize: 10.5, fontWeight: 800, color: "#0e7a3f", textAlign: "center" }
              }, precos[key] || ""),
              /*#__PURE__*/React.createElement(DetalheBtn, {
                value: (detalhes || {})[item.id + "_" + f.id] !== undefined ? (detalhes || {})[item.id + "_" + f.id] : "",
                onChange: function onChange(v) {
                  return setDetalheForn(item.id, f.id, v);
                }
              })
            );
      }), emptyChunk && /*#__PURE__*/React.createElement("td", {
        style: _objectSpread(_objectSpread({}, SC.td), {}, {
          background: bg,
          borderLeft: "2px solid #e4e8f4"
        })
      }), /*#__PURE__*/React.createElement("td", {
        style: _objectSpread(_objectSpread({}, SC.td), {}, {
          background: "#f0f2f6",
          textAlign: "center",
          padding: "2px 4px"
        })
      }, /*#__PURE__*/React.createElement("button", {
        onClick: function onClick() {
          if (window.confirm("EXCLUIR ITEM \"" + item.descricao + "\"?")) removeItem(item.id);
        },
        style: {
          background: "none",
          border: "none",
          color: "#e57373",
          cursor: "pointer",
          padding: 2,
          display: "flex"
        }
      }, /*#__PURE__*/React.createElement(IcoTrash, null))));
    }), /*#__PURE__*/React.createElement("tr", {
      style: {
        background: T.sub,
        borderTop: "2px solid rgba(0,0,0,0.1)"
      }
    }, /*#__PURE__*/React.createElement("td", {
      colSpan: 5,
      style: _objectSpread(_objectSpread({}, SC.td), {}, {
        fontWeight: 700,
        paddingLeft: 10,
        fontSize: 12
      })
    }, "TOTAL"),
    showOrcamento && (function(){
      var somaOrcList = obraOrcItens;
      var soma = itensAtivos.reduce(function(ac,it){
        var aes=getAssocItens(it.id); var r=aes.length>0?calcResMulti(it,aes,somaOrcList):null;
        return ac+(r?r.total:0);
      },0);
      var temR = itensAtivos.some(function(it){ return getAssocItens(it.id).length>0&&calcResMulti(it,getAssocItens(it.id),somaOrcList); });
      return /*#__PURE__*/React.createElement(React.Fragment, null,
        /*#__PURE__*/React.createElement("td", {style:{background:"#fffbee",borderLeft:"2px solid #e0bf30",textAlign:"center",color:"#ccc",padding:"6px 8px"}}, "\u2014"),
        /*#__PURE__*/React.createElement("td", {style:{background:"#fffbee",borderRight:"2px solid #e0bf30",textAlign:"center",fontWeight:700,padding:"6px 8px",color:temR?(soma>=0?"#186818":"#aa1c1c"):"#ccc"}},
          temR ? /*#__PURE__*/React.createElement(React.Fragment, null,
            /*#__PURE__*/React.createElement("div", {style:{fontSize:10}}, soma>=0?"\u25cf LUCRO":"\u25cf PREJU\xcdZO"),
            /*#__PURE__*/React.createElement("div", {style:{fontSize:11,fontWeight:800}}, (soma>=0?"+ ":"\u2212 ")+fmtMoney(Math.abs(soma)))
          ) : "\u2014")
      );
    })(),
    showResumo && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("td", {
      style: _objectSpread(_objectSpread({}, SC.td), {}, {
        background: "#e8eeff",
        borderLeft: "2px solid #b8c8e8",
        borderRight: "none"
      })
    }), /*#__PURE__*/React.createElement("td", {
      style: _objectSpread(_objectSpread({}, SC.td), {}, {
        textAlign: "right",
        fontWeight: 700,
        background: "#e8eeff",
        borderLeft: "none",
        borderRight: "none"
      })
    }, fmtTotalResumo(resumoTotal)), /*#__PURE__*/React.createElement("td", {
      style: _objectSpread(_objectSpread({}, SC.td), {}, {
        background: "#e8eeff",
        borderLeft: "none",
        borderRight: "2px solid #b8c8e8"
      })
    })), visibleChunk.map(function (f) {
      var t = totalBruto(f.id);
      return /*#__PURE__*/React.createElement("td", {
        key: "t_".concat(f.id),
        style: _objectSpread(_objectSpread({}, SC.td), {}, {
          textAlign: "right",
          fontWeight: 700,
          borderLeft: "1px solid #e4e8f4",
          opacity: f.excluido ? 0.4 : 1, textDecoration: f.excluido ? "line-through" : "none"
        })
      }, t > 0 ? fmtMoney(t) : "—");
    }), emptyChunk && /*#__PURE__*/React.createElement("td", {
      style: _objectSpread(_objectSpread({}, SC.td), {}, {
        borderLeft: "2px solid #e4e8f4"
      })
    }), /*#__PURE__*/React.createElement("td", {
      style: _objectSpread(_objectSpread({}, SC.td), {}, {
        background: "#f0f2f6"
      })
    })), RODAPE_ROWS.map(function (row, ri) {
      return /*#__PURE__*/React.createElement("tr", {
        key: row.key,
        style: {
          background: ri % 2 === 0 ? "#fff" : "#fafafa",
          borderTop: ri === 0 ? "1px solid #d8dce8" : undefined
        }
      }, /*#__PURE__*/React.createElement("td", {
        colSpan: 5,
        style: _objectSpread(_objectSpread({}, SC.td), {}, {
          fontWeight: 600,
          fontSize: 11,
          paddingLeft: 10,
          letterSpacing: 0.3
        })
      }, row.label),
      showOrcamento && /*#__PURE__*/React.createElement("td", {style:{background:"#fffbee",borderLeft:"2px solid #e0bf30",textAlign:"center",color:"#ccc",padding:"6px 8px",opacity:orcOculto?0.35:1,textDecoration:orcOculto?"line-through":"none"}}, "\u2014"),
      showOrcamento && /*#__PURE__*/React.createElement("td", {style:{background:"#fffbee",borderRight:"2px solid #e0bf30",textAlign:"center",color:"#ccc",padding:"6px 8px",opacity:orcOculto?0.35:1,textDecoration:orcOculto?"line-through":"none"}}, "\u2014"),
      showResumo && function (_rodapeResumo$row$key2) {
        var bg = "#e8eeff",
          bl = "2px solid #b8c8e8",
          br = "2px solid #b8c8e8";
        if (row.computed) {
          var vl = calcVLResumo();
          return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("td", {
            style: _objectSpread(_objectSpread({}, SC.td), {}, {
              background: bg,
              borderLeft: bl,
              borderRight: "none"
            })
          }), /*#__PURE__*/React.createElement("td", {
            style: _objectSpread(_objectSpread({}, SC.td), {}, {
              textAlign: "right",
              fontWeight: 700,
              color: "#1a56b0",
              background: bg,
              borderLeft: "none",
              borderRight: "none"
            })
          }, fmtTotalResumo(vl)), /*#__PURE__*/React.createElement("td", {
            style: _objectSpread(_objectSpread({}, SC.td), {}, {
              background: bg,
              borderLeft: "none",
              borderRight: br
            })
          }));
        }
        // CONTATO e OBSERVAÇÕES: célula larga colspan=3
        if (!row.money) {
          var _rodapeResumo$row$key;
          return /*#__PURE__*/React.createElement(EC, {
            value: (_rodapeResumo$row$key = rodapeResumo[row.key]) !== null && _rodapeResumo$row$key !== void 0 ? _rodapeResumo$row$key : "",
            onChange: function onChange(v) {
              return setRodapeResumo(row.key, v);
            },
            placeholder: "\u2014",
            align: "left",
            colSpan: 3,
            maxLen: row.maxLen,
            wrapText: true,
            guardEdit: true,
            tdSt: _objectSpread(_objectSpread({}, SC.td), {}, {
              background: bg,
              borderLeft: bl,
              borderRight: br
            })
          });
        }
        return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("td", {
          style: _objectSpread(_objectSpread({}, SC.td), {}, {
            background: bg,
            borderLeft: bl,
            borderRight: "none"
          })
        }), /*#__PURE__*/React.createElement(EC, {
          value: (_rodapeResumo$row$key2 = rodapeResumo[row.key]) !== null && _rodapeResumo$row$key2 !== void 0 ? _rodapeResumo$row$key2 : "",
          onChange: function onChange(v) {
            return setRodapeResumo(row.key, v.replace(/[^0-9.,]/g, ""));
          },
          placeholder: "0,00",
          align: "right",
          maxLen: row.maxLen,
          numericOnly: true,
          moneyDisplay: true,
          guardEdit: true,
          tdSt: _objectSpread(_objectSpread({}, SC.td), {}, {
            background: bg,
            borderLeft: "none",
            borderRight: "none"
          })
        }), /*#__PURE__*/React.createElement("td", {
          style: _objectSpread(_objectSpread({}, SC.td), {}, {
            background: bg,
            borderLeft: "none",
            borderRight: br
          })
        }));
      }(), visibleChunk.map(function (f) {
        var _r2$row$key;
        var r2 = rodape[f.id] || {};
        if (row.computed) {
          var vl = calcVL(f.id);
          return /*#__PURE__*/React.createElement("td", {
            key: "vl_".concat(f.id),
            style: _objectSpread(_objectSpread({}, SC.td), {}, {
              textAlign: "right",
              fontWeight: 700,
              color: "#1a56b0",
              borderLeft: "1px solid #e4e8f4",
              opacity: f.excluido ? 0.4 : 1, textDecoration: f.excluido ? "line-through" : "none"
            })
          }, vl > 0 ? fmtMoney(vl) : "—");
        }
        // FIX (pedido do Claudio — vários vendedores por fornecedor): calcula a lista de
        // vendedores cadastrados para ESTE fornecedor, só quando a linha for "Contato".
        var listaVendedoresLinha = row.mostrarVendedorSugestoes ? normalizeVendedorLista((cadastros.fornecedorVendedor || {})[normalize(f.nome)]) : [];
        return /*#__PURE__*/React.createElement(EC, {
          key: "r_".concat(f.id, "_").concat(row.key),
          value: (_r2$row$key = r2[row.key]) !== null && _r2$row$key !== void 0 ? _r2$row$key : "",
          onChange: function onChange(v) {
            return setRodape(f.id, row.key, row.money ? v.replace(/[^0-9.,]/g, "") : v);
          },
          placeholder: row.money ? "0,00" : ((row.formaPagamento || (row.mostrarVendedorSugestoes && listaVendedoresLinha.length > 0)) ? "— TOQUE PARA ESCOLHER —" : "—"),
          align: row.money ? "right" : "left",
          maxLen: row.maxLen,
          numericOnly: row.money,
          moneyDisplay: row.money,
          wrapText: row.money ? false : true,
          // FIX (pedido do Claudio): a linha "Condições de pagamento" mostra as opções
          // cadastradas para ESTE fornecedor (Banco de Cadastros > fornecedor > formas de
          // pagamento) como sugestões — igual ao autocomplete já usado em outras partes do
          // sistema. Continua editável livremente se o fornecedor não tiver nada cadastrado.
          // A linha "Contato" agora faz o mesmo com os vendedores cadastrados (com mais de 1,
          // fica para o usuário escolher; com só 1, já vem auto-preenchido mas pode trocar).
          suggestions: row.formaPagamento ? ((cadastros.fornecedorFormasPagamento || {})[normalize(f.nome)] || []) : (row.mostrarVendedorSugestoes ? listaVendedoresLinha : undefined),
          showOnFocus: (row.formaPagamento || row.mostrarVendedorSugestoes) ? true : undefined,
          // NOVO (pedido do Claudio — anexar PDF/Excel, 30/09/2026): só a linha "OBSERVAÇÕES"
          // ganha o ícone de anexo — nenhuma outra linha (Contato, Condições de Pagamento,
          // Desconto, Frete...) é afetada. "extra" é a prop nova adicionada no EC, que por
          // padrão não faz nada quando não é passada (ver mapacot-2-ui-comum.js).
          extra: row.key === "observacao" ? /*#__PURE__*/React.createElement(AnexoClipBtn, {
            qtd: ((rodape[f.id] || {}).anexos || []).length,
            onClick: function () { setAnexosAbertoPara({ tipo: "forn", fornId: f.id, fornNome: f.nome }); }
          }) : undefined,
          tdSt: _objectSpread(_objectSpread({}, SC.td), {}, {
            borderLeft: "1px solid #e4e8f4"
          })
        });
      }), emptyChunk && /*#__PURE__*/React.createElement("td", {
        style: _objectSpread(_objectSpread({}, SC.td), {}, {
          borderLeft: "2px solid #e4e8f4"
        })
      }), /*#__PURE__*/React.createElement("td", {
        style: _objectSpread(_objectSpread({}, SC.td), {}, {
          background: "#f0f2f6"
        })
      }));
    }))); })()), isLast && function () {
      var totalQt = itens.reduce(function (acc, it) {
        var v = parseNumBR(it.qt);
        return acc + (isNaN(v) ? 0 : v);
      }, 0);
      return /*#__PURE__*/React.createElement("div", {
        style: {
          marginTop: 10,
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12
        }
      }, /*#__PURE__*/React.createElement("button", {
        onClick: addItem,
        style: SC.btnAddItem
      }, /*#__PURE__*/React.createElement(IcoPlus, {
        w: 14
      }), " ADICIONAR ITEM"), /*#__PURE__*/React.createElement("button", {
        onClick: function(){ setShowAdicionarVarios(true); },
        style: _objectSpread(_objectSpread({}, SC.btnAddItem), {}, { background:"#f0a500", color:"#1a2b4a" })
      }, "🤖 PREENCHER COM O ROBÔ"), /*#__PURE__*/React.createElement("button", {
        onClick: function(){ setShowMapaAuto(true); },
        "data-mapaauto": "abrir",
        style: _objectSpread(_objectSpread({}, SC.btnAddItem), {}, { background:"#0f2147", color:"#fff" })
      }, "⚡ MAPA AUTOMÁTICO"), /*#__PURE__*/React.createElement("span", {
        style: {
          fontSize: 13,
          fontWeight: 700,
          color: "#2a5298",
          background: "#e8eeff",
          borderRadius: 20,
          padding: "4px 14px",
          letterSpacing: 0.5
        }
      }, "QT. TOTAL: ", totalQt % 1 === 0 ? totalQt : totalQt.toLocaleString("pt-BR", {
        maximumFractionDigits: 3
      })));
    }(), isLast && /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 14,
        background: "#fff",
        borderRadius: 8,
        border: "1.5px solid #c8ccd8",
        overflow: "hidden"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        background: T.hdr,
        color: "#fff",
        padding: "8px 14px",
        fontWeight: 700,
        fontSize: 12,
        letterSpacing: 0.4,
        // NOVO (pedido do Claudio — anexar PDF/Excel, 30/09/2026): "display:flex" adicionado só
        // pra alinhar o ícone novo à direita do texto — não muda a aparência do texto em si.
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      }
    }, "OBSERVA\xC7\xC3O GERAL DO MAPA", /*#__PURE__*/React.createElement(AnexoClipBtn, {
      qtd: (mapa.anexosGerais || []).length,
      claro: true,
      onClick: function () { setAnexosAbertoPara({ tipo: "geral" }); }
    })), /*#__PURE__*/React.createElement("textarea", {
      value: mapa.obsGeral || "",
      onChange: function onChange(e) {
        var el=e.target, ss=el.selectionStart, se=el.selectionEnd;
        setObsGeral(el.value.toUpperCase());
        requestAnimationFrame(function(){ el.selectionStart=ss; el.selectionEnd=se; });
      },
      maxLength: 5000,
      placeholder: "OBSERVA\xC7\xD5ES GERAIS SOBRE ESTE MAPA DE COTA\xC7\xC3O...",
      style: {
        width: "100%",
        minHeight: 100,
        border: "none",
        padding: "10px 14px",
        fontSize: 13,
        fontFamily: "'DM Sans',sans-serif",
        textTransform: "uppercase",
        resize: "vertical",
        outline: "none",
        color: "#1a1a2e",
        background: "#fff"
      }
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        textAlign: "right",
        padding: "4px 14px 6px",
        fontSize: 11,
        color: "#aaa"
      }
    }, (mapa.obsGeral || "").length, "/5000")), !isLast && /*#__PURE__*/React.createElement("div", {
      style: {
        textAlign: "center",
        padding: "6px 0",
        fontSize: 11,
        color: "#999",
        letterSpacing: 1
      }
    }, "\u2500\u2500 CONTINUA NA PR\xD3XIMA FOLHA \u2500\u2500"));
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: "100vh",
      background: "#dde0e8",
      fontFamily: "'DM Sans',sans-serif"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: SC.appBar,
    className: "rsp-appbar"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: function(){
      // FIX: em telas de toque, tocar em "voltar" enquanto um campo ainda está em edição pode
      // processar o clique antes do campo confirmar seu valor — uma corrida entre "sair" e
      // "confirmar" mais comum em touch do que em clique de mouse. Forçamos o blur do campo
      // (para ele tentar confirmar) e usamos flushSalvar() para GARANTIR que o salvamento real
      // aconteça e seja CONCLUÍDO (aguardando a promise, não só esperando um tempo fixo) antes
      // de navegar para fora do mapa — usando sempre mapaRef.current (o valor mais recente).
      var elementoAtivo = document.activeElement;
      if (elementoAtivo && typeof elementoAtivo.blur === 'function') {
        elementoAtivo.blur();
      }
      setTimeout(function(){
        flushSalvar().then(function(){ onBack(mapaRef.current); }).catch(function(){ onBack(mapaRef.current); });
      }, 200); // pequena espera para o blur (e o commit assíncrono de campos com sugestões) completar antes do flush
    },
    style: SC.backBtn
  }, /*#__PURE__*/React.createElement(IcoBack, null), " MAPAS"), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "'Syne',sans-serif",
      fontWeight: 700,
      fontSize: 15,
      color: "#fff",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap"
    },
    className: "title-wrap"
  }, mapa.obra || mapa.nome || "SEM OBRA"), mapa.responsavel && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "#7a9cc8"
    }
  }, mapa.responsavel)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 8,
      alignItems: "center"
    }
  },
  /*#__PURE__*/React.createElement("div", { style:{ position:"relative" } },
    /*#__PURE__*/React.createElement("button", {
      ref: configBtnRef,
      onClick: function(){
        if (!showConfigMenu && configBtnRef.current) {
          var r = configBtnRef.current.getBoundingClientRect();
          setConfigMenuPos({ top: r.bottom + 4, left: r.left });
        }
        setShowConfigMenu(function(p){ return !p; });
      },
      title: "Mais opções do mapa",
      style: _objectSpread(_objectSpread({}, SC.backBtn), {}, { background:"#3a4a63", color:"#fff", gap:5 })
    }, "\u2699\uFE0F CONFIGURA\u00c7\u00d5ES"),
    showConfigMenu && configMenuPos && ReactDOM.createPortal(
    /*#__PURE__*/React.createElement("div", {
      ref: configPortalRef,
      style: { position:"fixed", top: configMenuPos.top, left: configMenuPos.left, background:"#fff", borderRadius:8, boxShadow:"0 8px 28px rgba(0,0,0,.28)", padding:8, zIndex:99999, minWidth:220, maxHeight:"70vh", overflowY:"auto", overscrollBehavior:"contain" }
    },
      /*#__PURE__*/React.createElement("div", {
        onClick: function(){ logEventoDiag((!inclAnalise ? "ATIVOU" : "DESATIVOU") + " An\u00e1lise no PDF (mapa " + (mapa.numero != null ? mapa.numero : "?") + ")"); setInclAnalise(!inclAnalise); setShowConfigMenu(false); },
        style: { display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:6, fontSize:12, color:"#333", cursor:"pointer" }
      }, "\uD83D\uDCCA", inclAnalise ? " \u2713 An\u00e1lise no PDF" : " An\u00e1lise no PDF"),
      /*#__PURE__*/React.createElement("div", {
        onClick: function(){ logEventoDiag((!showDashboard ? "ATIVOU" : "DESATIVOU") + " Dashboard Global (mapa " + (mapa.numero != null ? mapa.numero : "?") + ")"); setShowDashboard(!showDashboard); setShowConfigMenu(false); },
        style: { display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:6, fontSize:12, color:"#333", cursor:"pointer" }
      }, "\uD83C\uDF10", showDashboard ? " \u2713 Dashboard Global" : " Dashboard Global"),
      /*#__PURE__*/React.createElement("div", { style:{ borderTop:"1px solid #eee", margin:"6px 0" } }),
      /*#__PURE__*/React.createElement("div", {
        onClick: function(){ setItensSelecionadosPO([]); setPedidoConfig({}); setPoFinanceiro({}); setShowPedidoModal(true); setShowConfigMenu(false); },
        style: { display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:6, fontSize:12, color:"#333", cursor:"pointer" }
      }, "\uD83D\uDED2 Criar Pedido"),
      /*#__PURE__*/React.createElement("div", {
        onClick: function(){ sbGetPedidos().then(function(d){ setPedidos(d||[]); }); setShowPedidos(true); setShowConfigMenu(false); },
        style: { display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:6, fontSize:12, color:"#333", cursor:"pointer" }
      }, "\uD83D\uDCCB Ver Pedidos"),
      mapa.numero != null && String(mapa.numero).trim() !== "" && /*#__PURE__*/React.createElement("div", {
        onClick: function(){ logEventoDiag("AUDITORIA aberta pelo menu do mapa " + mapa.numero); setShowAudMapa(true); setShowConfigMenu(false); },
        style: { display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:6, fontSize:12, color:"#333", cursor:"pointer" }
      }, "\uD83D\uDCCA Auditoria deste mapa"),
      /*#__PURE__*/React.createElement("div", {
        onClick: function(){ logEventoDiag("PDF de Insumos gerado: mapa " + (mapa.numero != null ? mapa.numero : "?")); abrirPDF(buildInsumosHTML(mapa.obra, clock, itensAtivos)); setShowConfigMenu(false); },
        style: { display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:6, fontSize:12, color:"#333", cursor:"pointer" }
      }, "\uD83D\uDCCB PDF de Insumos"),
      /*#__PURE__*/React.createElement("div", {
        onClick: function(){ handleAbrirBackupsMapa(); setShowConfigMenu(false); },
        style: { display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:6, fontSize:12, color:"#333", cursor:"pointer" }
      }, "\uD83D\uDD52 Backups deste mapa"),
      /*#__PURE__*/React.createElement("div", { style:{ borderTop:"1px solid #eee", margin:"6px 0" } }),
      /*#__PURE__*/React.createElement("div", {
        onClick: function(){ setShowCadEditor(true); setShowConfigMenu(false); },
        style: { display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:6, fontSize:12, color:"#333", cursor:"pointer" }
      }, "\uD83D\uDCC2 Cadastros"),
      /*#__PURE__*/React.createElement("div", {
        onClick: function(){ setShowColPanel(function(p){ return !p; }); setShowConfigMenu(false); },
        style: { display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:6, fontSize:12, color:"#333", cursor:"pointer" }
      }, "\uD83D\uDC41 Ocultar Colunas"),
      /*#__PURE__*/React.createElement("div", {
        onClick: function(){ setShowTheme(function(s){ return !s; }); setShowConfigMenu(false); },
        style: { display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:6, fontSize:12, color:"#333", cursor:"pointer" }
      }, "\uD83C\uDFA8 Cor do Tema"),
      /*#__PURE__*/React.createElement("div", { style:{ borderTop:"1px solid #eee", margin:"6px 0" } }),
      /*#__PURE__*/React.createElement("div", {
        onClick: function(){ setShowImportExcel(true); setShowConfigMenu(false); },
        style: { display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:6, fontSize:12, color:"#333", cursor:"pointer" }
      }, "\uD83D\uDCE5 Importar Excel"),
      /*#__PURE__*/React.createElement("div", {
        onClick: function(){ setShowEnsinarSistema(true); setShowConfigMenu(false); },
        style: { display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:6, fontSize:12, color:"#333", cursor:"pointer" }
      }, "\uD83E\uDDE0 Ensinar Sistema"),
      /*#__PURE__*/React.createElement("div", {
        onClick: function(){ setShowLerIA(true); setShowConfigMenu(false); },
        style: { display:"flex", alignItems:"center", justifyContent:"space-between", gap:8, padding:"8px 10px", borderRadius:6, fontSize:12, color:"#333", cursor:"pointer" }
      },
        /*#__PURE__*/React.createElement("span",null,"\uD83E\uDD16 Ler com IA"),
        iaUsoDia.leituras > 0 && /*#__PURE__*/React.createElement("span", { style:{ fontSize:10, color:"#7c3aed" } }, "R$\u00A0" + iaUsoDia.custo.toFixed(3).replace(".",","))
      )
    ), document.body)
  ),
  showColPanel && /*#__PURE__*/React.createElement(React.Fragment, null,
    /*#__PURE__*/React.createElement("div", {
      onClick: function(){ setShowColPanel(false); },
      onKeyDown: function(e){ e.stopPropagation(); },
      style: { position:"fixed", top:0, left:0, right:0, bottom:0, zIndex:9998 }
    }),
    /*#__PURE__*/React.createElement("div", {
    style: {
      position: "fixed",
      top: "108px",
      right: "8px",
      background: "#fff",
      borderRadius: 10,
      boxShadow: "0 4px 24px rgba(0,0,0,0.28)",
      padding: "14px 18px",
      zIndex: 9999,
      minWidth: 240,
      maxHeight: "70vh",
      overflowY: "auto",
      overscrollBehavior: "contain",
      animation: "fadeInDown 0.15s ease"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      fontSize: 12,
      color: "#1a1a2e",
      marginBottom: 10,
      letterSpacing: 0.5
    }
  }, "OCULTAR COLUNAS"), /*#__PURE__*/React.createElement("label", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "6px 0",
      borderBottom: "1px solid #f0f2f5",
      cursor: "pointer"
    }
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: !hiddenCols.resumo,
    onChange: function onChange() {
      return toggleCol("resumo");
    },
    style: {
      width: 16,
      height: 16
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "#2a5298",
      fontWeight: 600
    }
  }, "RESUMO")), temOrcamento && /*#__PURE__*/React.createElement("label", {
    style: { display:"flex", alignItems:"center", gap:8, padding:"6px 0", borderBottom:"1px solid #f0f2f5", cursor:"pointer" }
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: !hiddenCols.orcamento,
    onChange: function(){ return toggleCol("orcamento"); },
    style: { width:16, height:16 }
  }), /*#__PURE__*/React.createElement("span", {
    style: { fontSize:13, color:"#b87800", fontWeight:600 }
  }, "OR\xc7AMENTO")), fornecedores.map(function (f) {
    return /*#__PURE__*/React.createElement("label", {
      key: f.id,
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 0",
        borderBottom: "1px solid #f0f2f5",
        cursor: "pointer"
      }
    }, /*#__PURE__*/React.createElement("input", {
      type: "checkbox",
      checked: !hiddenCols[f.id],
      onChange: function onChange() {
        return toggleCol(f.id);
      },
      style: {
        width: 16,
        height: 16
      }
    }), /*#__PURE__*/React.createElement("span", { style: { display: "inline-flex", alignItems: "center", gap: 8, minWidth: 0 } }, /*#__PURE__*/React.createElement("span", { style: { background: "#1b3a7a", color: "#fff", borderRadius: 3, padding: "2px 6px", font: "800 10px/1.2 system-ui,sans-serif", letterSpacing: ".6px", whiteSpace: "nowrap", flexShrink: 0 } }, "FORN. " + fornNumDe(f.id)), /*#__PURE__*/React.createElement("span", {
      style: { fontSize: 12, color: "#333", whiteSpace: "normal", wordBreak: "break-word", lineHeight: 1.25 }
    }, f.nome || "FORNECEDOR")));
  }))
  ),
  /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      fontWeight: 600,
      color: saved ? "#7fc97f" : "#f0c060",
      minWidth: 72,
      textAlign: "right"
    }
  }, saved ? "✓ SALVO" : "SALVANDO…"),
  /*#__PURE__*/React.createElement("button", {
    onClick: function onClick() {
      logEventoDiag("PDF gerado: mapa " + (mapa.numero != null ? mapa.numero : "?") + (showDashboard ? " + Dashboard" : "") + (inclAnalise ? " + An\u00e1lise" : ""));
      var mapaVis = Object.assign({}, mapa, { itens: itensAtivos, fornecedores: fornecedoresVisiveisNum, orcOculto: orcOculto });
      if (mapaAtendTela) mapaVis._atend = mapaAtendTela; // PDF sai como a tela (atendimento + visão escolhida); só em memória
      var htmlMapa = buildMapaHTML(mapaVis, clock, orcamentos, associacoes);
      var extraParts = '';
      if (showDashboard) extraParts += '<div style="page-break-before:always;">' + buildDashboardHTML(mapaVis, clock, orcamentos, associacoes) + '</div>';
      if (inclAnalise) extraParts += '<div style="page-break-before:always;">' + buildAnaliseHTML(mapaVis, clock, orcamentos, associacoes) + '</div>';
      if (!extraParts) return abrirPDF(htmlMapa);
      return abrirPDF(htmlMapa.replace('</body></html>', extraParts + '</body></html>'));
    },
    title: "Gerar PDF do mapa de cotação",
    style: _objectSpread(_objectSpread({}, SC.backBtn), {}, {
      background: "#c0392b",
      color: "#fff",
      gap: 5
    })
  }, /*#__PURE__*/React.createElement(IcoPDF, null), " PDF")
  )), showTheme && /*#__PURE__*/React.createElement("div", {
    style: {
      background: "#162840",
      padding: "10px 20px",
      display: "flex",
      gap: 8,
      alignItems: "center",
      flexWrap: "wrap",
      borderBottom: "2px solid #f0a500"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#8aabce",
      fontSize: 11,
      fontWeight: 700
    }
  }, "COR:"), THEMES.map(function (t) {
    return /*#__PURE__*/React.createElement("button", {
      key: t.id,
      onClick: function onClick() {
        logEventoDiag("COR DE TEMA alterada: mapa " + (mapa.numero != null ? mapa.numero : "?") + " \u2192 " + t.name);
        update(function (m) {
          return _objectSpread(_objectSpread({}, m), {}, {
            corTema: t.id
          });
        });
        setShowTheme(false);
      },
      style: {
        background: t.hdr,
        border: mapa.corTema === t.id ? "3px solid #f0a500" : "2px solid transparent",
        borderRadius: 7,
        padding: "6px 14px",
        fontSize: 11,
        fontWeight: 700,
        cursor: "pointer",
        color: "#fff"
      }
    }, t.name);
  })), /*#__PURE__*/React.createElement("div", {
    ref: mapContainerRef,
    style: {
      padding: "14px 12px 60px"
    }
  }, chunks.map(function (chunk, ci) {
    return renderChunk(chunk, ci, hiddenCols);
  }), showDashboard && /*#__PURE__*/React.createElement("div", {
    key: "dashboard-screen",
    style: { marginTop: 20 },
    dangerouslySetInnerHTML: { __html: buildDashboardHTML(Object.assign({}, mapa, { itens: itensAtivos, fornecedores: fornecedoresVisiveisNum }), clock, orcamentos, associacoes) }
  }),
  inclAnalise && /*#__PURE__*/React.createElement("div", {
    key: "analise-screen",
    style: { marginTop: 20 },
    dangerouslySetInnerHTML: { __html: buildAnaliseHTML(Object.assign({}, mapa, { itens: itensAtivos, fornecedores: fornecedoresVisiveisNum }), clock, orcamentos, associacoes) }
  }))),
  // Modal de associação de orçamento
  itemAssociando && /*#__PURE__*/React.createElement(Modal, { open: true, onClose: function(){ setItemAssociando(null); }, maxWidth: 600 },
    /*#__PURE__*/React.createElement("div", {style:SC.mHdr},
      /*#__PURE__*/React.createElement("span", {style:SC.mTitle}, "\ud83d\udd17 ASSOCIAR AO OR\xc7AMENTO"),
      /*#__PURE__*/React.createElement("button", {style:{background:"none",border:"none",color:"#999",cursor:"pointer"},onClick:function(){setItemAssociando(null);}}, /*#__PURE__*/React.createElement(IcoClose, null))),
    /*#__PURE__*/React.createElement("div", {style:{padding:"16px 22px 20px",display:"flex",flexDirection:"column",gap:12}},
      /*#__PURE__*/React.createElement("div", {style:{background:"#f0f4ff",borderRadius:7,padding:"8px 12px",fontSize:12}},
        "Insumo: ", /*#__PURE__*/React.createElement("strong", null, itemAssociando.descricao), " | Qt: ", /*#__PURE__*/React.createElement("strong", null, itemAssociando.qt, " ", itemAssociando.unid)),
      /*#__PURE__*/React.createElement(React.Fragment, null,
        /*#__PURE__*/React.createElement("input", {value:assocBusca, onChange:function(e){setAssocBusca(e.target.value.toUpperCase());}, placeholder:"BUSCAR NO OR\xc7AMENTO...", style:{border:"1.5px solid #dde1e9",borderRadius:8,padding:"9px 12px",fontSize:12,outline:"none",width:"100%",fontFamily:"inherit",textTransform:"uppercase"}}),
        /*#__PURE__*/React.createElement("div", {style:{maxHeight:200,overflowY:"auto",border:"1px solid #e4e8f0",borderRadius:8}},
          obraOrcItens.map(function(it,idxIt){ return {it:it,idxIt:idxIt}; }).filter(function(x){ return !assocBusca||x.it.descricao.toUpperCase().includes(assocBusca); }).slice(0,30).map(function(x){ var it=x.it; var idxIt=x.idxIt;
            var saldo=orcSaldoDisponivel(it, associacoes, obraOrcItens);
            var isMarcado = assocSelecionados.hasOwnProperty(idxIt);
            var selData = assocSelecionados[idxIt] || {};
            return /*#__PURE__*/React.createElement("div", {key:idxIt, style:{padding:"8px 10px",borderBottom:"1px solid #f0f2f6",fontSize:11,background:isMarcado?"#e8f0ff":"transparent",borderLeft:isMarcado?"3px solid #2a5298":"3px solid transparent"}},
              /*#__PURE__*/React.createElement("div", {style:{display:"flex",alignItems:"flex-start",gap:8,cursor:"pointer"}, onClick:function(){
                var novo = Object.assign({}, assocSelecionados);
                if (isMarcado) { delete novo[idxIt]; } else { novo[idxIt] = { qt: "", fator: "1" }; }
                setAssocSelecionados(novo);
              }},
                /*#__PURE__*/React.createElement("input", {type:"checkbox",readOnly:true,checked:!!isMarcado,onChange:function(){},style:{marginTop:2,accentColor:"#2a5298",cursor:"pointer",flexShrink:0}}),
                /*#__PURE__*/React.createElement("div", {style:{flex:1}},
                  /*#__PURE__*/React.createElement("div", {style:{fontWeight:isMarcado?700:400}}, it.descricao),
                  /*#__PURE__*/React.createElement("div", {style:{fontSize:10,color:"#888",marginTop:2}}, it.unidade, " \u2022 Qtd: ", it.quantidade, " \u2022 Saldo: ", /*#__PURE__*/React.createElement("strong", {style:{color:saldo>0?"#186818":"#aa1c1c"}}, saldo.toLocaleString("pt-BR",{maximumFractionDigits:3})), " \u2022 R$ ", (it.valorUnitario||0).toLocaleString("pt-BR",{minimumFractionDigits:2}), "/", it.unidade))),
              isMarcado && /*#__PURE__*/React.createElement("div", {style:{marginTop:6,paddingLeft:24,display:"flex",alignItems:"center",gap:8}},
                /*#__PURE__*/React.createElement("span", {style:{fontSize:11,color:"#2a5298",fontWeight:700}}, "QT:"),
                /*#__PURE__*/React.createElement("input", {type:"number",value:selData.qt||"",min:"0.001",step:"0.001",placeholder:String(saldo.toLocaleString("pt-BR",{maximumFractionDigits:3})),onChange:function(e){
                  var novo = Object.assign({}, assocSelecionados);
                  novo[idxIt] = Object.assign({}, selData, { qt: e.target.value });
                  setAssocSelecionados(novo);
                },style:{width:100,border:"1.5px solid #2a5298",borderRadius:6,padding:"4px 8px",fontSize:12,textAlign:"right",outline:"none"}}),
                /*#__PURE__*/React.createElement("span", {style:{fontSize:11}}, it.unidade),
                it.unidade !== itemAssociando.unid && /*#__PURE__*/React.createElement(React.Fragment, null,
                  /*#__PURE__*/React.createElement("span", {style:{fontSize:10,color:"#856404",marginLeft:4}}, "Fator:"),
                  /*#__PURE__*/React.createElement("input", {type:"number",value:selData.fator||"1",min:"0.001",step:"0.001",onChange:function(e){
                    var novo = Object.assign({}, assocSelecionados);
                    novo[idxIt] = Object.assign({}, selData, { fator: e.target.value });
                    setAssocSelecionados(novo);
                  },style:{width:60,border:"1.5px solid #e0c060",borderRadius:6,padding:"4px 6px",fontSize:12,textAlign:"right",outline:"none"}})),
                /*#__PURE__*/React.createElement("span", {style:{fontSize:10,color:"#888",marginLeft:"auto"}}, "Saldo: ", saldo.toLocaleString("pt-BR",{maximumFractionDigits:3}))));
          })),
        /*#__PURE__*/React.createElement("div", {style:{display:"flex",gap:8,marginTop:4}},
          /*#__PURE__*/React.createElement("button", {onClick:confirmarAssoc, disabled:Object.keys(assocSelecionados).length===0, style:Object.assign({},SC.btnPri,{opacity:Object.keys(assocSelecionados).length>0?1:0.4})}, "\u2705 CONFIRMAR"),
          /*#__PURE__*/React.createElement("button", {onClick:function(){setItemAssociando(null);}, style:{background:"#f0f4ff",border:"1.5px solid #2a5298",borderRadius:7,padding:"8px 16px",fontSize:12,fontWeight:700,color:"#2a5298",cursor:"pointer"}}, "\u23ed PULAR"),
          associacoes.filter(function(a){return a.itemMapaId===itemAssociando.id;}).length > 0 && /*#__PURE__*/React.createElement("button", {onClick:function(){ var ids=associacoes.filter(function(a){return a.itemMapaId===itemAssociando.id;}).map(function(a){return a.id;}); if(onSubstituirAssociacoes) onSubstituirAssociacoes(ids,[]); setAssocSelecionados({}); setItemAssociando(null);},style:{background:"#fdeaea",border:"none",borderRadius:7,padding:"8px 12px",fontSize:12,fontWeight:700,color:"#c0392b",cursor:"pointer",marginLeft:"auto"}}, "\ud83d\uddd1 REMOVER TUDO"))
      )
    )
  ),
  // Modal importação dentro do editor
  showGerEd && /*#__PURE__*/React.createElement(ModalGerenciarOrcamento, {
    open: showGerEd,
    onClose: function(){ setShowGerEd(false); setObraGerEd(null); },
    obra: obraGerEd,
    orcamentoAtual: obraGerEd ? calcOrcComConsumo(orcamentos[obraGerEd]||null, obraGerEd, associacoes, mapas) : null,
    associacoes: associacoes,
    mapas: mapas,
    onSalvar: function(dados){ if(onSaveOrcamento) onSaveOrcamento(obraGerEd,dados); }
  }),
  showImpEd && /*#__PURE__*/React.createElement(ModalImportarOrcamento, {
    open: showImpEd,
    onClose: function(){ setShowImpEd(false); setObraImpEd(null); },
    obra: obraImpEd,
    orcamentoAtual: obraImpEd?(orcamentos[obraImpEd]||null):null,
    onSalvar: function(dados){ if(onSaveOrcamento) onSaveOrcamento(obraImpEd,zerarConsumido(dados)); setShowImpEd(false); }
  }),
  obsPopupFornecedor && /*#__PURE__*/React.createElement("div", {
    onClick: function(e){ e.stopPropagation(); }, // clique DENTRO do popup não deve fechá-lo
    style: {
      position: "fixed", top: 70, left: "50%", transform: "translateX(-50%)",
      zIndex: 9500, background: "#fff", border: "2px solid #f0a500", borderRadius: 10,
      boxShadow: "0 8px 28px rgba(0,0,0,0.25)", maxWidth: 480, width: "90%",
      padding: "14px 18px", maxHeight: "60vh", display: "flex", flexDirection: "column", gap: 8
    }
  },
    /*#__PURE__*/React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 } },
      /*#__PURE__*/React.createElement("div", { style: { fontWeight: 800, fontSize: 13, color: "#b87800" } },
        "\ud83d\udcdd OBSERVA\xc7\xd5ES \u2014 ", obsPopupFornecedor.nome),
      /*#__PURE__*/React.createElement("span", {
        onClick: function(){ setObsPopupFornecedor(null); },
        style: { cursor: "pointer", color: "#999", fontSize: 16, lineHeight: "16px" }
      }, "\u2715")
    ),
    /*#__PURE__*/React.createElement("div", {
      style: { fontSize: 12.5, color: "#333", whiteSpace: "pre-wrap", overflowY: "auto", textTransform: "none", lineHeight: 1.5 }
    }, obsPopupFornecedor.texto)
  ),
  // NOVO (pedido do Claudio — anexar PDF/Excel, 30/09/2026): painel de anexos — lista, envia e
  // exclui arquivos de um fornecedor (anexosAbertoPara.tipo==="forn") ou gerais do mapa
  // (tipo==="geral"). Fundo escurecido + fecha ao tocar fora, mesmo padrão já usado no painel de
  // backups do mapa logo abaixo — não inventa um jeito novo de abrir/fechar popup.
  anexosAbertoPara && /*#__PURE__*/React.createElement("div", {
    style: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.45)", zIndex: 9900, display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "60px 16px 16px" },
    onClick: function (e) { if (e.target === e.currentTarget) { setAnexosAbertoPara(null); setAnexosErro(""); setAnexosOk(""); } }
  }, /*#__PURE__*/React.createElement("div", {
    style: { background: "#fff", border: "2px solid #f0a500", borderRadius: 10, boxShadow: "0 8px 28px rgba(0,0,0,0.25)", maxWidth: 420, width: "100%", overflow: "hidden", maxHeight: "100%", display: "flex", flexDirection: "column" }
  },
    /*#__PURE__*/React.createElement("div", {
      style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "12px 16px", background: "#fff8ec", borderBottom: "1px solid #f0dba0", flexShrink: 0 }
    },
      /*#__PURE__*/React.createElement("span", { style: { fontWeight: 800, fontSize: 13, color: "#b87800" } },
        "📎 ARQUIVOS — ", anexosAbertoPara.tipo === "geral" ? "OBSERVA\xC7\xC3O GERAL DO MAPA" : anexosAbertoPara.fornNome),
      /*#__PURE__*/React.createElement("span", {
        onClick: function () { setAnexosAbertoPara(null); setAnexosErro(""); setAnexosOk(""); },
        style: { cursor: "pointer", color: "#999", fontSize: 16, lineHeight: "16px" }
      }, "✕")
    ),
    /*#__PURE__*/React.createElement("div", { ref: anexosListaRef, "data-anexo-lista": "1", style: { padding: "12px 16px", maxHeight: "50vh", overflowY: "auto", flex: "0 1000 auto", minHeight: 72 } },
      (function () {
        var lista = anexosDe(anexosAbertoPara);
        if (!lista.length) return /*#__PURE__*/React.createElement("div", { style: { textAlign: "center", color: "#aaa", fontSize: 11, padding: "18px 0" } }, "Nenhum arquivo anexado ainda");
        return lista.map(function (a, idx) {
          var ehPdf = a.tipo === ".pdf";
          return /*#__PURE__*/React.createElement("div", {
            key: a.caminho || idx,
            style: { display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: idx < lista.length - 1 ? "1px dotted #e4e8f4" : "none" }
          },
            /*#__PURE__*/React.createElement("div", {
              style: { width: 32, height: 32, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, flexShrink: 0, color: "#fff", fontWeight: 800, background: ehPdf ? "#c0392b" : "#1a7a43" }
            }, ehPdf ? "PDF" : "XLS"),
            /*#__PURE__*/React.createElement("div", { style: { flex: 1, minWidth: 0 } },
              /*#__PURE__*/React.createElement("div", { style: { fontSize: 11.5, fontWeight: 600, color: "#222", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, a.nome),
              /*#__PURE__*/React.createElement("div", { style: { fontSize: 9.5, color: "#999", marginTop: 1 } }, fmtBytes(a.tamanho) + " · " + fmtDataAnexo(a.criadoEm))
            ),
            /*#__PURE__*/React.createElement("div", { style: { display: "flex", gap: 6, flexShrink: 0 } },
              /*#__PURE__*/React.createElement("a", {
                href: anexoUrlPublica(a.caminho), target: "_blank", rel: "noopener noreferrer", download: a.nome, title: "Baixar",
                style: { border: "none", borderRadius: 6, width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 12, background: "#e6f4ea", color: "#186818", textDecoration: "none" }
              }, "⬇"),
              /*#__PURE__*/React.createElement("button", {
                onClick: function () { handleExcluirAnexo(anexosAbertoPara, idx); }, title: "Excluir",
                style: { border: "none", borderRadius: 6, width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 12, background: "#fdecea", color: "#c0392b" }
              }, "🗑")
            )
          );
        });
      })()
    ),
    /*#__PURE__*/React.createElement("div", { "data-anexo-rodape": "1", style: { padding: "10px 16px 14px", flex: "0 1 auto", minHeight: 0, overflowY: "auto" } },
      /*#__PURE__*/React.createElement("input", {
        type: "file", accept: ".pdf,.xlsx,.xls,.csv", multiple: true, id: "input-anexo-painel", style: { display: "none" },
        onChange: function (e) {
          // v25: copia a lista de arquivos ANTES de limpar o campo (limpar o campo esvazia a lista original)
          var arquivos = e.target.files ? Array.prototype.slice.call(e.target.files) : [];
          e.target.value = "";
          if (arquivos.length) handleUploadAnexos(anexosAbertoPara, arquivos);
        }
      }),
      /*#__PURE__*/React.createElement("button", {
        onClick: function () { document.getElementById("input-anexo-painel").click(); },
        disabled: anexosEnviando,
        style: { width: "100%", background: "#2a5298", color: "#fff", border: "none", borderRadius: 7, padding: 10, fontSize: 12, fontWeight: 700, cursor: anexosEnviando ? "default" : "pointer", opacity: anexosEnviando ? 0.6 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }
      }, anexosLote ? (anexosLoteAqui ? ("ENVIANDO " + anexosLote.atual + " DE " + anexosLote.total + "…") : ("AGUARDE — ENVIANDO " + anexosLote.atual + " DE " + anexosLote.total + " EM OUTRO ANEXO…")) : (anexosEnviando ? "ENVIANDO..." : "📎 + ADICIONAR ARQUIVO(S)")),
      anexosLoteAqui && /*#__PURE__*/React.createElement("div", { "data-anexo-progresso": "1", style: { marginTop: 8 } },
        anexosLote.total > 1 && /*#__PURE__*/React.createElement("div", { style: { height: 6, background: "#e4e8f4", borderRadius: 3, overflow: "hidden" } },
          /*#__PURE__*/React.createElement("div", { style: { height: "100%", width: Math.round(((anexosLote.atual - 1) / anexosLote.total) * 100) + "%", background: "#2a5298", transition: "width .2s" } })),
        /*#__PURE__*/React.createElement("div", { style: { fontSize: 10, color: "#666", textAlign: "center", marginTop: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, "Enviando: " + anexosLote.nome)),
      anexosOk && /*#__PURE__*/React.createElement("div", {
        "data-anexo-ok": "1",
        style: { fontSize: 10.5, color: "#186818", background: "#e6f4ea", borderRadius: 6, padding: "6px 8px", marginTop: 8 }
      }, anexosOk),
      anexosErro && /*#__PURE__*/React.createElement("div", {
        "data-anexo-erro": "1",
        style: { fontSize: 10.5, color: "#c0392b", background: "#fdecea", borderRadius: 6, padding: "6px 8px", marginTop: 8, whiteSpace: "pre-wrap", wordBreak: "break-word", maxHeight: "min(130px, 24vh)", overflowY: "auto" }
      }, "❌ " + anexosErro),
      /*#__PURE__*/React.createElement("div", { style: { fontSize: 9.5, color: "#999", textAlign: "center", marginTop: 8, lineHeight: 1.4 } },
        "PDF ou Excel (.pdf, .xlsx, .xls, .csv) · até 15MB por arquivo · dá para selecionar vários de uma vez")
    )
  )),
  // FIX (pedido do Claudio — poder restaurar um backup de mapa, sem precisar de mim): mesmo
  // padrão visual já usado no painel de backups de cadastros/insumos, adaptado para mapa.
  showBackupsMapa && /*#__PURE__*/React.createElement("div", {
    style: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.45)", zIndex: 10000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 },
    onClick: function(e){ if (e.target === e.currentTarget) setShowBackupsMapa(false); }
  }, /*#__PURE__*/React.createElement("div", {
    style: { background: "#fff", borderRadius: 12, maxWidth: 560, width: "100%", maxHeight: "80vh", overflowY: "auto", boxShadow: "0 12px 40px rgba(0,0,0,0.3)" }
  },
    /*#__PURE__*/React.createElement("div", {
      style: { background: "#6b21a8", color: "#fff", padding: "14px 18px", borderRadius: "12px 12px 0 0", display: "flex", justifyContent: "space-between", alignItems: "center" }
    },
      /*#__PURE__*/React.createElement("span", { style: { fontWeight: 700, fontSize: 14 } }, "\ud83d\udd52 C\u00d3PIAS DE SEGURAN\u00c7A \u2014 ESTE MAPA"),
      /*#__PURE__*/React.createElement("span", { onClick: function(){ setShowBackupsMapa(false); }, style: { cursor: "pointer", fontSize: 18 } }, "\u2715")
    ),
    /*#__PURE__*/React.createElement("div", { style: { padding: 18 } },
      /*#__PURE__*/React.createElement("div", { style: { fontSize: 11.5, color: "#666", marginBottom: 14 } },
        "Guardadas automaticamente a cada salvamento deste mapa, ao sair da aba, e a cada 10 minutos. Sempre as 5 mais recentes."
      ),
      carregandoBackupsMapa && /*#__PURE__*/React.createElement("div", { style: { textAlign: "center", padding: 20, color: "#999", fontSize: 12 } }, "Carregando..."),
      !carregandoBackupsMapa && listaBackupsMapa && listaBackupsMapa.length === 0 && /*#__PURE__*/React.createElement("div", { style: { textAlign: "center", padding: 20, color: "#999", fontSize: 12 } }, "Nenhuma c\u00f3pia ainda \u2014 ser\u00e1 criada automaticamente conforme voc\u00ea usa o sistema."),
      !carregandoBackupsMapa && listaBackupsMapa && listaBackupsMapa.map(function(bk){
        var dataFormatada = new Date(bk.atualizado_em).toLocaleString('pt-BR');
        return /*#__PURE__*/React.createElement("div", {
          key: bk.id,
          style: { border: "1px solid #e4d5f7", borderRadius: 8, padding: "10px 12px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }
        },
          /*#__PURE__*/React.createElement("div", { style: { fontSize: 12 } },
            /*#__PURE__*/React.createElement("div", { style: { fontWeight: 700, color: "#333" } }, dataFormatada),
            /*#__PURE__*/React.createElement("div", { style: { color: "#777", marginTop: 2 } }, "\ud83d\udce6 " + bk.qtdItens + " item(ns) \u00b7 \ud83c\udfe2 " + bk.qtdFornecedores + " fornecedor(es)")
          ),
          /*#__PURE__*/React.createElement("button", {
            onClick: function(){ handleRestaurarBackupMapa(bk.id); },
            disabled: restaurandoMapa,
            style: { background: "#6b21a8", color: "#fff", border: "none", borderRadius: 6, padding: "7px 12px", fontSize: 11, fontWeight: 700, cursor: restaurandoMapa ? "default" : "pointer", opacity: restaurandoMapa ? 0.6 : 1, whiteSpace: "nowrap" }
          }, restaurandoMapa ? "\u23f3..." : "RESTAURAR")
        );
      }),
      resultadoRestauracaoMapa && /*#__PURE__*/React.createElement("div", {
        style: { marginTop: 12, padding: "10px 12px", borderRadius: 8, fontSize: 11.5,
          background: resultadoRestauracaoMapa.ok ? "#eafaf0" : "#fff3e0",
          border: "1px solid " + (resultadoRestauracaoMapa.ok ? "#a5d6a7" : "#ffcc80"),
          color: resultadoRestauracaoMapa.ok ? "#0e7a3f" : "#b35c00" }
      }, resultadoRestauracaoMapa.ok
          ? ("\u2714 Mapa restaurado: " + resultadoRestauracaoMapa.qtdItens + " item(ns), " + resultadoRestauracaoMapa.qtdFornecedores + " fornecedor(es).")
          : ("\u26a0 " + (resultadoRestauracaoMapa.motivo || "N\u00e3o foi poss\u00edvel restaurar."))
      )
    )
  )),
  showCadEditor && /*#__PURE__*/React.createElement(BancoSobreRobo, { sobre: !!showAdicionarVarios || !!showMapaAuto }, /*#__PURE__*/React.createElement(CadastrosModal, {
    open: showCadEditor,
    onClose: function onClose() { setShowCadEditor(false); },
    cadastros: cadastros,
    onAdd: addCadastro,
    onRemove: removeCadastro || function(){},
    onEdit: editCadastro || function(){},
    onSetObs: setObsFornecedor,
    // FIX (bug real encontrado — Claudio relatou que Vendedor/Formas de Pagamento não salvavam
    // ao abrir o Banco de Cadastros de DENTRO de um mapa aberto): este é um SEGUNDO local que
    // abre o mesmo CadastrosModal, separado da listagem principal. As duas props abaixo já
    // existiam na listagem principal (mapacot-9-app.js), mas foram esquecidas aqui — sem elas,
    // o modal caía no substituto vazio (função que não faz nada), então o clique em "SALVAR
    // VENDEDOR"/"SALVAR FORMAS DE PAGAMENTO" fechava o painel sem persistir nada, sem erro
    // nenhum aparecer. Mesmas funções já usadas no outro local, só propagadas até aqui também.
    onSetVendedor: setVendedorFornecedor,
    onSetVendedorEFormasPagamentoEmLote: setVendedorEFormasPagamentoEmLote,
    onListarBackups: sbListarBackupsCadastros,
    onRestaurarBackup: restaurarBackupCadastros,
    onListarBackupsInsumos: sbListarBackupsInsumos,
    onRestaurarBackupInsumos: restaurarBackupInsumos,
    onSetFormasPagamento: setFormasPagamentoFornecedor,
    mapas: mapas,
    orcamentos: orcamentos,
    onImportarOrcamento: function(obra){ setShowCadEditor(false); setTimeout(function(){ setObraImpEd(obra); setShowImpEd(true); }, 200); },
    onLimparOrcamento: onLimparOrcamento,
    onGerenciarOrcamento: function(obra){ setShowCadEditor(false); setTimeout(function(){ setObraGerEd(obra); setShowGerEd(true); }, 200); }
  })),
  pctMassa && /*#__PURE__*/React.createElement(PctMassaSegura, { onErro: function () { setPctMassa(null); } }, /*#__PURE__*/React.createElement(ModalPctMassa, { nome: pctMassa.nome, comPreco: pctMassa.comPreco, total: pctMassa.total, onClose: function () { setPctMassa(null); }, onAplicar: function (s) { aplicarPctEmMassa(pctMassa.fid, s); setPctMassa(null); } })),
  showAudMapa && /*#__PURE__*/React.createElement(AuditoriaMapaSegura, { onErro: function () { setShowAudMapa(false); } }, /*#__PURE__*/React.createElement(BancoSobreRobo, { sobre: !!showAdicionarVarios }, /*#__PURE__*/React.createElement(ReportsModal, {
    open: true,
    onClose: function onClose() { setShowAudMapa(false); },
    mapas: mapas,
    currentMapa: mapa,
    cadastros: cadastros,
    orcamentos: orcamentos,
    associacoes: associacoes,
    abaInicial: "auditoria",
    mapaNumInicial: mapa.numero
  }))),
  showCasar && /*#__PURE__*/React.createElement(ModalCasarInsumos, {
    mapa: mapa, itens: itens,
    aprendizadosConta: aprendizadosConta, aprendizadosUnidade: aprendizadosUnidade,
    onContaSalva: registrarAprendizadoConta, onContaEsquecida: esquecerAprendizadoConta,
    onClose: function(){ setShowCasar(false); },
    onAprendizadoSalvo: registrarAprendizado,
    onConfirm: function(ligs) {
      Object.keys(ligs).forEach(function(itemMapaId) {
        var lig=ligs[itemMapaId];
        setPrecoDireto(itemMapaId, lig.fornId, fmtBRL(lig.preco));
      });
      setDetalhesDoOrcamento(ligs); // v16: a descrição do orçamento acompanha cada valor (Detalhe)
      setShowCasar(false);
    }
  }),
  showLerIA && /*#__PURE__*/React.createElement(ModalLerComIA, {
    mapa: mapa, itens: itens,
    aprendizados: aprendizados,
    aprendizadosConta: aprendizadosConta, aprendizadosUnidade: aprendizadosUnidade,
    onContaSalva: registrarAprendizadoConta, onContaEsquecida: esquecerAprendizadoConta,
    insumoSinonimos: cadastros.insumoSinonimos || {},
    onClose: function(){ setShowLerIA(false); },
    onAprendizadoSalvo: registrarAprendizado,
    onConfirm: function(ligs) {
      var qtdLigs = Object.keys(ligs).length;
      var qtdComConta = Object.keys(ligs).filter(function(k){ return !!ligs[k].conta; }).length;
      logEventoDiag("LER COM IA: " + qtdLigs + " pre\u00e7o(s) importado(s) para o mapa " + (mapa.numero != null ? mapa.numero : "?") + (qtdComConta ? " (" + qtdComConta + " com conta)" : ""));
      Object.keys(ligs).forEach(function(itemMapaId) {
        var lig=ligs[itemMapaId];
        setPrecoDireto(itemMapaId, lig.fornId, fmtBRL(lig.preco));
      });
      setDetalhesDoOrcamento(ligs); // v16: a descrição do orçamento acompanha cada valor (Detalhe)
      setShowLerIA(false);
    },
    onIaUso: function(d){ setIaUsoDia(function(prev){ return { leituras: prev.leituras+1, custo: prev.custo+(d.custo||0) }; }); }
  }),
  // ── JANELA DE TRANSFERÊNCIA EM LOTE (ícone 📦) ─────────────────────────────
  almoxLote && /*#__PURE__*/React.createElement(ModalAlmoxLote, {
    itens: mapa.itens || [],
    dadosMap: itensAtendidosMap,
    almox: mapa.almox || {},
    titulo: "MAPA " + (mapa.numero != null ? mapa.numero : "") + (mapa.obra ? " · " + mapa.obra : ""),
    itemFoco: almoxLote.foco,
    onTransferir: function(lista){ almoxRegistrarLote(lista); },
    onHistorico: function(itemId){ setAlmoxItemId(itemId); },
    onClose: function(){ setAlmoxLote(null); }
  }),
  // ── JANELA DO ALMOXARIFADO (ícone 📦 da coluna COMPRA) ──────────────────────
  almoxItemId && (function(){
    var _itAlmox = (mapa.itens||[]).find(function(i){ return i.id === almoxItemId; });
    if (!_itAlmox) return null;
    return /*#__PURE__*/React.createElement(ModalAlmox, {
      item: _itAlmox,
      dados: itensAtendidosMap[almoxItemId] || {},
      lista: ((mapa.almox||{})[almoxItemId]) || [],
      onRegistrar: function(reg){ almoxRegistrar(almoxItemId, reg); },
      onEstornar: function(regId){ almoxEstornar(almoxItemId, regId); },
      onClose: function(){ setAlmoxItemId(null); }
    });
  })(),
  // ── TOOLTIP ITEM ATENDIDO ─────────────────────────────────────────────────
  tooltipItemId && /*#__PURE__*/React.createElement('div', {
    onClick: function(){ setTooltipItemId(null); },
    style:{ position:'fixed',top:0,left:0,right:0,bottom:0,zIndex:9999,background:'rgba(0,0,0,0.4)',display:'flex',alignItems:'center',justifyContent:'center',overscrollBehavior:'none' }
  },
    /*#__PURE__*/React.createElement('div', {
      style:{ background:'#fff',borderRadius:8,padding:'16px 20px',maxWidth:340,boxShadow:'0 8px 24px rgba(0,0,0,0.3)',border:'2px solid #3B6D11' }
    },
      /*#__PURE__*/React.createElement('div', { style:{fontWeight:'bold',fontSize:12,color:'#3B6D11',marginBottom:10} }, (itensAtendidosMap[tooltipItemId]&&!itensAtendidosMap[tooltipItemId].atendido)
        ? ((itensAtendidosMap[tooltipItemId].qtAlmox>0 ? 'ATENDIMENTO PARCIAL' : 'PEDIDO PARCIAL') + ' \u2014 ' + fmtQtdSaldo(itensAtendidosMap[tooltipItemId].qtPedida + (itensAtendidosMap[tooltipItemId].qtAlmox||0)) + ' de ' + fmtQtdSaldo(itensAtendidosMap[tooltipItemId].qtTotal) + ' (falta ' + fmtQtdSaldo(Math.max(0, itensAtendidosMap[tooltipItemId].qtTotal - itensAtendidosMap[tooltipItemId].qtPedida - (itensAtendidosMap[tooltipItemId].qtAlmox||0))) + ')')
        : '\uD83D\uDD12 ITEM TOTALMENTE ATENDIDO'),
      (itensAtendidosMap[tooltipItemId]&&itensAtendidosMap[tooltipItemId].pedidos||[]).map(function(p, i){
        return /*#__PURE__*/React.createElement('div', { key:i, style:{fontSize:11,color:'#333',padding:'4px 0',borderBottom:'1px solid #eee'} },
          /*#__PURE__*/React.createElement('strong', { style:{color:'#7c3aed'} }, p.num),
          ' \u00B7 ' + p.forn + ' \u00B7 ' + p.qt + ' un',
          /*#__PURE__*/React.createElement('span', { style:{background:'#EAF3DE',color:'#3B6D11',padding:'1px 6px',borderRadius:99,fontSize:9,marginLeft:6} }, p.status)
        );
      }),
      (itensAtendidosMap[tooltipItemId]&&itensAtendidosMap[tooltipItemId].almox||[]).map(function(r, i){
        return /*#__PURE__*/React.createElement('div', { key:'al'+i, style:{fontSize:11,color:'#333',padding:'4px 0',borderBottom:'1px solid #eee'} },
          /*#__PURE__*/React.createElement('strong', { style:{color:'#1a4aa0'} }, 'ALMOXARIFADO'),
          ' \u00B7 ' + fmtQtdSaldo(r.qt) + ' un \u00B7 ' + fmtDataAlmox(r.data) + (r.por ? ' \u00B7 ' + r.por : '') + (r.obs ? ' \u00B7 ' + r.obs : '')
        );
      }),
      /*#__PURE__*/React.createElement('div', { style:{marginTop:10,fontSize:10,color:'#888',textAlign:'center'} }, 'Toque fora para fechar')
    )
  ),
  // ── MODAL STEP 1 — Seleção de Itens para Pedido ──────────────────────────
  showPedidoModal && /*#__PURE__*/React.createElement(ModalPedidoStep1, {
    mapa: mapa,
    itens: itensCombinadosPO,
    mapasDaMesmaObra: mapasDaMesmaObra,
    mapasAdicionaisPO: mapasAdicionaisPO,
    onAdicionarMapa: function(mapaId){ setMapasAdicionaisPO(function(prev){ return prev.indexOf(mapaId)>=0 ? prev : prev.concat([mapaId]); }); },
    onRemoverMapa: function(mapaId){
      setMapasAdicionaisPO(function(prev){ return prev.filter(function(id){ return id!==mapaId; }); });
      // FIX: ao remover um mapa da seleção, também desmarca (se estiverem marcados) os itens
      // que vieram dele — evita ficar com itens "fantasmas" selecionados de um mapa que o
      // usuário decidiu não incluir mais.
      var m = (mapas||[]).find(function(mm){ return mm && mm.id === mapaId; });
      var idsDoMapa = m ? (m.itens||[]).map(function(it){ return it.id; }) : [];
      setItensSelecionadosPO(function(prev){ return prev.filter(function(id){ return idsDoMapa.indexOf(id)<0; }); });
    },
    pedidos: pedidos,
    itensSelecionados: itensSelecionadosPO,
    onToggle: function(id){ setItensSelecionadosPO(function(prev){ var n=prev.slice(); var i=n.indexOf(id); if(i>=0) n.splice(i,1); else n.push(id); return n; }); },
    onToggleAll: function(ids){ setItensSelecionadosPO(ids); },
    onClose: function(){ setShowPedidoModal(false); setMapasAdicionaisPO([]); },
    onContinuar: function(){
      var cfg = {};
      itensSelecionadosPO.forEach(function(id){
        cfg[id] = [{ fornId:'', fornNome:'', vlUnit:0, qt:'', obs:'' }];
      });
      setPedidoConfig(cfg);
      setShowPedidoModal(false);
      setShowPedidoConfig(true);
    }
  }),
  // ── MODAL STEP 2 — Configurar Fornecedor e Quantidade ──────────────────
  showPedidoConfig && /*#__PURE__*/React.createElement(ModalPedidoStep2, {
    mapa: mapa,
    itens: itensCombinadosPO,
    mapas: mapas,
    pedidos: pedidos,
    config: pedidoConfig,
    onConfig: setPedidoConfig,
    poFinanceiro: poFinanceiro,
    onFinanceiro: setPoFinanceiro,
    observacaoInicial: '',
    onVoltar: function(){ setShowPedidoConfig(false); setShowPedidoModal(true); },
    onClose: function(){ setShowPedidoConfig(false); setMapasAdicionaisPO([]); },
    onGerar: function(config, finConfig, onDone, formaPagamento, obsPedido){
      // Agrupar por fornecedor
      var grupos = {};
      Object.keys(config).forEach(function(itemId){
        var item = itensCombinadosPO.find(function(i){ return i.id === itemId; });
        if (!item) return;
        (config[itemId]||[]).forEach(function(linha){
          if (!linha.fornId || !linha.qt || Number(linha.qt)<=0) return;
          var k = linha.fornId;
          if (!grupos[k]) grupos[k] = { fornId: linha.fornId, fornNome: linha.fornNome, itens: [] };
          var vlUnit = Number(linha.vlUnit)||0;
          var qtN = Number(linha.qt)||0;
          var existingItem = grupos[k].itens.find(function(i){ return i.item_id === item.id; });
          if (existingItem) {
            existingItem.qt_pedida += qtN;
            existingItem.vl_total  += vlUnit * qtN;
          } else {
            grupos[k].itens.push({
              item_id: item.id,
              descricao: item.descricao||'',
              detalhe: item.detalhe||'',
              unid: item.unid||'',
              qt_pedida: qtN,
              qt_total: parseNumBR(item.qt)||0,
              vl_unit: vlUnit,
              vl_total: vlUnit * qtN,
              // FIX (implementação alinhada com layout aprovado): grava de qual mapa este item
              // específico veio — necessário porque itens de um mesmo pedido agora podem vir de
              // mapas diferentes. Usa o mapa aberto como reserva de segurança (nunca fica sem
              // valor), mas na prática sempre vem de "_mapaOrigemId/_mapaOrigemNumero", que a
              // lista combinada preenche para TODO item, seja do mapa aberto ou de outro incluído.
              mapa_id: item._mapaOrigemId || mapa.id,
              mapa_numero: item._mapaOrigemNumero != null ? item._mapaOrigemNumero : mapa.numero
            });
          }
        });
      });
      var fornLista = Object.values(grupos);
      if (!fornLista.length) { alert('Nenhum item com fornecedor e quantidade preenchidos.'); if(onDone) onDone(); return; }
      // Verificar itens com preço zero
      var itensPrecoZero = [];
      fornLista.forEach(function(g){
        g.itens.forEach(function(it){
          if((it.vl_unit===0||!it.vl_unit) && it.qt_pedida>0){
            itensPrecoZero.push('• '+it.descricao+(it.detalhe?' ('+it.detalhe+')':'')+' — '+g.fornNome);
          }
        });
      });
      if(itensPrecoZero.length>0){
        if(!confirm('⚠️ Atenção! Os itens abaixo estão com preço unitário ZERO:\n\n'+itensPrecoZero.join('\n')+'\n\nIsso pode indicar que o preço não está cadastrado para este fornecedor.\n\nDeseja gerar o pedido assim mesmo?')){
          if(onDone) onDone(); return;
        }
      }
      sbGetNextNumeroPO().then(function(nextNum){
        // Garantir que o número é maior que qualquer PO local existente
        var maxLocal = (pedidos||[]).reduce(function(max,p){ return Math.max(max, Number(p.numero)||0); }, 0);
        var safeNext = Math.max(nextNum, maxLocal + 1);
        var promises = fornLista.map(function(g, idx){
          var num = safeNext + idx;
          var subtotal = g.itens.reduce(function(s,i){ return s + i.vl_total; }, 0);
          var fin = (finConfig||{})[g.fornId] || {};
          var descVal  = parsePOVal(fin.desconto),  descMode  = fin.desconto_mode||'%';
          var acrVal   = parsePOVal(fin.acrescimo), acrMode   = fin.acrescimo_mode||'%';
          var freteVal = parsePOVal(fin.frete),     freteMode = fin.frete_mode||'R$';
          var impVal   = parsePOVal(fin.impostos),  impMode   = fin.impostos_mode||'%';
          // FIX: mesma proteção das outras 2 instâncias — este é o cálculo que realmente vai para
          // o banco como valor final do pedido, então é o ponto mais crítico dos três.
          var vlDesc   = Math.max(0, descMode==='%'  ? subtotal*descVal/100  : descVal);
          var vlAcr    = Math.max(0, acrMode==='%'   ? subtotal*acrVal/100   : acrVal);
          var baseImp  = Math.max(0, subtotal - vlDesc + vlAcr);
          var vlFrete  = Math.max(0, freteMode==='%' ? subtotal*freteVal/100 : freteVal);
          var vlImp    = Math.max(0, impMode==='%'   ? baseImp*impVal/100    : impVal);
          var total    = baseImp + vlImp + vlFrete;
          // FIX URGENTE (erro real reportado pelo Claudio: "Could not find the 'mapas_numeros'
          // column of 'pedidos'"): o banco de dados (Supabase) só aceita, na tabela "pedidos",
          // os campos que já existem como coluna lá — "mapas_numeros" nunca foi uma coluna,
          // então o salvamento inteiro era rejeitado. A informação de qual mapa cada item veio
          // já está segura dentro de "itens" (que aceita qualquer campo novo sem problema,
          // confirmado que já funciona) — então não precisamos duplicar isso num campo à parte
          // no pedido. Sempre que for preciso saber quais mapas estão envolvidos (só o PDF usa
          // isso), calculamos na hora a partir dos itens, sem nunca mandar esse campo pro banco.
          var po = {
            id: uid(),
            numero: num,
            mapa_id: mapa.id,
            obra: mapa.obra||'',
            fornecedor_id: g.fornId,
            fornecedor_nome: g.fornNome,
            itens: g.itens,
            observacao: obsPedido||'',
            financeiro: { 
              desconto:descVal, desconto_mode:descMode,
              acrescimo:acrVal, acrescimo_mode:acrMode,
              frete:freteVal,   frete_mode:freteMode,
              impostos:impVal,  impostos_mode:impMode
            },
            total: total,
            status: 'rascunho',
            forma_pagamento: formaPagamento||'',
            data_emissao: null,
            criado_em: new Date().toISOString()
          };
          return sbSavePedido(po).then(function(){
            logEventoDiag("PEDIDO criado: PO-" + String(po.numero).padStart(3,'0') + " — " + po.fornecedor_nome + " (" + (po.itens||[]).length + " itens, R$ " + total.toFixed(2) + ")");
            return po;
          });
        });
        Promise.all(promises).then(function(novos){
          sbGetPedidos().then(function(d){ setPedidos(d||[]); });
          setShowPedidoConfig(false);
          setMapasAdicionaisPO([]);
          if(onDone) onDone();
          alert('✅ ' + novos.length + ' pedido(s) gerado(s) com sucesso!\n' + novos.map(function(p){ return 'PO-'+String(p.numero).padStart(3,'0')+' \u2192 '+p.fornecedor_nome; }).join('\n'));
          setShowPedidos(true);
        }).catch(function(e){
          if(onDone) onDone();
          logEventoDiag("\u2716 ERRO ao gerar pedido(s): " + (e && e.message ? e.message : "falha de conex\u00e3o"));
          alert('❌ Erro ao gerar pedidos:\n' + (e.message||'Verifique sua conexão com a internet e tente novamente.'));
        });
      });
    }
  }),
  // ── TELA PEDIDOS ─────────────────────────────────────────────────────────
  // ── Modal Edição de Pedido Existente ──────────────────────────────────────
  showImportExcel && /*#__PURE__*/React.createElement(ModalImportarExcelMapa, {
    cadastrosInsumos: cadastros.insumos||[],
    aprendizados: aprendizados,
    onAprendizadoSalvo: registrarAprendizado,
    onClose: function(){ setShowImportExcel(false); },
    onConfirmar: function(itensParaImportar){
      logEventoDiag("IMPORTAR EXCEL: " + (itensParaImportar||[]).length + " item(ns) importado(s) para o mapa " + (mapa && mapa.numero != null ? mapa.numero : "?"));
      update(function (m) {
        var proximoNum = m.itens.length;
        var novos = itensParaImportar.map(function(it, i){
          return {
            id: uid(),
            num: proximoNum + i + 1,
            descricao: it.descricaoFinal,
            detalhe: "",
            qt: it.qt,
            unid: it.unid
          };
        });
        return _objectSpread(_objectSpread({}, m), {}, {
          itens: [].concat(_toConsumableArray(m.itens), novos)
        });
      });
      setShowImportExcel(false);
    }
  }),
  showEnsinarSistema && /*#__PURE__*/React.createElement(ModalEnsinarSistema, {
    cadastrosInsumos: cadastros.insumos||[],
    aprendizados: aprendizados,
    onAprendizadoSalvo: registrarAprendizado,
    onAprendizadoRemovido: desfazerAprendizado,
    onClose: function(){ setShowEnsinarSistema(false); }
  }),
  showAdicionarVarios && /*#__PURE__*/React.createElement(ModalRoboPreenchimento, {
    mapa: mapa,
    mapas: mapas,
    cadastrosInsumos: cadastros.insumos||[],
    cadastrosUnidades: cadastros.unidades||[],
    aprendizados: aprendizados,
    aprendizadosUnidade: aprendizadosUnidade,
    onRegistrarAprendizado: registrarAprendizado,
    onRegistrarAprendizadoUnidade: registrarAprendizadoUnidade,
    onAprendizadoRemovido: desfazerAprendizado,
    onAprendizadoUnidadeRemovido: desfazerAprendizadoUnidade,
    // v=14: o robô abre o MESMO Banco de Cadastros do menu "Cadastros" (mesmo componente, mesmas funções de salvar)
    onAbrirCadastros: function(){ setShowCadEditor(true); },
    bancoAberto: !!showCadEditor,
    // v=15: avisa ao robô que este mapa sabe gravar o detalhe de cada insumo (sem isto o robô nem mostra o campo)
    suportaDetalhe: true,
    onConfirmar: function(itensParaAdicionar){
      addVariosItens(itensParaAdicionar);
      setShowAdicionarVarios(false);
    },
    onClose: function(){ setShowAdicionarVarios(false); }
  }),
  showMapaAuto && /*#__PURE__*/React.createElement(ModalMapaAuto, {
    mapa: mapa,
    mapas: mapas,
    itensTravados: itensAtendidosMap,
    cadastrosInsumos: cadastros.insumos||[],
    cadastrosUnidades: cadastros.unidades||[],
    cadastrosFornecedores: cadastros.fornecedores||[],
    aprendizados: aprendizados,
    aprendizadosUnidade: aprendizadosUnidade,
    aprendizadosConta: aprendizadosConta,
    memoriaCnpj: aprendizadosCnpj,
    onRegistrarAprendizado: registrarAprendizado,
    onRegistrarAprendizadoUnico: registrarAprendizadoUnico,
    onRestaurarAprendizadoLista: restaurarAprendizadoLista,
    onRegistrarAprendizadoUnidade: registrarAprendizadoUnidade,
    onAprendizadoRemovido: desfazerAprendizado,
    onAprendizadoUnidadeRemovido: desfazerAprendizadoUnidade,
    onContaSalva: registrarAprendizadoConta,
    onContaEsquecida: esquecerAprendizadoConta,
    onCnpjSalvo: registrarCnpj,
    onCnpjEsquecido: esquecerCnpj,
    onAbrirCadastros: function(){ setShowCadEditor(true); },
    bancoAberto: !!showCadEditor,
    onBackupAntes: function(){ return sbBackupMapa(mapaRef.current.id, mapaRef.current); },
    onAplicarNoMapa: aplicarMapaAuto,
    onDesfazerNoMapa: desfazerMapaAuto,
    cadastrosRodape: { fornecedorVendedor: cadastros.fornecedorVendedor||{}, fornecedorFormasPagamento: cadastros.fornecedorFormasPagamento||{} },
    onAplicarRodape: aplicarRodapeAuto,
    onDesfazerRodape: desfazerRodapeAuto,
    onAbrirAlmox: function(){ setAlmoxLote({ foco: null }); },
    onCriarPedido: function(){ setItensSelecionadosPO([]); setPedidoConfig({}); setPoFinanceiro({}); setShowPedidoModal(true); },
    onIaUso: function(d){ setIaUsoDia(function(prev){ return { leituras: prev.leituras+1, custo: prev.custo+(d.custo||0) }; }); },
    onClose: function(){ setShowMapaAuto(false); }
  }),
  showPedidoEdicao && poEmEdicao && /*#__PURE__*/React.createElement(ModalPedidoStep2, {
    mapa: mapa,
    itens: itensEdicaoComNovos,
    itensPedidoOriginal: poEmEdicao.itens||[],
    poEdicao: poEmEdicao,
    itensNovosIds: novosEdicao.map(function(x){ return x.item.id; }),
    onAdicionarItens: function(){
      // atualiza os pedidos ao abrir (só troca a lista se a leitura deu certo — nunca zera por falha)
      sbGetPedidosComStatus().then(function(res){ if (res && res.ok) setPedidos(res.lista||[]); });
      setShowAdicionarItensPO(true);
    },
    mapas: mapas,
    // FIX CRÍTICO: excluir o próprio pedido do cálculo de "já pedido" — senão o sistema
    // conta a quantidade que está sendo editada como se já tivesse sido processada,
    // fazendo o "pendente" aparecer 0 e gerando avisos incorretos.
    pedidos: (pedidos||[]).filter(function(p){ return p.id !== poEmEdicao.id; }),
    modoEdicao: true,
    formaPagamentoInicial: poEmEdicao.forma_pagamento||'',
    observacaoInicial: poEmEdicao.observacao||'',
    config: configEdicao,
    onConfig: setConfigEdicao,
    poFinanceiro: poFinanceiro,
    onFinanceiro: setPoFinanceiro,
    onVoltar: function(){},
    onClose: function(){ setShowPedidoEdicao(false); setPoEmEdicao(null); setPoFinanceiro({}); setConfigEdicao({}); setItensNovosEdicao([]); setShowAdicionarItensPO(false); },
    onGerar: function(config, finConfig, onDone, formaPagamento, obsPedido){
      // Modo edição: recalcula itens e total a partir do config atual (igual ao fluxo novo)
      var itensEditados = [];
      var sub = 0;
      Object.keys(config).forEach(function(itemId){
        // NOVO (09/10/2026 — itens esquecidos): item trazido nesta edição. Grava com os dados do PRÓPRIO
        // item e do mapa DELE (mapa_id/mapa_numero), mesmo que não seja o mapa aberto agora — o ramo
        // antigo abaixo descartaria em silêncio um item que não está no mapa aberto.
        var novoRef = novosEdicaoPorId[itemId];
        if (novoRef) {
          (config[itemId]||[]).forEach(function(linha){
            if(!linha.qt || Number(linha.qt)<=0) return;
            var vlUnitN = Number(linha.vlUnit)||0;
            var qtNN = Number(linha.qt)||0;
            var vlTotN = vlUnitN * qtNN;
            sub += vlTotN;
            var existenteN = itensEditados.find(function(i){ return i.item_id === itemId; });
            if (existenteN) {
              existenteN.qt_pedida += qtNN;
              existenteN.vl_total += vlTotN;
            } else {
              itensEditados.push({
                item_id: itemId,
                descricao: novoRef.item.descricao||'',
                detalhe: novoRef.item.detalhe||'',
                unid: novoRef.item.unid||'',
                qt_pedida: qtNN,
                qt_total: parseNumBR(novoRef.item.qt)||0,
                vl_unit: vlUnitN,
                vl_total: vlTotN,
                mapa_id: novoRef.mapa.id,
                mapa_numero: novoRef.mapa.numero
              });
            }
          });
          return;
        }
        var item = ((mapa && mapa.itens)||[]).find(function(i){ return i.id===itemId; });
        if(!item) {
          // FIX (2ª parte do mesmo bug — achado ao testar a correção anterior): item de outro
          // mapa — antes disso, o código usava os dados ORIGINAIS do pedido sem olhar pra
          // "config" (o estado que a tela edita), ou seja, mudar a quantidade na tela parecia
          // funcionar (aparecia o número novo), mas ao salvar, a mudança era descartada
          // silenciosamente e o valor antigo voltava. Agora usa a MESMA lógica do bloco de baixo
          // (que já funcionava certo pra itens do mapa aberto): pega a quantidade/valor que estão
          // de fato em "config" agora — só usa a descrição/detalhe/unidade originais do pedido,
          // que não são editáveis nesse fluxo mesmo (não mudam, só a quantidade muda aqui).
          var itOrig = (poEmEdicao.itens||[]).find(function(i){ return i.item_id===itemId; });
          if (!itOrig) return;
          (config[itemId]||[]).forEach(function(linha){
            if(!linha.qt || Number(linha.qt)<=0) return;
            var vlUnit = Number(linha.vlUnit)||Number(itOrig.vl_unit)||0;
            var qtN = Number(linha.qt)||0;
            var vlTot = vlUnit * qtN;
            sub += vlTot;
            var existente = itensEditados.find(function(i){ return i.item_id === itemId; });
            if (existente) {
              existente.qt_pedida += qtN;
              existente.vl_total += vlTot;
            } else {
              itensEditados.push({
                item_id: itemId,
                descricao: itOrig.descricao||'',
                detalhe: itOrig.detalhe||'',
                unid: itOrig.unid||'',
                qt_pedida: qtN,
                qt_total: Number(itOrig.qt_total)||0,
                vl_unit: vlUnit,
                vl_total: vlTot,
                // FIX (achado ao testar "editar um pedido que já nasceu com itens de vários
                // mapas" — a origem estava se perdendo ao salvar uma edição): usa a origem já
                // salva no próprio pedido (itOrig.mapa_id/numero) — reserva de segurança pro
                // mapa aberto agora, caso o pedido seja de antes dessa informação existir.
                mapa_id: itOrig.mapa_id || mapa.id,
                mapa_numero: itOrig.mapa_numero != null ? itOrig.mapa_numero : mapa.numero
              });
            }
          });
          return;
        }
        (config[itemId]||[]).forEach(function(linha){
          if(!linha.fornId || !linha.qt || Number(linha.qt)<=0) return;
          var vlUnit = Number(linha.vlUnit)||0;
          var qtN = Number(linha.qt)||0;
          var vlTot = vlUnit * qtN;
          sub += vlTot;
          // FIX 3: mesclar se já existir entrada para este item (igual ao fluxo de criação)
          var existente = itensEditados.find(function(i){ return i.item_id === item.id; });
          if (existente) {
            existente.qt_pedida += qtN;
            existente.vl_total += vlTot;
          } else {
            itensEditados.push({
              item_id: item.id,
              descricao: item.descricao||'',
              detalhe: item.detalhe||'',
              unid: item.unid||'',
              qt_pedida: qtN,
              qt_total: parseNumBR(item.qt)||0,
              vl_unit: vlUnit,
              vl_total: vlTot,
              // FIX (mesma correção do bloco acima): este item foi encontrado dentro de
              // "mapa.itens" (o mapa aberto agora), então pertence a ele com certeza.
              mapa_id: mapa.id,
              mapa_numero: mapa.numero
            });
          }
        });
      });
      var _novosParaSalvar = Object.keys(config).filter(function(id){ return !!novosEdicaoPorId[id]; });
      var _semQt = _novosParaSalvar.filter(function(id){ return !(config[id]||[]).some(function(l){ return Number(l.qt) > 0; }); });
      if (_semQt.length) {
        if(onDone) onDone();
        alert('Item novo sem quantidade:\n\n' + _semQt.map(function(id){ return '• ' + (novosEdicaoPorId[id].item.descricao || id); }).join('\n') + '\n\nInforme a quantidade ou remova o item do pedido.');
        return;
      }
        if(itensEditados.length === 0){
          if(onDone) onDone();
          alert('\u274C O pedido deve ter pelo menos um insumo. Adicione itens antes de salvar.');
          return;
        }
      // FIX 4 (Claudio, 05/08): a observação virou um campo único do pedido inteiro (não mais
      // uma caixa por item que precisava ser sincronizada/agregada) — resolve de vez a série
      // de bugs anteriores, porque não existe mais cópia nenhuma para gerenciar.
      var observacaoFinal = obsPedido||'';
      var fin = (finConfig||{})[poEmEdicao.fornecedor_id]||{};
      var dV=parsePOVal(fin.desconto), dM=fin.desconto_mode||'%';
      var aV=parsePOVal(fin.acrescimo), aM=fin.acrescimo_mode||'%';
      var fV=parsePOVal(fin.frete), fM=fin.frete_mode||'R$';
      var iV=parsePOVal(fin.impostos), iM=fin.impostos_mode||'%';
      // FIX: mesma proteção já aplicada nas outras 3 instâncias deste cálculo (tela de criar, PDF
      // oficial, salvamento ao criar) — esta é a 4ª instância, no fluxo de EDITAR um pedido já
      // existente, que tinha escapado da correção anterior por ser um caminho de código separado.
      var vlD=Math.max(0, dM==='%'?sub*dV/100:dV), vlA=Math.max(0, aM==='%'?sub*aV/100:aV);
      var base=Math.max(0, sub-vlD+vlA);
      var vlF=Math.max(0, fM==='%'?sub*fV/100:fV), vlI=Math.max(0, iM==='%'?base*iV/100:iV);
      var total=base+vlI+vlF;
      var campos = {
        itens: itensEditados,
        financeiro: {desconto:dV,desconto_mode:dM,acrescimo:aV,acrescimo_mode:aM,frete:fV,frete_mode:fM,impostos:iV,impostos_mode:iM},
        total: total,
        forma_pagamento: formaPagamento||'',
        observacao: observacaoFinal
      };
      var _executarSalvar = function(){
      logEventoDiag("PEDIDO editado: PO-" + String(poEmEdicao.numero).padStart(3,'0') + (_novosParaSalvar.length ? " (+" + _novosParaSalvar.length + " item(ns) novo(s))" : ""));
      sbUpdatePedido(poEmEdicao.id, campos).then(function(){
        sbGetPedidos().then(function(d){ setPedidos(d||[]); });
        setShowPedidoEdicao(false);
        setPoEmEdicao(null);
        setPoFinanceiro({});
        setConfigEdicao({});
        setItensNovosEdicao([]);
        setShowAdicionarItensPO(false);
        if(onDone) onDone();
        alert('\u2705 Pedido PO-'+String(poEmEdicao.numero).padStart(3,'0')+' atualizado com sucesso!');
      }).catch(function(e){
        if(onDone) onDone();
        logEventoDiag("\u2716 ERRO ao editar pedido PO-" + String(poEmEdicao.numero).padStart(3,'0') + ": " + (e && e.message ? e.message : "falha de conex\u00e3o"));
        alert('\u274C Erro ao salvar edi\u00e7\u00e3o do pedido. Verifique sua conex\u00e3o e tente novamente.');
      });
      };
      // Sem item novo: grava na hora, exatamente como sempre foi.
      if (!_novosParaSalvar.length) { _executarSalvar(); return; }
      // NOVO (09/10/2026 — itens esquecidos): com item novo, confere os pedidos DE NOVO antes de gravar
      // (outra pessoa pode ter pedido o mesmo item enquanto esta tela estava aberta). Falhou a leitura
      // ou ficou acima do disponível: NADA é gravado.
      var _nomesNovos = _novosParaSalvar.map(function(id){ return novosEdicaoPorId[id].item.descricao || id; });
      sbGetPedidosComStatus().then(function(res){
        if (!res || !res.ok) {
          if(onDone) onDone();
          logEventoDiag("✖ Edição do PO-" + String(poEmEdicao.numero).padStart(3,'0') + " NÃO gravada: não foi possível conferir os pedidos");
          alert('Não foi possível conferir os pedidos mais recentes (sem conexão ou falha ao ler).\n\nPor segurança, NADA foi gravado.\n\nVerifique a internet e clique em Gerar Pedidos de novo.');
          return;
        }
        var outros = (res.lista||[]).filter(function(p){ return p.id !== poEmEdicao.id; });
        var excessos = [];
        _novosParaSalvar.forEach(function(id){
          var ref = novosEdicaoPorId[id];
          var d = apDisponivel(ref.mapa, ref.item, outros);
          var q = apArred3((config[id]||[]).reduce(function(sm,l){ return sm+(Number(l.qt)||0); },0));
          if (q > d.disp) excessos.push({ desc: ref.item.descricao || id, qt: q, disp: d.disp });
        });
        if (excessos.length) {
          setPedidos(res.lista||[]);
          if(onDone) onDone();
          alert('Quantidade mudou — nada foi gravado.\n\nOs pedidos foram conferidos agora, antes de salvar:\n\n' + excessos.map(function(e){ return '• ' + e.desc + ': você digitou ' + e.qt + ', mas só há ' + e.disp + ' disponível(is) (outro pedido ou retirada do almoxarifado foi feito).'; }).join('\n') + '\n\nAjuste a quantidade e tente de novo.');
          return;
        }
        if (poEmEdicao.status === 'emitido') {
          if (!confirm('O PO-' + String(poEmEdicao.numero).padStart(3,'0') + ' já foi EMITIDO (enviado ao fornecedor).\n\nVocê está adicionando ' + _nomesNovos.length + ' item(ns): ' + _nomesNovos.join(', ') + '.\n\nDepois de salvar, será preciso enviar de novo o PDF atualizado para ' + (poEmEdicao.fornecedor_nome || 'o fornecedor') + '.\n\nSalvar mesmo assim?')) {
            if(onDone) onDone();
            return;
          }
        }
        _executarSalvar();
      });
    }
  }),
  // NOVO (09/10/2026 — itens esquecidos): janela para escolher os itens a adicionar ao pedido em edição.
  showAdicionarItensPO && poEmEdicao && /*#__PURE__*/React.createElement(ModalAdicionarItensPedido, {
    po: poEmEdicao,
    mapas: mapasComAberto,
    pedidosSemEste: (pedidos||[]).filter(function(p){ return p.id !== poEmEdicao.id; }),
    noPedido: (function(){
      var o = {};
      Object.keys(configEdicao||{}).forEach(function(id){ o[id] = apArred3((configEdicao[id]||[]).reduce(function(sm,l){ return sm+(Number(l.qt)||0); },0)); });
      return o;
    })(),
    onClose: function(){ setShowAdicionarItensPO(false); },
    onConfirmar: function(lista){
      setItensNovosEdicao(function(prev){
        var n = prev.slice();
        lista.forEach(function(x){ if (!n.some(function(r){ return r.id === x.item.id; })) n.push({ id: x.item.id, mapaId: x.mapa.id }); });
        return n;
      });
      setConfigEdicao(function(prev){
        var n = Object.assign({}, prev);
        lista.forEach(function(x){
          if (n[x.item.id]) return; // já está no pedido: nunca sobrescreve
          n[x.item.id] = [{ fornId: poEmEdicao.fornecedor_id, fornNome: poEmEdicao.fornecedor_nome, vlUnit: x.preco, qt: String(x.disp), obs: '' }];
        });
        return n;
      });
      setShowAdicionarItensPO(false);
    }
  }),
  showPedidos && /*#__PURE__*/React.createElement(TelaPedidos, {
    pedidos: pedidos,
    mapa: mapa,
    itensDoMapa: (mapa && mapa.itens)||[],
    itensAtendidosMap: itensAtendidosMap,
    obras: (function(){
      var fromCad = cadastros.obras||[];
      var fromPed = (pedidos||[]).map(function(p){ return p.obra||''; }).filter(Boolean);
      var todas = fromCad.concat(fromPed);
      return todas.filter(function(o,i){ return o && todas.indexOf(o)===i; }).sort();
    })(),
    onClose: function(){ setShowPedidos(false); },
    onRefresh: function(){ sbGetPedidos().then(function(d){ setPedidos(d||[]); }); },
    onEditarPedido: function(po){
      // Abrir Step2 em modo edição com dados do PO existente
      setPoEmEdicao(po);
      setPoFinanceiro(_defineProperty({}, po.fornecedor_id, po.financeiro||{}));
      // Inicializar configEdicao com os itens do PO
      var cfgEd = {};
      (po.itens||[]).forEach(function(it){
        cfgEd[it.item_id] = [{ fornId: po.fornecedor_id, fornNome: po.fornecedor_nome, qt: String(it.qt_pedida||''), vlUnit: it.vl_unit||0 }];
      });
      setConfigEdicao(cfgEd);
      setItensNovosEdicao([]);
      setShowAdicionarItensPO(false);
      setShowPedidos(false);
      setShowPedidoEdicao(true);
    },
    onUpdateStatus: function(id, status, statusAnterior){
      // FIX: registra data de emissão real APENAS quando é emissão de verdade (rascunho→emitido)
      // Ao desfazer recebimento (recebido→emitido), a data original NÃO é sobrescrita.
      var campos = { status: status };
      if(status === 'emitido' && statusAnterior === 'rascunho') campos.data_emissao = new Date().toISOString();
      logEventoDiag("PEDIDO status alterado: id " + id + " (" + (statusAnterior||"?") + " \u2192 " + status + ")");
      sbUpdatePedido(id, campos).then(function(){
        sbGetPedidos().then(function(d){ setPedidos(d||[]); });
      }).catch(function(e){
        logEventoDiag("\u2716 ERRO ao alterar status do pedido id " + id + ": " + (e && e.message ? e.message : "falha de conex\u00e3o"));
        window.avisarErroSalvamento('Não foi possível atualizar o status do pedido. Verifique sua conexão e tente novamente.');
      });
    },
    onPDF: function(po){ logEventoDiag("PDF pedido gerado: PO-" + String(po.numero).padStart(3,'0')); abrirPDF(buildPedidoPDF(po)); }
  })
  );
}

// ─── V4 CSS — Adicionar Vários Itens de Uma Vez (colar lista ou importar Excel) ─────────────
// FIX (pedido do Claudio — insumos recebidos em formatos variados, processo manual demorava
// cerca de 1 hora): reaproveita o motor de reconhecimento já usado em "Ler com IA" (wordScore +
// aprendizados, agora movidos pra escopo global) para cruzar cada descrição contra o CATÁLOGO
// GERAL de insumos — nunca contra o mapa aberto. Regra confirmada com o Claudio: um item que não
// bate com nada do catálogo NUNCA entra sozinho no mapa — fica separado, esperando ele decidir
// (buscar e ensinar o sistema, ou deixar de fora por enquanto).
function ModalAdicionarVariosItens(_ref_avi) {
  var cadastrosInsumos = _ref_avi.cadastrosInsumos || [];
  var cadastrosUnidades = _ref_avi.cadastrosUnidades || [];
  var aprendizados = _ref_avi.aprendizados || {};
  var aprendizadosUnidade = _ref_avi.aprendizadosUnidade || {};
  var onRegistrarAprendizado = _ref_avi.onRegistrarAprendizado || function(){};
  var onRegistrarAprendizadoUnidade = _ref_avi.onRegistrarAprendizadoUnidade || function(){};
  var onConfirmar = _ref_avi.onConfirmar || function(){};
  var onClose = _ref_avi.onClose || function(){};

  var _sAba = useState('colar'), aba = _slicedToArray(_sAba,2)[0], setAba = _slicedToArray(_sAba,2)[1];
  var _sTexto = useState(''), textoColado = _slicedToArray(_sTexto,2)[0], setTextoColado = _slicedToArray(_sTexto,2)[1];
  var _sProc = useState(false), processando = _slicedToArray(_sProc,2)[0], setProcessando = _slicedToArray(_sProc,2)[1];
  var _sErro = useState(''), erro = _slicedToArray(_sErro,2)[0], setErro = _slicedToArray(_sErro,2)[1];
  var _sResultados = useState(null), resultados = _slicedToArray(_sResultados,2)[0], setResultados = _slicedToArray(_sResultados,2)[1];
  // FIX (pedido do Claudio, 14/09): "buscaAberta"/"textoBusca" agora são indexados por
  // "idx_insumo" ou "idx_unidade" — cada item pode ter os DOIS problemas ao mesmo tempo
  // (insumo não reconhecido E unidade não reconhecida), e cada um precisa da sua própria
  // caixa de busca aberta/fechada, independente da outra.
  var _sBuscaItem = useState({}), buscaAberta = _slicedToArray(_sBuscaItem,2)[0], setBuscaAberta = _slicedToArray(_sBuscaItem,2)[1];
  var _sTextoBusca = useState({}), textoBusca = _slicedToArray(_sTextoBusca,2)[0], setTextoBusca = _slicedToArray(_sTextoBusca,2)[1];

  var processarItensBrutos = function(itensBrutos) {
    var comMatch = itensBrutos.map(function(it){
      var match = casarComCatalogoInsumos(it.descricao, cadastrosInsumos, aprendizados);
      // FIX (pedido do Claudio, 14/09 — "a unidade tem que cruzar com o banco de dados, do
      // mesmo jeito que o insumo já cruza"): antes, "it.unid" ia direto pro mapa sem checar
      // nada — aceitava qualquer texto do Excel/colado, mesmo unidade que não existisse no
      // cadastro. Agora passa pelo mesmo tipo de cruzamento que o insumo já tinha.
      var matchUnidade = casarComCatalogoUnidades(it.unid, cadastrosUnidades, aprendizadosUnidade);
      return {
        qtd: it.qtd, unidOriginal: it.unid, descricaoOriginal: it.descricao,
        match: match, matchUnidade: matchUnidade,
        decisao: (match && matchUnidade) ? 'usar' : 'pular',
        ensinarNaConfirmacao: false, ensinarUnidadeNaConfirmacao: false
      };
    });
    setResultados(comMatch);
  };

  var handleVerificarTexto = function() {
    var itensBrutos = parsearListaColada(textoColado);
    if (!itensBrutos.length) { setErro('Nenhuma linha reconhecida. Confira o formato: quantidade, unidade, descrição.'); return; }
    setErro('');
    // FIX (achado testando com o tamanho REAL do catálogo, ~19.371 insumos): comparar cada item
    // colado contra um catálogo desse tamanho pode levar 1-2 segundos — sem nenhum aviso visual,
    // a tela parece "travada" nesse intervalo, mesmo não tendo travado de verdade. O
    // "setTimeout" força o navegador a MOSTRAR o aviso de "processando" primeiro, e só DEPOIS
    // rodar a comparação pesada — sem essa técnica, o React "engoliria" a atualização de tela
    // junto com o próprio travamento, e o aviso nunca chegaria a aparecer.
    setProcessando(true);
    setTimeout(function(){
      processarItensBrutos(itensBrutos);
      setProcessando(false);
    }, 30);
  };

  var handleArquivoExcel = function(e) {
    var file = e.target.files[0]; e.target.value=''; if(!file) return;
    setProcessando(true); setErro('');
    var reader = new FileReader();
    reader.onload = function(ev){
      try {
        var wb = XLSX.read(new Uint8Array(ev.target.result), {type:'array'});
        var ws = wb.Sheets[wb.SheetNames[0]];
        var aoa = XLSX.utils.sheet_to_json(ws, {header:1, defval:''});
        var itensBrutos = [];
        for (var i=0; i<aoa.length; i++){
          var linha = aoa[i];
          var qtdNum = parseFloat(String(linha[0]||'').replace(',', '.'));
          var unid = String(linha[1]||'').trim().toUpperCase();
          var descricao = String(linha[2]||'').trim().toUpperCase();
          if (isNaN(qtdNum) || qtdNum<=0 || !unid || !descricao) continue; // linha incompleta ou cabeçalho - pula
          itensBrutos.push({ qtd: String(qtdNum).replace('.', ','), unid: unid, descricao: descricao });
        }
        setProcessando(false);
        if (!itensBrutos.length) { setErro('Nenhuma linha válida encontrada. Confira: coluna A = quantidade, B = unidade, C = descrição.'); return; }
        processarItensBrutos(itensBrutos);
      } catch(err) {
        setProcessando(false);
        setErro('Não foi possível ler o arquivo. Confirme que é um Excel válido (.xlsx ou .xls).');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  var escolherSugestao = function(idx, nomeOficial) {
    setResultados(function(prev){
      var novo = prev.slice();
      novo[idx] = _objectSpread(_objectSpread({}, novo[idx]), {}, {
        match: { oficial: nomeOficial, viaEnsinado: false, score: 1 },
        decisao: novo[idx].matchUnidade ? 'usar' : 'pular', ensinarNaConfirmacao: true
      });
      return novo;
    });
    setBuscaAberta(function(prev){ return _objectSpread(_objectSpread({}, prev), {}, _defineProperty({}, idx+'_insumo', false)); });
  };
  // FIX (pedido do Claudio, 14/09): mesmo mecanismo de "escolher sugestão e ensinar", agora
  // também para unidade — escolhida separadamente da sugestão de insumo, já que um item pode
  // precisar de ajuste nos dois ao mesmo tempo.
  var escolherSugestaoUnidade = function(idx, nomeOficial) {
    setResultados(function(prev){
      var novo = prev.slice();
      novo[idx] = _objectSpread(_objectSpread({}, novo[idx]), {}, {
        matchUnidade: { oficial: nomeOficial, viaEnsinado: false },
        decisao: novo[idx].match ? 'usar' : 'pular', ensinarUnidadeNaConfirmacao: true
      });
      return novo;
    });
    setBuscaAberta(function(prev){ return _objectSpread(_objectSpread({}, prev), {}, _defineProperty({}, idx+'_unidade', false)); });
  };

  var handleConfirmarFinal = function() {
    var paraAdicionar = [];
    (resultados||[]).forEach(function(r){
      if (r.decisao !== 'usar' || !r.match || !r.matchUnidade) return;
      if (r.ensinarNaConfirmacao) onRegistrarAprendizado(r.descricaoOriginal, r.match.oficial);
      if (r.ensinarUnidadeNaConfirmacao) onRegistrarAprendizadoUnidade(r.unidOriginal, r.matchUnidade.oficial);
      paraAdicionar.push({ qtd: r.qtd, unid: r.matchUnidade.oficial, descricao: r.match.oficial });
    });
    onConfirmar(paraAdicionar);
  };

  var reconhecidos = (resultados||[]).filter(function(r){ return r.match && r.matchUnidade; });
  var naoReconhecidos = (resultados||[]).filter(function(r){ return !r.match || !r.matchUnidade; });

  // FIX (pedido do Claudio, 14/09 — "o filtro não está puxando todos os insumos relacionados ao
  // que eu digito"): a busca manual usava .indexOf() puro — sensível a acento (buscar "TELHA"
  // não achava "TÊLHA..."). Agora usa normalizeBusca (a mesma função já usada e corrigida antes
  // no Banco de Cadastros e no autocompletar do mapa), dos dois lados da comparação. Reaproveitada
  // tanto pela busca de insumo quanto pela nova busca de unidade.
  var renderCampoBusca = function(chaveBusca, catalogo, onEscolher) {
    var termoBusca = textoBusca[chaveBusca] || '';
    var termoNorm = normalizeBusca(termoBusca);
    // FIX (pedido do Claudio, 24/09 — "o filtro não faz a busca geral, só aparece esse limite"):
    // buscar "AÇO" com catálogo de ~19 mil insumos achava dezenas de itens contendo o termo, mas
    // só mostrava os 6 primeiros em ordem alfabética — então itens como "BARRA DE AÇO..." nunca
    // apareciam, ficando atrás de vários "ABAFADOR...DE AÇO" / "ABRAÇADEIRA...DE AÇO" que vêm
    // antes no alfabeto. A busca em si já era certa (usa normalizeBusca, acha em qualquer parte
    // do nome); o problema era só cortar demais o que mostrar. Mesmo padrão já usado e testado
    // no Banco de Cadastros para listas grandes: limite de 500 (em vez de 6) + área com rolagem
    // própria, em vez de uma lista sem fim que estourasse o modal.
    var sugestoes = termoBusca.length >= 2
      ? catalogo.filter(function(nome){ return normalizeBusca(nome).indexOf(termoNorm) >= 0; }).slice(0, 500)
      : [];
    return /*#__PURE__*/React.createElement(React.Fragment, null,
      /*#__PURE__*/React.createElement('input', {
        value: termoBusca, autoFocus: true, placeholder: 'Digite pra buscar no catálogo...',
        onChange: function(e){ setTextoBusca(function(prev){ return _objectSpread(_objectSpread({}, prev), {}, _defineProperty({}, chaveBusca, e.target.value)); }); },
        style:{width:'100%',marginTop:2,padding:'6px 8px',border:'1px solid #ccc',borderRadius:5,fontSize:10.5}
      }),
      sugestoes.length > 0 && /*#__PURE__*/React.createElement('div', {
        style:{maxHeight:220,overflowY:'auto',marginTop:3}
      }, sugestoes.map(function(s, si){
        return /*#__PURE__*/React.createElement('div', {
          key: si, onClick: function(){ onEscolher(s); },
          style:{fontSize:9.5,padding:'4px 6px',background:'#fff',border:'1px solid #ddd',borderRadius:4,marginTop:si===0?0:3,cursor:'pointer'}
        }, s);
      })),
      termoBusca.length >= 2 && sugestoes.length === 0 && /*#__PURE__*/React.createElement('div', {
        style:{fontSize:9.5,color:'#999',marginTop:4}
      }, 'Nada encontrado com esse termo no catálogo.')
    );
  };
  // Uma "seção de problema" completa: rótulo + (botão pra abrir busca, ou a busca já aberta).
  // Reaproveitada tanto pra insumo quanto pra unidade — só muda o catálogo e o texto do rótulo.
  var renderSecaoProblema = function(idx, rotulo, catalogo, chaveBusca, onEscolher) {
    var estaAbertoBusca = !!buscaAberta[chaveBusca];
    return /*#__PURE__*/React.createElement('div', { style:{marginTop:8} },
      /*#__PURE__*/React.createElement('div', { style:{fontSize:9.5,color:'#b35c00',marginBottom:4} }, rotulo),
      !estaAbertoBusca && /*#__PURE__*/React.createElement('div', { style:{display:'flex',flexDirection:'column',gap:6} },
        /*#__PURE__*/React.createElement('div', {
          onClick: function(){ setBuscaAberta(function(prev){ return _objectSpread(_objectSpread({}, prev), {}, _defineProperty({}, chaveBusca, true)); }); },
          style:{background:'#eef2ff',color:'#2a5298',padding:'8px 10px',borderRadius:6,fontSize:10.5,cursor:'pointer'}
        }, '🔗 Já existe, só escrito diferente — buscar e ensinar'),
        /*#__PURE__*/React.createElement('div', {
          style:{background:'#f5f5f5',color:'#777',padding:'8px 10px',borderRadius:6,fontSize:10.5}
        }, '⏭️ Deixado de fora por enquanto (item não entra no mapa)')
      ),
      estaAbertoBusca && renderCampoBusca(chaveBusca, catalogo, onEscolher)
    );
  };

  return /*#__PURE__*/React.createElement(Modal, { open: true, onClose: onClose, maxWidth: 640 },
    /*#__PURE__*/React.createElement('div', { style:{background:'#7c3aed',color:'#fff',padding:'12px 16px',display:'flex',justifyContent:'space-between',alignItems:'center'} },
      /*#__PURE__*/React.createElement('span', { style:{fontWeight:700,fontSize:13} }, '📋 ADICIONAR VÁRIOS ITENS'),
      /*#__PURE__*/React.createElement('button', { onClick:onClose, style:{background:'none',border:'none',color:'#fff',cursor:'pointer',fontSize:16} }, '✕')
    ),
    /*#__PURE__*/React.createElement('div', { style:{padding:14,maxHeight:'70vh',overflowY:'auto'} },

      !resultados && /*#__PURE__*/React.createElement(React.Fragment, null,
        /*#__PURE__*/React.createElement('div', { style:{display:'flex',gap:6,marginBottom:12} },
          /*#__PURE__*/React.createElement('div', {
            onClick: function(){ setAba('colar'); setErro(''); },
            style:{flex:1,textAlign:'center',padding:9,borderRadius:7,fontSize:10.5,fontWeight:700,cursor:'pointer',background:aba==='colar'?'#7c3aed':'#f0eaff',color:aba==='colar'?'#fff':'#7c3aed'}
          }, '✍️ Colar lista'),
          /*#__PURE__*/React.createElement('div', {
            onClick: function(){ setAba('excel'); setErro(''); },
            style:{flex:1,textAlign:'center',padding:9,borderRadius:7,fontSize:10.5,fontWeight:700,cursor:'pointer',background:aba==='excel'?'#7c3aed':'#f0eaff',color:aba==='excel'?'#fff':'#7c3aed'}
          }, '📊 Importar Excel')
        ),

        aba==='colar' && /*#__PURE__*/React.createElement(React.Fragment, null,
          /*#__PURE__*/React.createElement('textarea', {
            value: textoColado,
            onChange: function(e){ setTextoColado(e.target.value); },
            placeholder: '12, unid, martelo tipo unha\n5, un, tábua de caixaria 4m',
            style:{width:'100%',minHeight:110,border:'2px dashed #b794f6',borderRadius:8,padding:10,fontSize:11.5,fontFamily:'monospace',color:'#444'}
          }),
          /*#__PURE__*/React.createElement('div', { style:{fontSize:9.5,color:'#888',marginTop:4} }, 'Um item por linha: quantidade, unidade, descrição — separados por vírgula, espaço ou ponto e vírgula.'),
          /*#__PURE__*/React.createElement('button', {
            onClick: handleVerificarTexto,
            disabled: processando,
            style:{background:'#7c3aed',color:'#fff',border:'none',borderRadius:6,padding:'9px 16px',fontSize:11.5,fontWeight:700,marginTop:10,cursor:processando?'default':'pointer',width:'100%',opacity:processando?0.7:1}
          }, processando ? 'Verificando no catálogo...' : 'VERIFICAR NO CATÁLOGO ➜')
        ),

        aba==='excel' && /*#__PURE__*/React.createElement(React.Fragment, null,
          /*#__PURE__*/React.createElement('label', { style:{display:'block',border:'2px dashed #b794f6',borderRadius:8,padding:26,textAlign:'center',color:'#7c3aed',fontSize:11.5,fontWeight:600,cursor:'pointer'} },
            processando ? 'Lendo planilha...' : '📊 Clique aqui ou arraste o arquivo Excel',
            /*#__PURE__*/React.createElement('div', { style:{fontSize:9.5,fontWeight:400,color:'#999',marginTop:6} }, 'Colunas: A) Quantidade  B) Unidade  C) Descrição'),
            /*#__PURE__*/React.createElement('input', { type:'file', accept:'.xlsx,.xls', style:{display:'none'}, onChange:handleArquivoExcel })
          )
        ),

        erro && /*#__PURE__*/React.createElement('div', { style:{marginTop:10,background:'#fdeaea',color:'#c0392b',borderRadius:6,padding:'8px 10px',fontSize:10.5} }, erro)
      ),

      resultados && /*#__PURE__*/React.createElement(React.Fragment, null,
        /*#__PURE__*/React.createElement('div', { style:{display:'flex',gap:8,marginBottom:12} },
          /*#__PURE__*/React.createElement('div', { style:{flex:1,textAlign:'center',padding:'8px 12px',borderRadius:8,fontSize:11,fontWeight:700,background:'#eafaf0',color:'#0e7a3f'} }, '🟢 ' + reconhecidos.length + ' reconhecidos'),
          /*#__PURE__*/React.createElement('div', { style:{flex:1,textAlign:'center',padding:'8px 12px',borderRadius:8,fontSize:11,fontWeight:700,background:'#fff0e0',color:'#b35c00'} }, '🟠 ' + naoReconhecidos.length + ' precisam de atenção')
        ),

        naoReconhecidos.length > 0 && /*#__PURE__*/React.createElement('div', { style:{fontSize:10.5,color:'#666',marginBottom:10} }, 'Os itens abaixo não vão entrar no mapa até você decidir o que fazer com cada um.'),

        (resultados||[]).map(function(r, idx){
          if (r.match && r.matchUnidade) return null; // totalmente reconhecido, só conta no resumo
          return /*#__PURE__*/React.createElement('div', { key: idx, style:{border:'1px solid #f0c090',background:'#fffaf3',borderRadius:8,padding:11,marginBottom:10} },
            /*#__PURE__*/React.createElement('div', { style:{fontSize:11.5,fontWeight:700,color:'#333'} },
              /*#__PURE__*/React.createElement('span', { style:{color:'#888',fontWeight:400,fontSize:10} }, r.qtd + ' ' + r.unidOriginal + ' · '),
              r.descricaoOriginal
            ),
            !r.match && renderSecaoProblema(
              idx, '⚠️ Insumo não encontrado no catálogo (' + cadastrosInsumos.length + ' insumos)',
              cadastrosInsumos, idx+'_insumo', function(s){ escolherSugestao(idx, s); }
            ),
            !r.matchUnidade && renderSecaoProblema(
              idx, '⚠️ Unidade "' + r.unidOriginal + '" não encontrada no catálogo (' + cadastrosUnidades.length + ' unidades cadastradas)',
              cadastrosUnidades, idx+'_unidade', function(s){ escolherSugestaoUnidade(idx, s); }
            )
          );
        }),

        /*#__PURE__*/React.createElement('button', {
          onClick: handleConfirmarFinal,
          disabled: reconhecidos.length === 0 && !(resultados||[]).some(function(r){ return r.decisao==='usar'; }),
          style:{background:'#0e7a3f',color:'#fff',border:'none',borderRadius:6,padding:11,fontSize:12,fontWeight:800,width:'100%',marginTop:6,cursor:'pointer',opacity:(reconhecidos.length===0 && !(resultados||[]).some(function(r){ return r.decisao==='usar'; }))?0.5:1}
        }, '✔ ADICIONAR OS ' + (resultados||[]).filter(function(r){ return r.decisao==='usar'; }).length + ' RECONHECIDOS NO MAPA')
      )
    )
  );
}

