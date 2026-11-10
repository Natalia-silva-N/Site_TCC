document.addEventListener("DOMContentLoaded", async () => {
  const SUPABASE_URL = "https://rexqnbpveegyfdmbslbo.supabase.co";
  const SUPABASE_KEY = "sb_publishable_xxtlBJ_8LX55897vcVh0Eg_kJ94d_vY";
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  const feedEl = document.getElementById("feed");
  const nomeInput = document.getElementById("post-nome");
  const textoInput = document.getElementById("post-texto");
  const fotoInput = document.getElementById("post-foto");
  const fotoPreview = document.getElementById("foto-preview");
  const fotoPreviewNome = document.getElementById("foto-preview-nome");
  const enviarBtn = document.getElementById("post-enviar");

  if (!feedEl) return;

  let fotoBlob = null;
  let usuario = null;

  // ---------- sessão ----------
  async function carregarUsuario() {
    const { data } = await db.auth.getSession();
    usuario = data.session ? data.session.user : null;
    const menu = document.querySelector(".menu");
    if (menu && !document.getElementById("link-sessao")) {
      const a = document.createElement("a");
      a.id = "link-sessao";
      if (usuario) {
        a.href = "#";
        a.textContent = "Sair";
        a.addEventListener("click", async (e) => {
          e.preventDefault();
          await db.auth.signOut();
          location.reload();
        });
      } else {
        a.href = "login.html";
        a.textContent = "Entrar";
      }
      menu.appendChild(a);
    }
    if (usuario && nomeInput && !nomeInput.value) {
      nomeInput.value = (usuario.user_metadata && usuario.user_metadata.nome) || "";
    }
  }

  function exigirLogin() {
    if (usuario) return true;
    alert("Você precisa entrar na sua conta para fazer isso.");
    window.location.href = "login.html";
    return false;
  }

  // ---------- utilidades ----------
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

  // ---------- renderização ----------
  async function render(idParaReabrirComentarios) {
    const { data: posts, error } = await db
      .from("posts")
      .select("*, comments(*), likes(user_id)")
      .order("criado_em", { ascending: false });

    if (error) {
      console.error(error);
      feedEl.innerHTML = '<p class="feed-vazio">Não foi possível carregar o mural agora.</p>';
      return;
    }

    feedEl.innerHTML = "";

    if (!posts || posts.length === 0) {
      feedEl.innerHTML = '<p class="feed-vazio">Ainda não há posts. Seja a primeira a compartilhar algo!</p>';
      return;
    }

    posts.forEach((post) => feedEl.appendChild(criarPostEl(post)));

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
    const comentarios = (post.comments || [])
      .slice()
      .sort((a, b) => new Date(a.criado_em) - new Date(b.criado_em));
    const qtdComentarios = comentarios.filter((c) => !c.denunciado).length;
    const likes = post.likes || [];
    const likedByMe = usuario ? likes.some((l) => l.user_id === usuario.id) : false;
    const fotoHTML = post.foto_url
      ? `<img class="post-foto" src="${escapeHTML(post.foto_url)}" alt="Foto compartilhada por ${escapeHTML(nomeExibido)}">`
      : "";

    card.innerHTML = `
      <div class="post-head">
        <div class="avatar" style="background:${cor}">${escapeHTML(inicial)}</div>
        <div class="post-meta">
          <div class="nome">${escapeHTML(nomeExibido)}</div>
          <div class="data">${formatarData(post.criado_em)}</div>
        </div>
      </div>
      <div class="post-texto">${escapeHTML(post.texto)}</div>
      ${fotoHTML}
      <div class="post-acoes">
        <button class="acao-btn curtir ${likedByMe ? "liked" : ""}" data-id="${post.id}" data-liked="${likedByMe}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M12 20s-7-4.4-9.5-9A5.5 5.5 0 0112 5a5.5 5.5 0 019.5 6c-2.5 4.6-9.5 9-9.5 9z"/>
          </svg>
          <span>${likes.length}</span>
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
        ${comentarios.map((c) => criarComentarioHTML(post.id, c)).join("")}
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
        <span class="nome">Anônima</span>
        <span class="texto">${escapeHTML(c.texto)}</span>
        <br>
        <button class="denunciar-comentario" data-post="${postId}" data-comentario="${c.id}">Denunciar</button>
      </div>
    `;
  }

  // ---------- ações ----------
  async function toggleCurtir(id, jaCurtiu) {
    if (!exigirLogin()) return;
    let error;
    if (jaCurtiu) {
      ({ error } = await db.from("likes").delete().eq("post_id", id).eq("user_id", usuario.id));
    } else {
      ({ error } = await db.from("likes").insert({ post_id: id }));
    }
    if (error) console.error(error);
    render();
  }

  function toggleComentarios(id) {
    const el = document.getElementById("comentarios-" + id);
    if (el) el.classList.toggle("aberto");
  }

  async function denunciarPost(id) {
    if (!exigirLogin()) return;
    if (!confirm("Tem certeza que deseja denunciar este post? Ele ficará oculto para revisão.")) return;
    const { error } = await db.rpc("denunciar_post", { pid: Number(id) });
    if (error) {
      console.error(error);
      alert("Não foi possível denunciar agora.");
    }
    render();
  }

  async function denunciarComentario(postId, comentarioId) {
    if (!exigirLogin()) return;
    if (!confirm("Tem certeza que deseja denunciar este comentário? Ele ficará oculto para revisão.")) return;
    const { error } = await db.rpc("denunciar_comentario", { cid: Number(comentarioId) });
    if (error) {
      console.error(error);
      alert("Não foi possível denunciar agora.");
    }
    render(postId);
  }

  async function enviarComentario(postId) {
    if (!exigirLogin()) return;
    const input = document.querySelector(`[data-comentario-input="${postId}"]`);
    if (!input) return;
    const texto = input.value.trim();
    if (!texto) return;
    const { error } = await db.from("comments").insert({ post_id: Number(postId), texto });
    if (error) {
      console.error(error);
      alert("Não foi possível enviar o comentário.");
      return;
    }
    render(postId);
  }

  // ---------- eventos do feed (delegação) ----------
  feedEl.addEventListener("click", (e) => {
    const curtirBtn = e.target.closest(".curtir");
    if (curtirBtn) return toggleCurtir(curtirBtn.dataset.id, curtirBtn.dataset.liked === "true");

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
          canvas.toBlob(
            (blob) => {
              fotoBlob = blob;
              fotoPreview.src = URL.createObjectURL(blob);
              fotoPreview.hidden = false;
              fotoPreviewNome.textContent = file.name;
            },
            "image/jpeg",
            0.82
          );
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ---------- publicar novo post ----------
  if (enviarBtn) {
    enviarBtn.addEventListener("click", async () => {
      if (!exigirLogin()) return;

      const nome = nomeInput.value.trim();
      const texto = textoInput.value.trim();

      if (!texto) {
        alert("Escreva algo antes de publicar.");
        return;
      }

      enviarBtn.disabled = true;

      let fotoUrl = null;
      if (fotoBlob) {
        const caminho = `${usuario.id}/${Date.now()}.jpg`;
        const { error: upErr } = await db.storage
          .from("fotos")
          .upload(caminho, fotoBlob, { contentType: "image/jpeg" });
        if (upErr) {
          console.error(upErr);
          alert("Não foi possível enviar a foto.");
          enviarBtn.disabled = false;
          return;
        }
        fotoUrl = db.storage.from("fotos").getPublicUrl(caminho).data.publicUrl;
      }

      const { error } = await db.from("posts").insert({
        nome: nome || "Anônima",
        texto,
        foto_url: fotoUrl
      });

      enviarBtn.disabled = false;

      if (error) {
        console.error(error);
        alert("Não foi possível publicar o post.");
        return;
      }

      textoInput.value = "";
      fotoInput.value = "";
      fotoPreview.hidden = true;
      fotoPreviewNome.textContent = "";
      fotoBlob = null;

      render();
    });
  }

  await carregarUsuario();
  render();
});
