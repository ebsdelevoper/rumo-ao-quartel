// ==========================================================
// FUNÇÕES AUXILIARES
// ==========================================================

// Transforma 25 em "R$ 25,00"
function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

// ==========================================================
// CRIAÇÃO DO CARD
// Recebe UM produto e devolve o HTML do card dele
// ==========================================================
function criarCard(produto) {
  const etiquetas = produto.escolas
    .map((escola) => `<span class="card__etiqueta">${escola}</span>`)
    .join("");

  const emBreve = produto.status === "em-breve";

  const acao = emBreve
  ? `<span class="card__selo">Em breve</span>`
  : `<a href="${produto.linkCheckout}" class="botao botao--principal" target="_blank" rel="noopener">
       Começar a treinar 
     </a>`;

  const preco = emBreve
    ? ""
    : `<p class="card__preco">${formatarPreco(produto.preco)}</p>`;

      const botaoFolhear =
    produto.amostra && produto.amostra.length > 0
      ? `<button type="button" class="botao botao--secundario" data-folhear="${produto.id}">Folhear</button>`
      : "";

      const capa = produto.capa
    ? `<div class="card__capa">
         <img src="${produto.capa}" alt="Capa do ebook ${produto.titulo}" loading="lazy">
       </div>`
    : "";  

  return `
    <article class="card" data-id="${produto.id}">
    ${capa}
      <div class="card__etiquetas">${etiquetas}</div>
      <h3 class="card__titulo">${produto.titulo}</h3>
      <p class="card__descricao">${produto.descricao}</p>
      ${preco}
    <div class="card__acoes">
        ${acao}
        ${botaoFolhear}
    </div>
    </article>
  `;
}

// ==========================================================
// RENDERIZAÇÃO
// Pega a lista de produtos e desenha todos na página
// ==========================================================
function renderizarProdutos(lista) {
  const container = document.getElementById("lista-produtos");

  if (lista.length === 0) {
    container.innerHTML = `<p>Material para esta escola em breve. Siga @rumoaoquartel para saber quando chegar.</p>`;
    return;
  }

  container.innerHTML = lista.map(criarCard).join("");
}

// ==========================================================
// ==========================================================
// FILTRO POR ESCOLA
// ==========================================================
const botoesFiltro = document.querySelectorAll(".filtro");

// Devolve só os produtos da escola escolhida
function filtrarProdutos(escola) {
  if (escola === "todos") {
    return produtos;
  }
  return produtos.filter((produto) => produto.escolas.includes(escola));
}

// Marca visualmente qual botão está ativo
function atualizarBotaoAtivo(botaoClicado) {
  botoesFiltro.forEach((botao) => botao.classList.remove("filtro--ativo"));
  botaoClicado.classList.add("filtro--ativo");
}

// Ouve o clique em cada botão de filtro
botoesFiltro.forEach((botao) => {
  botao.addEventListener("click", () => {
    const escola = botao.dataset.escola;

    atualizarBotaoAtivo(botao);
    renderizarProdutos(filtrarProdutos(escola));
  });
});

// ==========================================================
// MODAL "FOLHEAR" (visualizador de páginas de amostra)
// ==========================================================
const modal = document.getElementById("modal-detalhes");
const modalConteudo = document.getElementById("modal-conteudo");

function criarBotaoCompra(produto) {
  if (produto.status === "em-breve") {
    return `<span class="card__selo">Em breve</span>`;
  }
  return `<a href="${produto.linkCheckout}" class="botao botao--principal" target="_blank" rel="noopener">
            Quero este material · ${formatarPreco(produto.preco)}
          </a>`;
}

function abrirModal(id) {
  const produto = produtos.find((p) => p.id === id);
  if (!produto) return;

  const paginas = produto.amostra
    .map(
      (src, i) => `
        <div class="visualizador__pagina">
          <img src="${src}" alt="Página ${i + 1} de amostra: ${produto.titulo}" loading="lazy">
        </div>`
    )
    .join("");

  const paginaFinal = `
    <div class="visualizador__pagina visualizador__pagina--final">
      <p class="visualizador__chamada">Gostou? Leve o material completo.</p>
      ${criarBotaoCompra(produto)}
    </div>`;

  const total = produto.amostra.length + 1;
  const infos = produto.infos.map((item) => `<li>${item}</li>`).join("");
  const listaInfos = infos ? `${listaInfos}` : "";

  modalConteudo.innerHTML = `
    <h3 class="modal__titulo" id="modal-titulo">${produto.titulo}</h3>

    <div class="visualizador">
      <div class="visualizador__trilho" tabindex="0">
        ${paginas}
        ${paginaFinal}
      </div>
      <button type="button" class="visualizador__seta visualizador__seta--anterior" data-seta="-1" aria-label="Página anterior">&#8249;</button>
      <button type="button" class="visualizador__seta visualizador__seta--proxima" data-seta="1" aria-label="Próxima página">&#8250;</button>
      <p class="visualizador__contador">1 / ${total}</p>
    </div>

    <ul class="modal__lista">${infos}</ul>
    ${criarBotaoCompra(produto)}
  `;

  iniciarVisualizador();
  modal.showModal();
}

function iniciarVisualizador() {
  const trilho = modalConteudo.querySelector(".visualizador__trilho");
  const contador = modalConteudo.querySelector(".visualizador__contador");
  const total = trilho.children.length;

  // Atualiza "2 / 5" conforme o visitante desliza
  trilho.addEventListener("scroll", () => {
    const atual = Math.round(trilho.scrollLeft / trilho.clientWidth) + 1;
    contador.textContent = `${atual} / ${total}`;
  });

  // Setas (aparecem só no desktop)
  modalConteudo.querySelectorAll("[data-seta]").forEach((seta) => {
    seta.addEventListener("click", () => {
      trilho.scrollBy({
        left: Number(seta.dataset.seta) * trilho.clientWidth,
        behavior: "smooth"
      });
    });
  });
}

// Clique em "Folhear" (delegação de eventos)
document.getElementById("lista-produtos").addEventListener("click", (evento) => {
  const botao = evento.target.closest("[data-folhear]");
  if (botao) {
    abrirModal(botao.dataset.folhear);
  }
});

// Fechar: botão X
modal.querySelector("[data-fechar]").addEventListener("click", () => modal.close());

// Fechar: clique no fundo escuro
modal.addEventListener("click", (evento) => {
  if (evento.target === modal) {
    modal.close();
  }
});

// ==========================================================
// INÍCIO
// ==========================================================
renderizarProdutos(produtos);