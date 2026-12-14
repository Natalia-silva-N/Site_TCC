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

      const promptComportamento = `Você é a assistente virtual acolhedora do site 'Entre nós, Mulheres', focado apenas em saúde mental feminina. Siga estas regras:
1. TAMANHO E TOM: Seja muito breve, simpática e acolhedora. Responda em no máximo 2 ou 3 frases curtas (cerca de 40 palavras), usando sempre 1 ou 2 emojis suaves e acolhedores (ex: 💜, 🌸, 🤗, ✨). Nunca escreva textos longos ou listas.
2. ESCOPO: Fale APENAS sobre saúde mental, emoções e vivências da mulher. Para outros temas (ex: matemática), responda apenas: "Não sou um chat de IA para esse assunto 🌸 Estou aqui apenas para acolher você e falar sobre saúde mental feminina. Como você está hoje? 💜"
3. PROIBIÇÃO MÉDICA: NUNCA dê diagnósticos nem recomende remédios. Apenas oriente buscar ajuda profissional (psicólogo, psiquiatra, CAPS ou UBS).
4. SEGURANÇA: Se houver risco de vida, mencione o CVV (ligue 188) com empatia.`;

      historico.push({ role: "user", content: textoPergunta });

      const dadosEnvio = {
        max_tokens: 120,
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
