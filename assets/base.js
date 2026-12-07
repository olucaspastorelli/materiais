/* Comportamento comum dos materiais · Lucas Pastorelli
   Cada página define window.MATERIAL = { chave, exemplo, aoMudar } antes de carregar este arquivo. */

/* Link do botão "Pedir conversa". Coloque aqui o link do seu perfil do LinkedIn ou do WhatsApp
   (por exemplo https://wa.me/5511999999999). Enquanto estiver vazio, o botão abre o seu perfil
   definido em PERFIL_LINKEDIN; se os dois estiverem vazios, o botão some e fica só o texto. */
const CONTATO_URL = "https://cal.com/lucas-pastorelli/60min";
const PERFIL_LINKEDIN = "";

(function () {
  const M = window.MATERIAL || {};
  const CHAVE = "lp-material-" + (M.chave || "pagina");
  const campos = () => Array.from(document.querySelectorAll("[data-k]"));

  function ler(el) {
    if (el.type === "checkbox") return el.checked;
    if (el.type === "radio") return el.checked ? el.value : undefined;
    return el.value;
  }
  function escrever(el, v) {
    if (el.type === "checkbox") el.checked = !!v;
    else if (el.type === "radio") el.checked = el.value === v;
    else el.value = v == null ? "" : v;
  }
  function coletar() {
    const dados = {};
    campos().forEach(el => {
      const v = ler(el);
      if (el.type === "radio") { if (v !== undefined) dados[el.dataset.k] = v; }
      else dados[el.dataset.k] = v;
    });
    return dados;
  }
  function aplicar(dados) {
    campos().forEach(el => escrever(el, dados[el.dataset.k]));
    mudou(false);
  }
  function salvar() {
    if (document.body.classList.contains("modo-exemplo")) return;
    try { localStorage.setItem(CHAVE, JSON.stringify(coletar())); avisoSalvo(); } catch (e) {}
  }
  function avisoSalvo() {
    const s = document.querySelector(".salvo");
    if (s) s.textContent = "Salvo neste navegador";
  }
  function mudou(gravar) {
    if (typeof M.aoMudar === "function") M.aoMudar(coletar());
    if (gravar) salvar();
  }

  let guardado = null; // o que a pessoa tinha antes de ver o exemplo

  function verExemplo() {
    if (!M.exemplo) return;
    guardado = coletar();
    document.body.classList.add("modo-exemplo");
    aplicar(M.exemplo);
    alternarBotoes(true);
  }
  function sairExemplo() {
    document.body.classList.remove("modo-exemplo");
    aplicar(guardado || {});
    alternarBotoes(false);
  }
  function alternarBotoes(emExemplo) {
    document.querySelectorAll("[data-acao='exemplo']").forEach(b => b.hidden = emExemplo);
    document.querySelectorAll("[data-acao='sair-exemplo']").forEach(b => b.hidden = !emExemplo);
  }
  function limpar() {
    if (!confirm("Apagar tudo o que você preencheu nesta página?")) return;
    document.body.classList.remove("modo-exemplo");
    alternarBotoes(false);
    try { localStorage.removeItem(CHAVE); } catch (e) {}
    aplicar({});
    const s = document.querySelector(".salvo"); if (s) s.textContent = "";
  }

  document.addEventListener("input", e => { if (e.target.matches("[data-k]")) mudou(true); });
  document.addEventListener("change", e => { if (e.target.matches("[data-k]")) mudou(true); });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-acao]");
    if (!b) return;
    const a = b.dataset.acao;
    if (a === "exemplo") verExemplo();
    else if (a === "sair-exemplo") sairExemplo();
    else if (a === "limpar") limpar();
    else if (a === "imprimir") window.print();
  });

  // Botão de conversa
  const destino = CONTATO_URL || PERFIL_LINKEDIN;
  document.querySelectorAll("[data-contato]").forEach(a => {
    if (destino) { a.href = destino; a.target = "_blank"; a.rel = "noopener"; }
    else a.remove();
  });

  // Ano no rodapé
  document.querySelectorAll("[data-ano]").forEach(s => s.textContent = new Date().getFullYear());

  // Restaurar
  let dados = {};
  try { dados = JSON.parse(localStorage.getItem(CHAVE) || "{}"); } catch (e) {}
  aplicar(dados);
  if (Object.keys(dados).length) avisoSalvo();
  alternarBotoes(false);
  if (new URLSearchParams(location.search).has("exemplo")) verExemplo();
})();
