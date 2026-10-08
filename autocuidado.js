document.addEventListener("DOMContentLoaded", () => {
  // ---------- respiração guiada ----------
  const circle = document.getElementById("breath-circle");
  const label = document.getElementById("breath-label");
  const btn = document.getElementById("breath-btn");

  if (circle && label && btn) {
    const fases = [
      { texto: "Inspire", segundos: 4, escala: 1.4 },
      { texto: "Segure", segundos: 4, escala: 1.4 },
      { texto: "Solte o ar", segundos: 6, escala: 0.8 }
    ];
    let idx = 0;
    let timer = null;
    let rodando = false;

    function executarFase() {
      const f = fases[idx];
      label.textContent = f.texto;
      circle.style.transitionDuration = f.segundos + "s";
      circle.style.transform = "scale(" + f.escala + ")";
      timer = setTimeout(() => {
        idx = (idx + 1) % fases.length;
        executarFase();
      }, f.segundos * 1000);
    }

    function parar() {
      clearTimeout(timer);
      rodando = false;
      idx = 0;
      circle.style.transitionDuration = "1s";
      circle.style.transform = "scale(1)";
      label.textContent = "Pronta?";
      btn.textContent = "Começar";
    }

    btn.addEventListener("click", () => {
      if (rodando) {
        parar();
      } else {
        rodando = true;
        btn.textContent = "Parar";
        executarFase();
      }
    });
  }

  // ---------- checklist do dia (salvo no navegador) ----------
  const CHECK_KEY = "autocuidado_checklist_v1";
  const lista = document.getElementById("check-list");
  const msg = document.getElementById("check-msg");

  function hoje() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function carregarChecks() {
    try {
      const raw = localStorage.getItem(CHECK_KEY);
      if (!raw) return { data: hoje(), itens: {} };
      const dados = JSON.parse(raw);
      return dados.data === hoje() ? dados : { data: hoje(), itens: {} };
    } catch (e) {
      return { data: hoje(), itens: {} };
    }
  }

  function salvarChecks(dados) {
    try {
      localStorage.setItem(CHECK_KEY, JSON.stringify(dados));
    } catch (e) {
      /* sem armazenamento: a marcação só vale durante a visita */
    }
  }

  if (lista) {
    const inputs = Array.from(lista.querySelectorAll("input[type=checkbox]"));
    const dados = carregarChecks();

    function atualizarMensagem() {
      const feitos = inputs.filter((i) => i.checked).length;
      if (feitos === 0) msg.textContent = "";
      else if (feitos < inputs.length) msg.textContent = "Cada gesto conta. Você está cuidando de si.";
      else msg.textContent = "Dia completo! Agora descanse sem culpa.";
    }

    inputs.forEach((input) => {
      input.checked = !!dados.itens[input.dataset.item];
      input.addEventListener("change", () => {
        dados.itens[input.dataset.item] = input.checked;
        salvarChecks(dados);
        atualizarMensagem();
      });
    });
    atualizarMensagem();
  }

  // ---------- perguntas para escrever ----------
  const perguntas = [
    "O que me deixou em paz hoje?",
    "O que eu faria diferente se não tivesse medo de errar?",
    "Qual foi uma pequena vitória de hoje?",
    "O que estou carregando que não é só meu?",
    "Como eu falaria com uma amiga que se sentisse como eu?",
    "De que eu preciso agora: descanso, conversa ou ajuda?",
    "Que limite eu preciso colocar esta semana?",
    "Pelo que posso ser grata hoje, mesmo num dia difícil?",
    "O que meu corpo está tentando me dizer?"
  ];
  const promptEl = document.getElementById("prompt-text");
  const promptBtn = document.getElementById("prompt-btn");

  if (promptEl && promptBtn) {
    let atual = 0;
    promptBtn.addEventListener("click", () => {
      let prox;
      do {
        prox = Math.floor(Math.random() * perguntas.length);
      } while (prox === atual && perguntas.length > 1);
      atual = prox;
      promptEl.textContent = perguntas[atual];
    });
  }
});
