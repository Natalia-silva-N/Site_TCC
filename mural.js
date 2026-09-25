document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "mural_posts_v1";

  const feedEl = document.getElementById("feed");
  const nomeInput = document.getElementById("post-nome");
  const textoInput = document.getElementById("post-texto");
  const fotoInput = document.getElementById("post-foto");
  const fotoPreview = document.getElementById("foto-preview");
  const fotoPreviewNome = document.getElementById("foto-preview-nome");
  const enviarBtn = document.getElementById("post-enviar");

  if (!feedEl) return;

  let fotoAtual = null;

  // ---------- utilidades ----------
  function uid() {
    return "id_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
  }

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str == null ? "" : String(str);
    return div.innerHTML;
  }

  function formatarData(iso) {
    const d = new Date(iso);
    const data = d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
    const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    return data + " às " + hora;
  }

  function corAvatar(nome) {
    const cores = ["var(--wine)", "var(--sage)", "var(--gold)", "var(--rose)", "var(--wine-soft)", "var(--rose-soft)"];
    let hash = 0;
    for (let i = 0; i < nome.length; i++) {
      hash = nome.charCodeAt(i) + ((hash << 5) - hash);
    }
    return cores[Math.abs(hash) % cores.length];
  }

  // ---------- armazenamento ----------
  function seedPosts() {
    return [
      {
        id: uid(),
        nome: "Marina",
        texto: "Hoje foi um dia difícil, mas consegui sair de casa e tomar um pouco de sol. Pequenas vitórias também contam.",
        foto: null,
        data: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
        likes: 4,
        likedByMe: false,
        denunciado: false,
        comentarios: []
      },
      {
        id: uid(),
        nome: "Camila",
        texto: "Alguém mais sente que setembro é um mês pra parar e olhar pra dentro? Vim aqui só pra lembrar que vocês não estão sozinhas.",
        foto: null,
        data: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
        likes: 7,
        likedByMe: false,
        denunciado: false,
        comentarios: [
          {
            id: uid(),
            nome: "Beatriz",
            texto: "Precisava ler isso hoje, obrigada.",
            data: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
            denunciado: false
          }
        ]
      }
    ];
  }

  function loadPosts() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = seedPosts();
        savePosts(seed);
        return seed;
      }
      return JSON.parse(raw);
    } catch (e) {
      console.error("Erro ao carregar posts do mural:", e);
      return [];
    }
  }

  function savePosts(posts) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch (e) {
      console.error("Erro ao salvar posts do mural:", e);
      alert("Não foi possível salvar o post. O armazenamento local pode estar cheio.");
    }
  }

  // ---------- renderização ----------
  function render(idParaReabrirComentarios) {
    const posts = loadPosts();
    feedEl.innerHTML = "";

    if (posts.length === 0) {
      feedEl.innerHTML = '<p class="feed-vazio">Ainda não há posts. Seja a primeira a compartilhar algo!</p>';
      return;
    }

    posts
      .slice()
      .reverse()
      .forEach((post) => feedEl.appendChild(criarPostEl(post)));

    if (idParaReabrirComentarios) {
      const el = document.getElementById("comentarios-" + idParaReabrirComentarios);
      if (el) el.classList.add("aberto");
    }
  }

  function criarPostEl(post) {
    const card = document.createElement("div");
    card.className = "post-card";

    if (post.denunciado) {
      card.innerHTML = `
        <div class="post-head">
          <div class="avatar" style="background:var(--line)">!</div>
          <div class="post-meta"><div class="nome">Conteúdo denunciado</div></div>
        </div>
        <div class="conteudo-oculto">Este post foi denunciado pela comunidade e está oculto para revisão.</div>
      `;
      return card;
    }

    const nomeExibido = post.nome || "Anônima";
    const inicial = nomeExibido.trim().charAt(0).toUpperCase() || "A";
    const cor = corAvatar(nomeExibido);
    const qtdComentarios = (post.comentarios || []).filter((c) => !c.denunciado).length;
    const fotoHTML = post.foto
      ? `<img class="post-foto" src="${post.foto}" alt="Foto compartilhada por ${escapeHTML(nomeExibido)}">`
      : "";

    card.innerHTML = `
      <div class="post-head">
        <div class="avatar" style="background:${cor}">${escapeHTML(inicial)}</div>
        <div class="post-meta">
          <div class="nome">${escapeHTML(nomeExibido)}</div>
          <div class="data">${formatarData(post.data)}</div>
        </div>
      </div>
      <div class="post-texto">${escapeHTML(post.texto)}</div>
      ${fotoHTML}
      <div class="post-acoes">
        <button class="acao-btn curtir ${post.likedByMe ? "liked" : ""}" data-id="${post.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M12 20s-7-4.4-9.5-9A5.5 5.5 0 0112 5a5.5 5.5 0 019.5 6c-2.5 4.6-9.5 9-9.5 9z"/>
          </svg>
          <span>${post.likes || 0}</span>
        </button>
        <button class="acao-btn comentar" data-id="${post.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
          <span>${qtdComentarios}</span>
        </button>
        <button class="acao-btn denunciar" data-id="${post.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M5 3v18M5 4h11l-2 4 2 4H5"/>
          </svg>
          Denunciar
        </button>
      </div>
      <div class="comentarios" id="comentarios-${post.id}">
        ${(post.comentarios || []).map((c) => criarComentarioHTML(post.id, c)).join("")}
        <div class="novo-comentario">
          <input type="text" placeholder="Escreva um comentário..." data-comentario-input="${post.id}">
          <button data-comentario-enviar="${post.id}">Enviar</button>
        </div>
      </div>
    `;
    return card;
  }

  function criarComentarioHTML(postId, c) {
    if (c.denunciado) {
      return `<div class="comentario"><span class="conteudo-oculto">Comentário denunciado e oculto para revisão.</span></div>`;
    }
    return `
      <div class="comentario">
        <span class="nome">${escapeHTML(c.nome || "Anônima")}</span>
        <span class="texto">${escapeHTML(c.texto)}</span>
        <br>
        <button class="denunciar-comentario" data-post="${postId}" data-comentario="${c.id}">Denunciar</button>
      </div>
    `;
  }

  // ---------- ações ----------
  function toggleCurtir(id) {
    const posts = loadPosts();
    const post = posts.find((p) => p.id === id);
    if (!post) return;
    post.likedByMe = !post.likedByMe;
    post.likes = (post.likes || 0) + (post.likedByMe ? 1 : -1);
    if (post.likes < 0) post.likes = 0;
    savePosts(posts);
    render();
  }

  function toggleComentarios(id) {
    const el = document.getElementById("comentarios-" + id);
    if (el) el.classList.toggle("aberto");
  }

  function denunciarPost(id) {
    if (!confirm("Tem certeza que deseja denunciar este post? Ele ficará oculto para revisão.")) return;
    const posts = loadPosts();
    const post = posts.find((p) => p.id === id);
    if (!post) return;
    post.denunciado = true;
    savePosts(posts);
    render();
  }

  function denunciarComentario(postId, comentarioId) {
    if (!confirm("Tem certeza que deseja denunciar este comentário? Ele ficará oculto para revisão.")) return;
    const posts = loadPosts();
    const post = posts.find((p) => p.id === postId);
    if (!post) return;
    const comentario = (post.comentarios || []).find((c) => c.id === comentarioId);
    if (!comentario) return;
    comentario.denunciado = true;
    savePosts(posts);
    render(postId);
  }

  function enviarComentario(postId) {
    const input = document.querySelector(`[data-comentario-input="${postId}"]`);
    if (!input) return;
    const texto = input.value.trim();
    if (!texto) return;
    const posts = loadPosts();
    const post = posts.find((p) => p.id === postId);
    if (!post) return;
    if (!post.comentarios) post.comentarios = [];
    post.comentarios.push({
      id: uid(),
      nome: "Anônima",
      texto,
      data: new Date().toISOString(),
      denunciado: false
    });
    savePosts(posts);
    render(postId);
  }

  // ---------- eventos do feed (delegação) ----------
  feedEl.addEventListener("click", (e) => {
    const curtirBtn = e.target.closest(".curtir");
    if (curtirBtn) return toggleCurtir(curtirBtn.dataset.id);

    const comentarBtn = e.target.closest(".comentar");
    if (comentarBtn) return toggleComentarios(comentarBtn.dataset.id);

    const denunciarBtn = e.target.closest(".denunciar");
    if (denunciarBtn) return denunciarPost(denunciarBtn.dataset.id);

    const denunciarComentarioBtn = e.target.closest(".denunciar-comentario");
    if (denunciarComentarioBtn) {
      return denunciarComentario(denunciarComentarioBtn.dataset.post, denunciarComentarioBtn.dataset.comentario);
    }

    const enviarComentarioBtn = e.target.closest("[data-comentario-enviar]");
    if (enviarComentarioBtn) {
      return enviarComentario(enviarComentarioBtn.getAttribute("data-comentario-enviar"));
    }
  });

  feedEl.addEventListener("keypress", (e) => {
    if (e.key !== "Enter") return;
    const input = e.target.closest("[data-comentario-input]");
    if (input) enviarComentario(input.getAttribute("data-comentario-input"));
  });

  // ---------- upload de foto (com redimensionamento) ----------
  if (fotoInput) {
    fotoInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const maxW = 800;
          const escala = Math.min(1, maxW / img.width);
          const canvas = document.createElement("canvas");
          canvas.width = img.width * escala;
          canvas.height = img.height * escala;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          fotoAtual = canvas.toDataURL("image/jpeg", 0.82);
          fotoPreview.src = fotoAtual;
          fotoPreview.hidden = false;
          fotoPreviewNome.textContent = file.name;
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ---------- publicar novo post ----------
  if (enviarBtn) {
    enviarBtn.addEventListener("click", () => {
      const nome = nomeInput.value.trim();
      const texto = textoInput.value.trim();

      if (!texto) {
        alert("Escreva algo antes de publicar.");
        return;
      }

      const posts = loadPosts();
      posts.push({
        id: uid(),
        nome: nome || "Anônima",
        texto,
        foto: fotoAtual,
        data: new Date().toISOString(),
        likes: 0,
        likedByMe: false,
        denunciado: false,
        comentarios: []
      });
      savePosts(posts);

      nomeInput.value = "";
      textoInput.value = "";
      fotoInput.value = "";
      fotoPreview.hidden = true;
      fotoPreviewNome.textContent = "";
      fotoAtual = null;

      render();
    });
  }

  render();
});
