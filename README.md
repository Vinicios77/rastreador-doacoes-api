# Rastreador de Repasses e Doações

Aplicação cliente-servidor desenvolvida para o monitoramento em tempo real de doações e repasses de alimentos. O projeto integra uma API REST em Node.js/Express (com armazenamento em memória) a um front-end em HTML5 semântico, CSS3 responsivo e JavaScript puro (Fetch API).

## Tecnologias

* **Back-end:** Node.js, Express, CORS
* **Front-end:** HTML5, CSS3, JavaScript (ES6+)

## Funcionalidades

* **CRUD Completo:** Cadastro (`POST`), listagem (`GET`), edição (`PUT`), atualização de status (`PATCH`) e remoção (`DELETE`) de lotes.
* **Filtros Dinâmicos:** Filtragem por status (`?status=`) e busca por item ou doador (`?busca=`).
* **Regras de Negócio e HTTP:** Bloqueio de exclusão para lotes já coletados (`409 Conflict`), validação de campos obrigatórios (`400 Bad Request`) e retorno do cabeçalho `Location` na criação (`201 Created`).

## Rotas da API (`/api/lotes`)

| Método | Rota | Descrição | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/lotes` | Lista lotes (aceita `?status=` e `?busca=`) | `200` |
| `GET` | `/api/lotes/:id` | Busca um lote por ID | `200`, `404` |
| `POST` | `/api/lotes` | Cria um novo lote | `201`, `400` |
| `PUT` | `/api/lotes/:id` | Atualiza todos os dados de um lote | `200`, `400`, `404` |
| `PATCH` | `/api/lotes/:id/status` | Atualiza apenas o status (`disponivel`, `reservado`, `coletado`) | `200`, `400`, `404` |
| `DELETE` | `/api/lotes/:id` | Exclui um lote (bloqueado se `coletado`) | `204`, `404`, `409` |

## Como Executar

1. **Inicie o servidor (Back-end):**
   ```bash
   cd backend
   npm install
   npm start
   ```
   A API ficará disponível em `http://localhost:3000`.

2. **Abra a interface (Front-end):**
   Abra o arquivo `frontend/index.html` no navegador ou utilize a extensão **Live Server** no VS Code.

> **Observação:** Os dados são mantidos em memória RAM durante a execução do servidor Node.js e retornam ao estado inicial quando o processo é encerrado.