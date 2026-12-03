# Rastreador de Repasses e Doações em Tempo Real

Aplicação web completa no modelo **cliente-servidor** desenvolvida para o gerenciamento logístico de excedentes e doações em tempo real. O projeto integra uma API RESTful construída com **Node.js** e **Express** (com armazenamento em memória) a um front-end desenvolvido em **HTML5 semântico**, **CSS3 responsivo** e **JavaScript puro** utilizando a **Fetch API**.

---

## Funcionalidades

- **Cadastro e Edição de Lotes (`POST` / `PUT`):** Registro de itens doados, quantidade/peso, estabelecimento doador e horário limite de retirada.
- **Fluxo Logístico de Status (`PATCH`):** Atualização rápida do ciclo de vida do lote (`Disponível` → `Reservado` → `Coletado`) com contadores dinâmicos no cabeçalho.
- **Busca e Filtragem (`GET` com Query Params):** Filtro instantâneo por status (`?status=`) e busca por termo no nome do item ou doador (`?busca=`).
- **Proteção de Integridade (`DELETE` com `409 Conflict`):** Regra de negócio no back-end que impede a exclusão de lotes que já foram marcados como `Coletado`.
- **Feedback Visual de Status HTTP:** Exibição clara de respostas da API na interface (`201 Created` com leitura do cabeçalho `Location`, `204 No Content`, `400 Bad Request`, `404 Not Found` e `409 Conflict`).

---

## Tecnologias Utilizadas

- **Back-end:** Node.js, Express, CORS
- **Front-end:** HTML5 Semântico, CSS3 (Grid e Flexbox), JavaScript (ES6+ / Fetch API)

---

## Endpoints da API (`/api/lotes`)

| Método | Rota | Descrição | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/lotes` | Lista todos os lotes (aceita `?status=` e `?busca=`) | `200 OK` |
| `GET` | `/api/lotes/:id` | Retorna os detalhes de um lote específico | `200 OK`, `404 Not Found` |
| `POST` | `/api/lotes` | Cadastra um novo lote em memória | `201 Created`, `400 Bad Request` |
| `PUT` | `/api/lotes/:id` | Atualiza todos os dados de um lote | `200 OK`, `400 Bad Request`, `404 Not Found` |
| `PATCH` | `/api/lotes/:id/status` | Atualiza apenas o status do lote | `200 OK`, `400 Bad Request`, `404 Not Found` |
| `DELETE` | `/api/lotes/:id` | Remove um lote (bloqueado se já coletado) | `204 No Content`, `404 Not Found`, `409 Conflict` |

---

## Estrutura do Projeto

```text
rastreador-doacoes/
├── backend/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── .gitignore
└── README.md
```

---

## Como Executar Localmente

### 1. Iniciar o Back-end (API)
Abra o terminal na pasta `backend`, instale as dependências e inicie o servidor:

```bash
cd backend
npm install
npm start
```

O servidor será iniciado em `http://localhost:3000`.

### 2. Abrir o Front-end
Com o servidor rodando, abra o arquivo `frontend/index.html` diretamente no navegador ou utilize a extensão **Live Server** no VS Code.

> **Nota:** Como o armazenamento dos dados é feito em memória RAM no servidor Node.js, todas as alterações persistem enquanto o processo estiver em execução e retornam ao estado inicial ao reiniciar o servidor.
