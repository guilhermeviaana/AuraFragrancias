const container = document.getElementById("catalogo");
const listaCarrinho = document.getElementById("lista-carrinho");
const totalEl = document.getElementById("total");
const contador = document.getElementById("contador");
const painel = document.getElementById("carrinho");
const aviso = document.getElementById("aviso");

let carrinho = [];
try {
  carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
} catch (e) {
  carrinho = [];
}

function dinheiro(valor) {
  const partes = Number(valor).toFixed(2).split(".");
  partes[0] = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return "R$ " + partes.join(",");
}

function achar(id) {
  return produtos.find(function (p) { return p.id === id; });
}

function salvar() {
  try {
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
  } catch (e) {}
}

function adicionar(id) {
  const item = carrinho.find(function (i) { return i.id === id; });
  if (item) {
    item.qtd++;
  } else {
    carrinho.push({ id: id, qtd: 1 });
  }
  atualizar();
}

function alterar(id, delta) {
  const item = carrinho.find(function (i) { return i.id === id; });
  if (!item) return;
  item.qtd += delta;
  if (item.qtd <= 0) remover(id);
  else atualizar();
}

function remover(id) {
  carrinho = carrinho.filter(function (i) { return i.id !== id; });
  atualizar();
}

function atualizar() {
  carrinho = carrinho.filter(function (i) { return achar(i.id); });
  salvar();

  let total = 0;
  let qtdTotal = 0;
  listaCarrinho.innerHTML = "";

  carrinho.forEach(function (i) {
    const p = achar(i.id);
    total += p.preco * i.qtd;
    qtdTotal += i.qtd;

    const linha = document.createElement("div");
    linha.className = "linha-item";
    linha.innerHTML =
      '<div class="info-item"><strong>' + p.nome + "</strong>" +
      "<span>" + p.tamanho + " · " + dinheiro(p.preco) + "</span></div>" +
      '<div class="qtd">' +
      '<button data-acao="menos" data-id="' + p.id + '">−</button>' +
      "<span>" + i.qtd + "</span>" +
      '<button data-acao="mais" data-id="' + p.id + '">+</button></div>' +
      '<button class="remover" data-acao="remover" data-id="' + p.id + '">✕</button>';
    listaCarrinho.appendChild(linha);
  });

  if (carrinho.length === 0) {
    listaCarrinho.innerHTML = '<p class="vazio">Seu carrinho está vazio.</p>';
  }

  totalEl.textContent = dinheiro(total);
  contador.textContent = qtdTotal;
}

// Monta o catálogo
produtos.forEach(function (p) {
  const cartao = document.createElement("article");
  cartao.className = "cartao";
  cartao.innerHTML =
    '<img src="' + p.foto + '" alt="Perfume ' + p.nome + '">' +
    "<h3>" + p.nome + "</h3>" +
    '<p class="notas">' + p.notas + "</p>" +
    '<p class="tamanho">' + p.tamanho + "</p>" +
    '<p class="preco">' + dinheiro(p.preco) + "</p>" +
    '<button class="botao">Adicionar ao carrinho</button>';

  const botao = cartao.querySelector(".botao");
  botao.addEventListener("click", function () {
    adicionar(p.id);
    botao.textContent = "Adicionado ✓";
    setTimeout(function () {
      botao.textContent = "Adicionar ao carrinho";
    }, 1000);
  });

  container.appendChild(cartao);
});

// Botões + / − / remover dentro do carrinho
listaCarrinho.addEventListener("click", function (e) {
  const acao = e.target.dataset.acao;
  if (!acao) return;
  const id = Number(e.target.dataset.id);
  if (acao === "mais") alterar(id, 1);
  if (acao === "menos") alterar(id, -1);
  if (acao === "remover") remover(id);
});

// Abrir e fechar o carrinho
document.getElementById("abrir-carrinho").addEventListener("click", function () {
  painel.classList.add("aberto");
});
document.getElementById("fechar-carrinho").addEventListener("click", function () {
  painel.classList.remove("aberto");
});

// Finalizar pelo WhatsApp
document.getElementById("finalizar").addEventListener("click", function () {
  if (carrinho.length === 0) {
    aviso.textContent = "Adicione pelo menos um perfume ao carrinho.";
    return;
  }
  const pagamento = document.querySelector('input[name="pagamento"]:checked');
  if (!pagamento) {
    aviso.textContent = "Escolha a forma de pagamento.";
    return;
  }
  aviso.textContent = "";

  let mensagem = "Olá! Quero fazer este pedido:\n\n";
  let total = 0;
  carrinho.forEach(function (i) {
    const p = achar(i.id);
    const subtotal = p.preco * i.qtd;
    total += subtotal;
    mensagem += i.qtd + "x " + p.nome + " (" + p.tamanho + ") - " + dinheiro(subtotal) + "\n";
  });
  mensagem += "\nTotal: " + dinheiro(total);
  mensagem += "\nForma de pagamento: " + pagamento.value;

  const link = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensagem);
  window.open(link, "_blank");
});

atualizar();