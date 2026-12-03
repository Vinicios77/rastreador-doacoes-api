const API_URL = 'http://localhost:3000/api/lotes';

// Referências do DOM
const formLote = document.getElementById('form-lote');
const tituloForm = document.getElementById('titulo-form');
const inputId = document.getElementById('lote-id');
const inputItem = document.getElementById('item');
const inputQuantidade = document.getElementById('quantidade');
const inputDoador = document.getElementById('doador');
const inputHorario = document.getElementById('horarioLimite');
const grupoStatusEdicao = document.getElementById('grupo-status-edicao');
const selectStatusEdicao = document.getElementById('status-edicao');
const btnSalvar = document.getElementById('btn-salvar');
const btnCancelarEdicao = document.getElementById('btn-cancelar-edicao');

const listaLotes = document.getElementById('lista-lotes');
const feedbackHttp = document.getElementById('feedback-http');
const inputBusca = document.getElementById('input-busca');
const botoesFiltro = document.querySelectorAll('.btn-filtro');

const countDisponivel = document.getElementById('count-disponivel');
const countReservado = document.getElementById('count-reservado');
const countColetado = document.getElementById('count-coletado');

let filtroStatusAtual = '';
let termoBuscaAtual = '';

// Exibe mensagens de sucesso ou erro vindas das respostas HTTP
function mostrarFeedback(mensagem, tipo = 'sucesso') {
  feedbackHttp.textContent = mensagem;
  feedbackHttp.className = `feedback ${tipo}`;

  setTimeout(() => {
    feedbackHttp.classList.add('oculto');
  }, 5000);
}

// Atualiza os contadores no cabeçalho buscando todos os lotes (GET sem filtro)
async function atualizarContadores() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) return;

    const todos = await response.json();
    countDisponivel.textContent = todos.filter(l => l.status === 'disponivel').length;
    countReservado.textContent = todos.filter(l => l.status === 'reservado').length;
    countColetado.textContent = todos.filter(l => l.status === 'coletado').length;
  } catch (erro) {
    console.error('Erro ao atualizar contadores:', erro);
  }
}

// 1. GET /api/lotes - Busca os lotes na API e renderiza os cards <article>
async function carregarLotes() {
  try {
    const params = new URLSearchParams();
    if (filtroStatusAtual) params.append('status', filtroStatusAtual);
    if (termoBuscaAtual) params.append('busca', termoBuscaAtual);

    const url = params.toString() ? `${API_URL}?${params.toString()}` : API_URL;

    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' }
    });

    if (!response.ok) {
      throw new Error(`Erro HTTP ${response.status} ao carregar lotes.`);
    }

    const lotes = await response.json();
    renderizarLotes(lotes);
    atualizarContadores();
  } catch (erro) {
    listaLotes.innerHTML = `<p class="mensagem-vazia">Não foi possível conectar ao servidor (${erro.message}). Verifique se o Node.js está rodando na porta 3000.</p>`;
  }
}

// Manipulação do DOM para criar os elementos <article>
function renderizarLotes(lotes) {
  listaLotes.innerHTML = '';

  if (lotes.length === 0) {
    listaLotes.innerHTML = '<p class="mensagem-vazia">Nenhum lote encontrado para o filtro selecionado.</p>';
    return;
  }

  const rotulosStatus = {
    disponivel: 'Disponível',
    reservado: 'Reservado',
    coletado: 'Coletado'
  };

  lotes.forEach(lote => {
    const article = document.createElement('article');
    article.className = 'card-lote';

    // Define o próximo passo do botão rápido (PATCH)
    let botaoAvancarHtml = '';
    if (lote.status === 'disponivel') {
      botaoAvancarHtml = `<button type="button" class="btn-card avancar" data-acao="status" data-id="${lote.id}" data-proximo="reservado">Reservar</button>`;
    } else if (lote.status === 'reservado') {
      botaoAvancarHtml = `<button type="button" class="btn-card avancar" data-acao="status" data-id="${lote.id}" data-proximo="coletado">Confirmar Coleta</button>`;
    }

    article.innerHTML = `
      <div>
        <div class="card-topo">
          <h3>${lote.item}</h3>
          <span class="badge ${lote.status}">${rotulosStatus[lote.status] || lote.status}</span>
        </div>
        <ul class="card-detalhes" style="margin-top: 0.75rem;">
          <li><strong>Quantidade:</strong> ${lote.quantidade}</li>
          <li><strong>Doador:</strong> ${lote.doador}</li>
          <li><strong>Retirar até:</strong> ${lote.horarioLimite}</li>
        </ul>
      </div>

      <div class="card-acoes">
        ${botaoAvancarHtml}
        <button type="button" class="btn-card" data-acao="editar" data-id="${lote.id}">Editar</button>
        <button type="button" class="btn-card excluir" data-acao="excluir" data-id="${lote.id}">Excluir</button>
      </div>
    `;

    listaLotes.appendChild(article);
  });
}

// 2. POST /api/lotes ou PUT /api/lotes/:id - Envio do formulário
formLote.addEventListener('submit', async event => {
  event.preventDefault();

  const idEdicao = inputId.value;
  const payload = {
    item: inputItem.value,
    quantidade: inputQuantidade.value,
    doador: inputDoador.value,
    horarioLimite: inputHorario.value
  };

  if (idEdicao) {
    payload.status = selectStatusEdicao.value;
  }

  const metodo = idEdicao ? 'PUT' : 'POST';
  const endpoint = idEdicao ? `${API_URL}/${idEdicao}` : API_URL;

  try {
    const response = await fetch(endpoint, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      // Exibe erro 400 ou 404 retornado pela API
      mostrarFeedback(`Erro (${response.status}): ${data.erro}`, 'erro');
      return;
    }

    if (metodo === 'POST') {
      const locationHeader = response.headers.get('Location');
      mostrarFeedback(`Lote cadastrado (201 Created). Recurso: ${locationHeader}`, 'sucesso');
    } else {
      mostrarFeedback(`Lote #${idEdicao} atualizado com sucesso (200 OK).`, 'sucesso');
    }

    resetarFormulario();
    carregarLotes();
  } catch (erro) {
    mostrarFeedback('Falha de comunicação com a API.', 'erro');
  }
});

// Delegação de eventos nos botões dos cards (PATCH, GET/:id para editar e DELETE)
listaLotes.addEventListener('click', async event => {
  const botao = event.target.closest('button[data-acao]');
  if (!botao) return;

  const acao = botao.dataset.acao;
  const id = botao.dataset.id;

  if (acao === 'status') {
    const proximoStatus = botao.dataset.proximo;
    await alterarStatusLote(id, proximoStatus);
  } else if (acao === 'editar') {
    await prepararEdicaoLote(id);
  } else if (acao === 'excluir') {
    await excluirLote(id);
  }
});

// 3. PATCH /api/lotes/:id/status - Atualiza apenas o status
async function alterarStatusLote(id, novoStatus) {
  try {
    const response = await fetch(`${API_URL}/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({ status: novoStatus })
    });

    const data = await response.json();

    if (!response.ok) {
      mostrarFeedback(`Erro (${response.status}): ${data.erro}`, 'erro');
      return;
    }

    mostrarFeedback(`Status atualizado para "${novoStatus}" (200 OK).`, 'sucesso');
    carregarLotes();
  } catch (erro) {
    mostrarFeedback('Erro ao atualizar status do lote.', 'erro');
  }
}

// 4. GET /api/lotes/:id - Busca dados do lote e preenche o formulário para PUT
async function prepararEdicaoLote(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`);
    const data = await response.json();

    if (!response.ok) {
      mostrarFeedback(`Erro (${response.status}): ${data.erro}`, 'erro');
      return;
    }

    inputId.value = data.id;
    inputItem.value = data.item;
    inputQuantidade.value = data.quantidade;
    inputDoador.value = data.doador;
    inputHorario.value = data.horarioLimite;
    selectStatusEdicao.value = data.status;

    tituloForm.textContent = `Editando Lote #${data.id}`;
    btnSalvar.textContent = 'Salvar Alterações';
    grupoStatusEdicao.classList.remove('oculto');
    btnCancelarEdicao.classList.remove('oculto');
    inputItem.focus();
  } catch (erro) {
    mostrarFeedback('Erro ao carregar dados para edição.', 'erro');
  }
}

// 5. DELETE /api/lotes/:id - Exclui lote (trata 204 No Content e 409 Conflict)
async function excluirLote(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    // Status 204 No Content não retorna corpo JSON
    if (response.status === 204) {
      mostrarFeedback(`Lote #${id} removido (204 No Content).`, 'sucesso');
      if (inputId.value === id) resetarFormulario();
      carregarLotes();
      return;
    }

    // Caso retorne 409 Conflict (já coletado) ou 404 Not Found
    const data = await response.json();
    mostrarFeedback(`Bloqueado (${response.status}): ${data.erro}`, 'erro');
  } catch (erro) {
    mostrarFeedback('Erro ao tentar excluir o lote.', 'erro');
  }
}

function resetarFormulario() {
  formLote.reset();
  inputId.value = '';
  tituloForm.textContent = 'Cadastrar Novo Lote';
  btnSalvar.textContent = 'Registrar Lote';
  grupoStatusEdicao.classList.add('oculto');
  btnCancelarEdicao.classList.add('oculto');
}

btnCancelarEdicao.addEventListener('click', resetarFormulario);

// Eventos dos botões de filtro por status
botoesFiltro.forEach(botao => {
  botao.addEventListener('click', () => {
    botoesFiltro.forEach(b => b.classList.remove('ativo'));
    botao.classList.add('ativo');
    filtroStatusAtual = botao.dataset.status;
    carregarLotes();
  });
});

// Evento da barra de busca em tempo real
inputBusca.addEventListener('input', event => {
  termoBuscaAtual = event.target.value.trim();
  carregarLotes();
});

// Inicializa a listagem ao carregar a página
carregarLotes();