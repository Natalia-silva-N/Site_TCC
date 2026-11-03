document.addEventListener("DOMContentLoaded", () => {
  const itens = Array.from(document.querySelectorAll(".tl-item[data-mes]"));
  if (itens.length === 0) return;

  const hoje = new Date();
  const mesAtual = hoje.getMonth() + 1;
  const diaAtual = hoje.getDate();

  function marcar(item, texto) {
    const badge = document.createElement("span");
    badge.className = "tl-badge";
    badge.textContent = texto;
    item.querySelector(".tl-body").prepend(badge);
  }

  // 1) campanha acontecendo agora (mês inteiro) ou hoje (data única)
  let marcou = false;
  itens.forEach((item) => {
    const mes = Number(item.dataset.mes);
    const dia = item.dataset.dia ? Number(item.dataset.dia) : null;
    if (mes === mesAtual && (dia === null || dia === diaAtual)) {
      marcar(item, dia === null ? "Acontecendo neste mês" : "Hoje");
      marcou = true;
    }
  });
  if (marcou) return;

  // 2) senão, destaca a próxima campanha do calendário
  const inicioDoDia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  let proximo = null;
  let menor = Infinity;
  itens.forEach((item) => {
    const mes = Number(item.dataset.mes);
    const dia = item.dataset.dia ? Number(item.dataset.dia) : 1;
    let data = new Date(hoje.getFullYear(), mes - 1, dia);
    if (data < inicioDoDia) data = new Date(hoje.getFullYear() + 1, mes - 1, dia);
    const diff = data - inicioDoDia;
    if (diff < menor) { menor = diff; proximo = item; }
  });
  if (proximo) marcar(proximo, "Próxima campanha");
});
