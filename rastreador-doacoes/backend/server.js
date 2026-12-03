const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Libera o CORS e expõe o cabeçalho 'Location' para a Fetch API no front-end
app.use(cors({
  exposedHeaders: ['Location']
}));

app.use(express.json());

// Middleware de log simples para demonstrar no terminal cada requisição chegando
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// Banco de dados em memória com dados iniciais
let lotes = [
  {
    id: 1,
    item: 'Caixas de Tomate e Folhosos',
    quantidade: '15 kg',
    doador: 'Hortifrúti Central',
    horarioLimite: '18:00',
    status: 'disponivel'
  },
  {
    id: 2,
    item: 'Pães Francês e Doces do Dia',
    quantidade: '40 unidades',
    doador: 'Padaria Pão Quente',
    horarioLimite: '19:30',
    status: 'reservado'
  },
  {
    id: 3,
    item: 'Cestas Básicas',
    quantidade: '5 unidades',
    doador: 'Supermercado Bom Preço',
    horarioLimite: '17:00',
    status: 'coletado'
  }
];

let proximoId = 4;
const STATUS_VALIDOS = ['disponivel', 'reservado', 'coletado'];

// 1. GET /api/lotes - Lista todos (aceita filtro ?status=... e busca ?busca=...)
app.get('/api/lotes', (req, res) => {
  const { status, busca } = req.query;
  let resultado = lotes;

  if (status) {
    resultado = resultado.filter(l => l.status === status.toLowerCase());
  }

  if (busca) {
    const termo = busca.toLowerCase();
    resultado = resultado.filter(
      l => l.item.toLowerCase().includes(termo) || l.doador.toLowerCase().includes(termo)
    );
  }

  res.status(200).json(resultado);
});

// 2. GET /api/lotes/:id - Busca um lote específico
app.get('/api/lotes/:id', (req, res) => {
  const id = Number(req.params.id);
  const lote = lotes.find(l => l.id === id);

  if (!lote) {
    return res.status(404).json({ erro: 'Lote de doação não encontrado.' });
  }

  res.status(200).json(lote);
});

// 3. POST /api/lotes - Cria um novo lote
app.post('/api/lotes', (req, res) => {
  const { item, quantidade, doador, horarioLimite } = req.body;

  if (!item || !quantidade || !doador || !horarioLimite) {
    return res.status(400).json({
      erro: 'Todos os campos (item, quantidade, doador e horário limite) são obrigatórios.'
    });
  }

  const novoLote = {
    id: proximoId++,
    item: item.trim(),
    quantidade: quantidade.trim(),
    doador: doador.trim(),
    horarioLimite: horarioLimite.trim(),
    status: 'disponivel'
  };

  lotes.push(novoLote);

  res
    .status(201)
    .location(`/api/lotes/${novoLote.id}`)
    .json(novoLote);
});

// 4. PUT /api/lotes/:id - Edita um lote completo
app.put('/api/lotes/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = lotes.findIndex(l => l.id === id);

  if (index === -1) {
    return res.status(404).json({ erro: 'Lote não encontrado para edição.' });
  }

  const { item, quantidade, doador, horarioLimite, status } = req.body;

  if (!item || !quantidade || !doador || !horarioLimite) {
    return res.status(400).json({
      erro: 'Os campos item, quantidade, doador e horário limite são obrigatórios.'
    });
  }

  if (status && !STATUS_VALIDOS.includes(status)) {
    return res.status(400).json({
      erro: `Status inválido. Use: ${STATUS_VALIDOS.join(', ')}.`
    });
  }

  lotes[index] = {
    id,
    item: item.trim(),
    quantidade: quantidade.trim(),
    doador: doador.trim(),
    horarioLimite: horarioLimite.trim(),
    status: status || lotes[index].status
  };

  res.status(200).json(lotes[index]);
});

// 5. PATCH /api/lotes/:id/status - Atualiza apenas o status
app.patch('/api/lotes/:id/status', (req, res) => {
  const id = Number(req.params.id);
  const lote = lotes.find(l => l.id === id);

  if (!lote) {
    return res.status(404).json({ erro: 'Lote não encontrado.' });
  }

  const { status } = req.body;

  if (!status || !STATUS_VALIDOS.includes(status)) {
    return res.status(400).json({
      erro: `Informe um status válido: ${STATUS_VALIDOS.join(', ')}.`
    });
  }

  lote.status = status;
  res.status(200).json(lote);
});

// 6. DELETE /api/lotes/:id - Remove um lote (bloqueia se já foi coletado)
app.delete('/api/lotes/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = lotes.findIndex(l => l.id === id);

  if (index === -1) {
    return res.status(404).json({ erro: 'Lote não encontrado.' });
  }

  if (lotes[index].status === 'coletado') {
    return res.status(409).json({
      erro: 'Não é permitido excluir um lote que já foi coletado.'
    });
  }

  lotes.splice(index, 1);
  res.status(204).send();
});

// Tratamento para rotas inexistentes (404)
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada na API.' });
});

// Tratamento global de erros (ex: JSON malformado enviado no body)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ erro: 'JSON inválido enviado no corpo da requisição.' });
  }
  res.status(500).json({ erro: 'Erro interno no servidor.' });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});