document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "consultas_v1";

  const listaEl = document.getElementById("consultas-lista");
  const dataInput = document.getElementById("c-data");
  const horaInput = document.getElementById("c-hora");
  const quemInput = document.getElementById("c-quem");
  const obsInput = document.getElementById("c-obs");
  const salvarBtn = document.getElementById("c-salvar");
  const erroEl = document.getElementById("c-erro");

  // Mostra um aviso visível na página (útil para descobrir o problema no celular)
  function avisarNaPagina(msg) {
    const p = document.createElement("p");
    p.setAttribute("role", "alert");
    p.style.cssText = "margin:14px 0;padding:12px 16px;border-radius:12px;background:#fff;border:1px solid #6E2439;color:#6E2439;font-size:0.9rem;line-height:1.5";
    p.textContent = msg;
    const alvo = document.querySelector("#agenda .wrap") || document.body;
    alvo.prepend(p);
  }

  if (!listaEl || !salvarBtn || !dataInput || !quemInput || !erroEl) {
    avisarNaPagina("A agenda não conseguiu iniciar: o arquivo acompanhamento.html desta página está desatualizado. Envie a versão mais recente do acompanhamento.html para o GitHub e atualize a página.");
    return;
  }

  function uid() {
    return "c_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
  }

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str == null ? "" : String(str);
    return div.innerHTML;
  }

  function carregar() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const dados = raw ? JSON.parse(raw) : [];
      return Array.isArray(dados) ? dados : [];
    } catch (e) {
      return [];
    }
  }

  function salvar(consultas) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(consultas));
      // confere se realmente gravou
      return localStorage.getItem(STORAGE_KEY) !== null;
    } catch (e) {
      return false;
    }
  }

  function timestamp(c) {
    return new Date(c.data + "T" + (c.hora || "00:00")).getTime();
  }

  function formatarData(iso) {
    const [a, m, d] = String(iso).split("-");
    return d + "/" + m + "/" + a;
  }

  function render() {
    const consultas = carregar().sort((a, b) => timestamp(a) - timestamp(b));

    if (consultas.length === 0) {
      listaEl.innerHTML = '<p class="consultas-vazio">Nenhuma consulta anotada ainda. Preencha o formulário para registrar a primeira.</p>';
      return;
    }

    const agora = Date.now();
    listaEl.innerHTML = '<ul class="consultas">' + consultas.map((c) => {
      const passada = timestamp(c) < agora;
      return `
        <li class="consulta ${passada ? "feita" : ""}">
          <div class="quando">${escapeHTML(formatarData(c.data))}<small>${escapeHTML(c.hora || "sem horário")}</small></div>
          <div>
            <div class="quem">${escapeHTML(c.quem)} ${passada ? '<span class="passada">· já passou</span>' : ""}</div>
            ${c.obs ? `<p class="obs">${escapeHTML(c.obs)}</p>` : ""}
          </div>
          <button type="button" class="remover" data-id="${c.id}" aria-label="Remover consulta de ${escapeHTML(formatarData(c.data))}">Remover</button>
        </li>`;
    }).join("") + "</ul>";
  }

  function mostrarMensagem(texto, ok) {
    erroEl.style.color = ok ? "var(--sage)" : "var(--wine)";
    erroEl.textContent = texto;
  }

  salvarBtn.addEventListener("click", () => {
    try {
      mostrarMensagem("", false);
      const data = dataInput.value;
      const quem = quemInput.value.trim();

      if (!data || !quem) {
        mostrarMensagem("Preencha a data e o nome do profissional ou local.", false);
        return;
      }

      const consultas = carregar();
      consultas.push({
        id: uid(),
        data,
        hora: horaInput ? horaInput.value : "",
        quem,
        obs: obsInput ? obsInput.value.trim() : ""
      });

      if (!salvar(consultas)) {
        mostrarMensagem("Não foi possível salvar neste navegador. Verifique se ele não está bloqueando o armazenamento do site (aba anônima ou bloqueio de cookies).", false);
        return;
      }

      dataInput.value = "";
      if (horaInput) horaInput.value = "";
      quemInput.value = "";
      if (obsInput) obsInput.value = "";
      render();
      mostrarMensagem("Consulta salva na sua agenda!", true);
      listaEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch (erro) {
      mostrarMensagem("Algo deu errado ao salvar: " + erro.message, false);
    }
  });

  listaEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".remover");
    if (!btn) return;
    if (!confirm("Remover esta consulta da sua agenda?")) return;
    salvar(carregar().filter((c) => c.id !== btn.dataset.id));
    render();
  });

  render();
});
