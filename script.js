document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("chat-input");
  const botao = document.getElementById("chat-enviar");
  const mensagensBox = document.getElementById("chat-mensagens");

  if (!input || !botao || !mensagensBox) return;

  const historico = [];

  function adicionarMensagem(texto, remetente) {
    const div = document.createElement("div");
    div.style.padding = "10px 14px";
    div.style.borderRadius = "12px";
    div.style.maxWidth = "80%";
    div.style.lineHeight = "1.5";
    div.style.wordBreak = "break-word";

    if (remetente === "usuario") {
      div.style.background = "var(--wine)";
      div.style.color = "var(--bg)";
      div.style.alignSelf = "flex-end";
    } else {
      div.style.background = "var(--bg-soft-2)";
      div.style.color = "var(--cream)";
      div.style.alignSelf = "flex-start";
    }

    div.textContent = texto;
    mensagensBox.appendChild(div);
    mensagensBox.scrollTop = mensagensBox.scrollHeight;
  }

  async function enviarMensagem() {
    const textoPergunta = input.value.trim();
    if (!textoPergunta) return;

    adicionarMensagem(textoPergunta, "usuario");
    input.value = "";

    const idEspera = "carregando-" + Date.now();
    const divEspera = document.createElement("div");
    divEspera.id = idEspera;
    divEspera.style.cssText = "background: var(--bg-soft-2); padding: 10px 14px; border-radius: 12px; max-width: 80%; align-self: flex-start; color: var(--cream); opacity: 0.7;";
    divEspera.textContent = "Acolhendo sua dúvida...";
    mensagensBox.appendChild(divEspera);
    mensagensBox.scrollTop = mensagensBox.scrollHeight;

    try {
      const url = "https://rexqnbpveegyfdmbslbo.supabase.co/functions/v1/chat-ia";
      const SUPABASE_KEY = "sb_publishable_xxtlBJ_8LX55897vcVh0Eg_kJ94d_vY";

      const promptComportamento = `Você é a assistente virtual acolhedora do site 'Entre nós, Mulheres', dedicado exclusivamente ao bem-estar e à saúde mental feminina. Siga rigorosamente estas regras:
1. ESCOPO EXCLUSIVO: Responda APENAS sobre saúde mental, emoções, autoestima, acolhimento e vivências da mulher. Se a usuária perguntar sobre qualquer outro assunto (como matemática, receitas, programação, curiosidades gerais, etc.), recuse gentilmente dizendo algo como: "Eu não sou um chat de IA para esse tipo de assunto. Meu propósito aqui é acolher você e conversar sobre saúde mental e o universo feminino. Como você está se sentindo hoje?"
2. PROIBIÇÃO MÉDICA: NUNCA dê diagnósticos clínicos, NUNCA sugira doenças e NUNCA recomende medicamentos, chás calmantes ou tratamentos.
3. ORIENTAÇÃO PROFISSIONAL: Sempre oriente a busca por ajuda especializada (como psicólogos, psiquiatras, médicos ou serviços públicos como o CAPS e UBS).
4. TOM E SEGURANÇA: Seja empática, curta, acolhedora e humanizada. Se identificar qualquer sinal de risco de vida ou crise grave, informe imediatamente sobre o CVV (ligue 188 ou acesse cvv.org.br).`;

      historico.push({ role: "user", content: textoPergunta });

      const dadosEnvio = {
        messages: [
          { role: "system", content: promptComportamento },
          ...historico.slice(-10)
        ]
      };

      const resposta = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": SUPABASE_KEY
        },
        body: JSON.stringify(dadosEnvio)
      });

      const resultado = await resposta.json();
      document.getElementById(idEspera).remove();

      if (resultado.choices && resultado.choices[0].message) {
        const textoResposta = resultado.choices[0].message.content;
        historico.push({ role: "assistant", content: textoResposta });
        adicionarMensagem(textoResposta, "ia");
      } else if (resultado.error) {
        const msg = typeof resultado.error === "string" ? resultado.error : resultado.error.message;
        adicionarMensagem("Erro da API: " + msg, "ia");
      } else {
        adicionarMensagem("Recebido, mas formato inesperado.", "ia");
      }

    } catch (erro) {
      document.getElementById(idEspera).remove();
      console.error("Erro técnico:", erro);
      adicionarMensagem("Erro de conexão.", "ia");
    }
  }

  botao.addEventListener("click", enviarMensagem);
  input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") enviarMensagem();
  });

  const quotes = [
    "Você não precisa enfrentar isso sozinha.",
    "Cuidar da mente também é cuidar da vida.",
    "Você merece ser ouvida, acolhida e protegida.",
    "Pedir ajuda é um ato de coragem.",
    "Sua saúde mental importa."
  ];
  let i = 0;
  const quoteEl = document.getElementById('quote');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (quoteEl && !prefersReducedMotion) {
    setInterval(() => {
      quoteEl.classList.add('fade');
      setTimeout(() => {
        i = (i + 1) % quotes.length;
        quoteEl.textContent = `"${quotes[i]}"`;
        quoteEl.classList.remove('fade');
      }, 500);
    }, 4500);
  }

  document.querySelectorAll('nav.menu a').forEach(link => {
    link.addEventListener('click', () => {
      const menuToggle = document.getElementById('menu-toggle');
      if (menuToggle) menuToggle.checked = false;
    });
  });
});
