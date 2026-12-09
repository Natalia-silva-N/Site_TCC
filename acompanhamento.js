document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "consultas_v1";

  const listaEl = document.getElementById("consultas-lista");
  const dataInput = document.getElementById("c-data");
  const horaInput = document.getElementById("c-hora");
  const quemInput = document.getElementById("c-quem");
  const obsInput = document.getElementById("c-obs");
  const salvarBtn = document.getElementById("c-salvar");
  const erroEl = document.getElementById("c-erro");

  if (!listaEl || !salvarBtn) return;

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
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function salvar(consultas) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(consultas));
      return true;
    } catch (e) {
      erroEl.textContent = "Não foi possível salvar neste navegador.";
      return false;
    }
  }

  function timestamp(c) {
    return new Date(c.data + "T" + (c.hora || "00:00")).getTime();
  }

  function formatarData(iso) {
    const [a, m, d] = iso.split("-");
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

  salvarBtn.addEventListener("click", () => {
    erroEl.style.color = "var(--wine)";
    erroEl.textContent = "";
    const data = dataInput.value;
    const quem = quemInput.value.trim();

    if (!data || !quem) {
      erroEl.textContent = "Preencha a data e o nome do profissional ou local.";
      return;
    }

    const consultas = carregar();
    consultas.push({
      id: uid(),
      data,
      hora: horaInput.value,
      quem,
      obs: obsInput.value.trim()
    });

    if (!salvar(consultas)) return;

    dataInput.value = "";
    horaInput.value = "";
    quemInput.value = "";
    obsInput.value = "";
    render();
    erroEl.style.color = "var(--sage)";
    erroEl.textContent = "Consulta salva na sua agenda!";
    listaEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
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
