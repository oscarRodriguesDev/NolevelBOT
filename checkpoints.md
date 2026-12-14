# Checkpoints — Estado da Sessão

## 2026-09-15 (Filtro de escopo na busca — GOD vê tudo, setor "all" — branch `dikma` — CONCLUÍDO)

### Estado final
- Diagnóstico via banco: `TKT-1789525142405` ("osquilson", matrícula/CPF "1052", setor "beneficios") existe na **DIKMA**; rota de busca achava normalmente. O vazio vinha do **escopo da sessão**: GOD preso à própria empresa e GESTOR/ATENDENTE com setor `"all"` filtrando `{ setor: "all" }`.
- Correção só em `/api/tickets/busca`: GOD sem filtro de empresa; `setor === "all"` sem filtro de setor (demais comportamentos intactos — `rbac.ts` não alterado).
- **Testes**: +2 (`tickets-busca.test.ts`) → **391/391**. **Build**: ok (75 rotas).

## 2026-09-15 (Autocomplete na consulta de chamados — branch `dikma` — CONCLUÍDO)

### Estado final
- `/corporativo/consulta` agora tem **autocomplete em tempo real**: a partir de 2 caracteres, com debounce de 300ms, mostra dropdown de correspondências (nome, ticket, matrícula/CPF, badge Terceiro/Colaborador); clicar abre o modal; "Ver todos os resultados" executa a busca completa.
- Helpers `normalizarChamado`/`extrairChamados` extraídos (mapeamento "cpf OU matrícula"). Rota `/api/tickets/busca` e RBAC conferidos (sem bug de filtro).
- **Testes**: 389/389 passando (25 arquivos). **Build**: ok (75 rotas). Nada de API/schema alterado.

## 2026-09-15 (Matrícula em chamado de terceiro "CPF ou matrícula" — branch `dikma` — CONCLUÍDO)

### Estado final
- **Problema**: matrícula não era salva na abertura de chamado de terceiro (descartada quando colaborador vinha do autocomplete).
- **Solução (sem alterar schema)**: coluna única `cpf` do `Chamado` guarda **CPF ou matrícula** (`cpf: colaborador.cpf || colaborador.matricula`); `colaboradores.update` agora salva matrícula/CPF em colaborador existente; `select` inclui `matricula`.
- **Front**: campo único **"CPF ou Matrícula"** no `chamado-terceiros-form` (11 dígitos → cpf; senão → matrícula); consulta `/corporativo/consulta` distingue por tamanho (11 dígitos = CPF, valor curto = matrícula).
- **Schema/migrações**: NÃO alterados (caminho "criar coluna matricula" foi testado e **descartado pelo usuário**; shadow DB do `migrate dev` também falhou por histórico antigo — irrelevante pois não houve migração).
- **Testes**: +4 (`tickets-terceiros.test.ts`) → **389/389 passando** (25 arquivos). **Build**: ok (75 rotas).

## 2026-09-15 (Busca unificada no /corporativo/consulta — branch `dikma` — CONCLUÍDO)

### Estado final
- **Feature**: `/corporativo/consulta` agora busca chamados por **nome, CPF (mascarado ou não), matrícula ou nº do chamado (alfanumérico)** via campo único (`?q=`). Nova rota aditiva `GET /api/tickets/busca` — `/api/tickets` e `/api/tickets/search` **intactos** (não quebrou outras versões).
- **Rota**: `src/app/api/tickets/busca/route.ts` — rate limit 30/min, 401/400/500, RBAC com `getTicketWhereClause` (ATENDENTE/GESTOR restritos ao setor; ADMIN/GOD empresa), OR com ticket/nome `contains insensitive`, CPF só com dígitos normalizados, colaborador TERCEIRO por nome/matrícula/CPF, `include` atendente+colaborador, `orderBy createdAt desc`.
- **UI**: `src/app/corporativo/consulta/page.tsx` reescrita — campo único, Enter/botão (3+ chars), tabela com badge Terceiro/Colaborador + matrícula, modal com "CPF: —", 401 → "Sessão expirada". `api-docs` atualizado.
- **Testes**: `tickets-busca.test.ts` (8 novos) — **385/385 passando** (24 arquivos). **Build**: ok (75 rotas, inclui `/api/tickets/busca`).
- **Seeds nesta sessão (banco do `.env`, branch `dikma`)**: empresas HISKRA (`1`) e DIKMA (`a9a0e4a0-...`), 3 planos base (`start`/`profissional`/`enterprise` com IDs `10000000-...-001/2/3`), 6 CPFs, 14 chamados (13 HISKRA + 1 DIKMA). 10 chamados TERCEIRO DIKMA ficaram de fora (colaboradores não existem neste banco). Tudo em `memorias.md`.
- **Pendências**: commit não feito (aguardando pedido do usuário); `/api/tickets/search` público segue sem filtro de empresa (vazamento potencial — fora de escopo).

## 2026-09-14 (Chamado para Terceiros — branch `dikma` — CONCLUÍDO)

### Estado final
- **Feature**: `/chamado-terceiros` + `POST /api/tickets/terceiros` + `GET/POST /api/colaboradores`. Atendente logado abre chamado para terceiro **sem CPF**; colaborador é cadastrado/sugerido por autocomplete; ticket `TKT-...` gerado; consulta por nome/ticket já suportada no all-tickets.
- **Banco**: `schema.prisma` alterado com autorização do usuário (só branch `dikma`): `Chamado.cpf` opcional + `tipo` (default `COLABORADOR`) + `colaboradorId`; model `colaboradores`; `tickets_fechados.cpf` opcional. Migração `20260914120000_add_colaboradores_chamado_terceiros` **aplicada** via `migrate deploy` e `prisma generate` ok.
- **Rotas**: `colaboradores` (GET autocomplete CPF mascarado / POST duplicidade 409), `tickets/terceiros` (POST autenticado, valida módulo CORPORATIVO, cria colaborador se nome livre, anexo em `terceiros/<id>`, sem NOTIFICAÇÃO WhatsApp).
- **Ajustes**: `buscarContato`/`notificarCliente` aceitam cpf null (DELETE → `tickets_fechados` ok); modal e all-tickets mostram "CPF: —" e badge "Terceiro"; sidebar Corporativo ganhou atalho "Chamado de Terceiros".
- **Testes**: 377 passando (23 arquivos, +10 novos). **Build**: ok (78 rotas). Branch: `dikma`.
- **Pendências possíveis (pode seguir em outra sessão)**: testes de rota com mock do prisma para as duas APIs novas; eixo "MATRICULA" de busca por colaborador na base `colaboradores` se o usuário pedir.

## 2026-08-16 (Aviso específico no chat-corporativo — CORRIGIDO)

### Estado final
- **Sintoma**: aviso específico aparecia na oficina (ao informar a matrícula) mas não no corporativo (ao informar o CPF).
- **Causa**: `chat-oficina` tinha `buscarAvisosEspecificos`; `chat-corporativo` não tinha nenhuma busca de avisos.
- **Correção**: `chat-corporativo/route.ts` passou a usar `buscarAvisosPorCpf(cpf)` de `@/lib/usedata` (mesma do webhook-corporativo) e injeta o aviso na saudação (`*📢 Aviso importante para você:*`) antes de pedir a descrição.
- **Testes**: 367 passando. **Build**: ok (75 rotas).

## 2026-08-16 (Confirmação de abertura de chamado no chatbot e formulários — CONCLUÍDO)

### Estado final
- **Chatbot (corporativo + oficina)**: corrigida a causa raiz — a confirmação era gerada pela API mas o frontend apagava o chat ao receber `done: true`. Agora a mensagem final (com número TKT) é exibida + `toast.success`/`toast.error` (via novo campo `ticket`/`error` nas APIs `chat-corporativo` e `chat-oficina`); o chat reinicia sozinho após 8s.
- **Formulários (5)**: `corporativo/chamado`, `corporativo/chamado/[ticket]`, `oficina/chamado`, `oficina/chamado/[ticket]`, `oficina` (wizard) — agora capturam `data.ticket` e mostram o **número do chamado** em destaque na tela de sucesso + toast com o número.
- **Testes**: 367 passando. **Build**: ok (75 rotas).

## 2026-08-16 (Toast de confirmação/erro em toda a aplicação — CONCLUÍDO)

### Estado final
- **Feedback react-hot-toast (sucesso + erro) padronizado em todas as ações de usuário** (criar, editar, excluir, salvar, enviar, trocar estágio de chamado). Toaster global já montado no `layout-client.tsx` (nada a fazer lá).
- **Padrão aplicado**: erro de API → `const err = await res.json().catch(() => ({}))` + `toast.error(err.error || "Mensagem específica")`; erro de rede → `toast.error("Erro ao conectar com o servidor")`; `toast.success` só quando a ação foi bem-sucedida e não há outro feedback equivalente (modais/telas de sucesso existentes foram mantidos sem duplicação).
- **Alterados**:
  - Corporativo: `chamado/[ticket]/page.tsx` (sucesso + erro), `chamado/page.tsx` (erro de rede no validarCPF).
  - Oficina: `chamado/[ticket]/page.tsx` (erro específico), `(atendimento)/all-tickets/kanban-board.tsx` (drag & drop ganhou sucesso/erro — antes falha silenciosa).
  - Gestão: `minha-empresa`, `god/planos`, `planos`, `corporativo/(atendimento)/empresa`, `corporativo/(atendimento)/empresa/create`, `corporativo/(atendimento)/empresa/[id]/usuarios`, `god/admins`, `god/usuarios` — erros de API passaram a ler `err.error` (fallback para mensagem específica).
  - Públicas/componentes: `shared-avisos.tsx` (sucesso de publicar/editar/excluir antes silencioso; alert de erro → toast), `modal-edit-user.tsx` (perfil/senha), `contact/page.tsx` (mensagem enviada), `pagamento/page.tsx` (pagamento processado/erro).
- **Já OK (verificado, sem alteração)**: `shared-cpfs`, `shared-usuarios`, `shared-gestao-usuarios`, `assinar`, `corporativo/oficina modal_tandimento`, kanban corporativo, `oficina/chamado/page`, `oficina/page`, `god/erros` (GET), consultas (GET com feedback na tela), chatbot-app (erro em balão do chat), login `page.tsx` (banner inline — sem toast por regra), `testes/page.tsx` (erros inline).
- **Testes**: 367 passando (23 arquivos). **Build**: ok (75 rotas).
- **Pendência usuário**: revisar se os banners inline mantidos (contato, pagamento, modal-edit-user) devem permanecer junto dos toasts ou se prefere remover (duplicação de feedback).

## 2026-08-16 (GOD de empresa específica não conseguia adicionar usuários — RESOLVIDO)

### Estado final
- **Sintoma**: usuário `GOD` da empresa de id `"1"` (criado via SQL direto no banco, id não-UUID) não conseguia adicionar usuários dentro da própria empresa.
- **Causa raiz**: `src/lib/validation.ts` exigia `empresaId` **UUID** (`z.string().uuid()`). O schema Prisma aceita qualquer string como id de empresa (`id String @id @default(uuid())`). `empresaId = "1"` → `400 "Dados inválidos — empresaId: Empresa inválida"`. A criação nunca passava da validação.
- **Correções**:
  - `src/lib/validation.ts`: `empresaId` em `createUserSchema`/`updateUserSchema` = `z.string().min(1, ...)` (não-UUID aceito; existência validada na rota).
  - `src/app/api/users/route.ts` (POST): GOD sem `empresaId` usa a empresa da sessão (fallback).
  - Frontend `shared-gestao-usuarios.tsx` + `god/admins/page.tsx`: select de empresas default = própria empresa do GOD.
  - **RBAC mantido**: GOD cria **apenas ADMIN** (mesmo na própria empresa) — `CREATE_ROLE_MAP.GOD = ["ADMIN"]` inalterado.
- **Testes**: `validation.test.ts` e `rbac.test.ts` atualizados. **367 passando** (23 arquivos). **Build**: ok (75 rotas).
- **Próximo passo (usuário)**: com o GOD da empresa `"1"` logado, criar usuários (Admin/Gestor/Atendente) na empresa — deve funcionar. Se a empresa ainda não tiver `setores` cadastrados, o formulário exigirá setor válido.

## 2026-08-15 (Webhook: "Token inválido" em produção mesmo com token atualizado — DIAGNÓSTICO adicionado)

### Estado final
- **Contexto**: pagamento real funcionou (cartão 4444 → cobrança `pay_72hi1vjm57sda6ok` CONFIRMED, empresa `da544150-...`), mas o webhook respondeu `{"error": "Token inválido"}`. O usuário já tinha atualizado o token na Vercel.
- **Investigação**: o webhook (`src/app/api/webhooks/asaas/route.ts`) só existe no branch **`vibecode`** (em `main`/`dev`/`hml` o arquivo não existe). O fix do header `asaas-access-token` (commit `479a670`) **não existe na `main`** (que está em `fe501ed`). **A `main` não deve ser alterada** — o deploy é via `vibecode`.
- **Hipóteses para o "Token inválido"**: (a) o deploy atual na Vercel é anterior ao `479a670` → código não lê o header `asaas-access-token` → token vazio; (b) o token na env var difere do painel Asaas (espaço/cópia/regeneração). Sem acesso aos logs não era possível distinguir.
- **Correção/diagnóstico adicionado** em `route.ts`:
  - Resposta diferenciada no 401: **"Token do webhook não configurado no servidor"** (env var ausente) / **"Token não enviado (header asaas-access-token ausente)"** (deploy antigo/header não lido) / **"Token inválido"** (header chega mas não bate).
  - `console.warn` com hashes (nunca o token real) dos tokens recebido/esperado + lista de headers presentes.
  - `trim()` no token (evita espaço acidental na env var).
  - `GET /api/webhooks/asaas` (health) agora responde `codigoVersao: "v2-header-asaas-access-token"` + `tokenConfigurado`/`tokenAmostra`/`tokenHash` — confirma se o deploy tem o código novo.
- **Testes**: `asaas-webhook.test.ts` +5 casos (token errado, header ausente, token não configurado, trim, GET diagnóstico). **366 passando** (23 arquivos). **Build**: ok.
- **Próximo passo (usuário)**: **Redeploy do branch `vibecode` na Vercel** → abrir `https://<domínio>/api/webhooks/asaas` e conferir se retorna `codigoVersao: "v2-header-asaas-access-token"` → refazer o teste do webhook. A resposta do 401 agora indica exatamente qual é o problema.

## 2026-08-15 (Pagamento Asaas: BUG 502 no POST /api/empresa/pagamento — RESOLVIDO + E2E real)

### Estado final
- **Sintoma**: `POST /api/empresa/pagamento` retornava 502 (`ERR-00001`/`ERR-00002`) para a empresa `59ff0fcf-...`; o Asaas logava 200 (customer criado `cus_000008727218`, depois `deleted: true`).
- **Causa raiz**: a tokenização usava o endpoint errado — `POST /creditCards` (retorna **404**). O endpoint oficial v3 é **`POST /creditCard/tokenizeCreditCard`**, que exige `remoteIp` (IP do cliente, nunca do servidor) e `creditCardHolderInfo` completo (name, email, cpfCnpj, **postalCode de 8 dígitos válido**, addressNumber, phone com DDD). A resposta retorna **`creditCardToken`** (não `id`).
- **Correções**:
  - `src/lib/asaas.ts`: rota de tokenização nova + `creditCardToken || card.id` + `remoteIp` no body + `titularAddressNumber`/`remoteIp` na interface `DadosCriarAssinatura`.
  - `src/app/api/empresa/pagamento/route.ts`: captura `remoteIp` (x-forwarded-for → x-real-ip → x-vercel-forwarded-for), valida `titular` (CEP 8 dígitos, número, telefone ≥10) e repassa `titularPostalCode`/`titularAddressNumber`/`titularPhone`/`remoteIp`.
  - `src/app/pagamento/page.tsx`: cartão de teste = **`4444 4444 4444 4444` · 12/27 · 123** (oficial da doc; o `5162...` não é o de sucesso); nova seção "Dados do Titular" (CEP/número/telefone) + `usarCartaoTeste` também preenche o titular.
- **Testes**: `asaas.test.ts` (URL nova + `creditCardToken` + `remoteIp`), `pagamento-api.test.ts` (titular obrigatório → 400, titular repassado normalizado, remoteIp). **361 passando** (23 arquivos). **Build**: ok.
- **Validação E2E real (API sandbox + banco)**: empresa de teste criada (PENDENTE) → customer `cus_000008727255` → tokenização 200 (`creditCardToken: 0fd6610d-...`) → assinatura `sub_hlvi5poh2zryl6zf` **ACTIVE** (trial 0, cobrança imediata) → primeira cobrança `pay_s9upz0k475cu4gw5` **CONFIRMED** → empresa **PAGO** + `trialAtivo: false`. Dados de teste removidos do banco.
- **Observação**: CEP inválido/vazio → Asaas 400 `invalid_holderInfo` ("O CEP informado é inválido"). CEP `01001000` funciona. Em produção os dados do titular devem ser reais (antifraude).
- **Pendência externa (inalterada)**: redeploy do branch `vibecode` na Vercel + `ASAAS_WEBHOOK_TOKEN` = token novo do painel + webhook apontando para `https://<domínio>/api/webhooks/asaas` (não trycloudflare — túnel morto `premier-jpeg-quarters-paint.trycloudflare.com`).

## 2026-08-15 (Webhook Asaas: BUG "Token inválido" — RESOLVIDO)

### Estado final
- **Sintoma**: webhook Asaas (`PAYMENT_RECEIVED`) chegava no endpoint mas retornava `{"error": "Token inválido"}` mesmo com o token correto no Vercel.
- **Causa raiz**: o endpoint só lia o token de `Authorization: Bearer` / `x-asaas-token`. **O Asaas envia o token de autenticação do webhook no header `asaas-access-token`** — por isso o token nunca batia.
- **Correção** (`src/app/api/webhooks/asaas/route.ts`): token agora é lido de `Authorization: Bearer` → `x-asaas-token` → **`asaas-access-token`** → `asaas_access_token`.
- **Testes**: +1 caso usando o header real (`asaas-access-token`) com `PAYMENT_RECEIVED` → PAGO. **360 passando** (23 arquivos). **Build**: ok.
- **Pendência externa**: continuar de onde o usuário estava — verificar se o webhook do Asaas já está com o Token de Autenticação preenchido e o endpoint apontando para `https://<domínio>/api/webhooks/asaas`.

## 2026-08-15 (Escolha Trial vs Pagamento imediato)

### Estado final
- **Nova regra de negócio**: no cadastro, o usuário escolhe entre **trial grátis de 7 dias** (default) e **pagamento imediato**. Quem já consumiu a degustação não pode usar trial de novo (pagamento obrigatório).
- **Banco**: novo campo `empresa.trialUsado Boolean @default(false)` (rastreia quem já recebeu a degustação). Migração `20260815150000_add_trial_usado` criada manualmente (o `migrate dev` quebra na shadow database por ordem alfabética das migrações históricas) e **aplicada** via `migrate deploy`. Banco consistente (8 migrações).
- **`POST /api/signup`**: aceita `usarTrial` (default `true`). Com trial → `trialAtivo=true`, `trialUsado=true`, resposta **sem** `pagamentoUrl` (pula pagamento). Sem trial → `trialAtivo=false`, `trialUsado=false`, resposta com `pagamentoUrl`.
- **`POST /api/empresa/pagamento`**: assinatura Asaas agora com `trial: 0` (**pagamento imediato, sem `paymentDelay`**) e `trialAtivo=false` no update. `GET` devolve `trialUsado`/`trialDisponivel`/`trialAtivo`.
- **`src/lib/assinatura.ts`**: `ResumoAssinatura` ganhou `trialUsado`; `GET /api/empresa/assinatura` o devolve.
- **Front `/assinar`**: checkbox "Usar teste grátis de 7 dias" (default marcado). Trial → toast + redirect para `/` (login). Pagamento → redirect para `/pagamento?t=...`. Botão muda o texto conforme a escolha.
- **Front `/pagamento`**: banner "Trial já utilizado — pagamento obrigatório" quando `trialUsado=true`; removida a menção a "trial após a confirmação" (não se aplica mais).
- **Painel `minha-empresa`**: card "Degustação utilizada" quando `trialUsado` e fora do trial.
- **Testes**: `pagamento-api.test.ts` atualizado (trial=0, trialUsado no GET, update com trialAtivo=false) + novo `signup-trial.test.ts` (6 casos: default trial, pagamento imediato, sem campo, plano inativo, CNPJ duplicado). **359 passando** (23 arquivos). **Build**: ok.
- **Validação real (dev :3300)**: signup trial (sem pagamentoUrl) e pagamento imediato (com pagamentoUrl) → GET cobrança com trialDisponivel → POST pagamento ok (mock). Dados de teste removidos.
- **Pendências externas (inalteradas)**: webhook Asaas no painel, `ASAAS_WEBHOOK_TOKEN`/`ASAAS_API_KEY` no Vercel, redeploy do branch `vibecode`.

## 2026-08-15 (BUG do redirect pós-cadastro — RESOLVIDO)

### Estado final
- **Causa raiz do BUG**: a migração `20260814120000_add_asaas_pagamento` NÃO estava registrada na tabela `_prisma_migrations` do banco (Supabase). As colunas (`statusPagamento`, `trialAtivo`, `asaasCustomerId/SubscriptionId/PaymentId`) e o tipo enum existiam por **aplicação manual anterior**, mas o `migrate status` a apontava como pendente → `migrate deploy` falhava (`type "statusPagamento" already exists`) → estado inconsistente podia derrubar o signup sem `pagamentoUrl`.
- **Correção aplicada**: `npx prisma migrate resolve --applied 20260814120000_add_asaas_pagamento`. Agora `migrate status` = "Database schema is up to date!". `prisma generate` executado.
- **Validação real do fluxo (servidor dev :3300, dados de teste criados e removidos do banco)**:
  - `POST /api/signup` → **201** + `pagamentoUrl` `/pagamento?t=<token>` ✅
  - `GET /api/empresa/pagamento?t=` → dados da cobrança (plano/valor/modo/trial) ✅
  - `POST /api/empresa/pagamento` (cartão de teste) → assinatura criada, `ok:true` (mock local, sem `ASAAS_API_KEY`) ✅
  - Página `/pagamento?t=` → HTTP 200 ✅
- **Melhoria no front** (`src/app/assinar/page.tsx`): removido `useRouter`; se `pagamentoUrl` não vier, toast de erro explícito no lugar do redirect silencioso para `/`.
- **Testes**: 353 passando (22 arquivos). **Build**: ok (75 rotas).
- **Pendências restantes (config externa, não código)**:
  - Redeployar o branch `vibecode` no Vercel (garantir código novo em produção/preview).
  - No painel Asaas: apontar webhook para `https://<domínio>/api/webhooks/asaas`.
  - No Vercel: definir `ASAAS_WEBHOOK_TOKEN` (código aceita também `ASAAS_TOKEN_WEBHOOK`).
  - Confirmar `ASAAS_API_KEY` no Vercel (sandbox `$aact_hmlg_...`; se produção, `ASAAS_BASE_URL=https://api.asaas.com/v3`).

## 2026-08-15 (Pagamento real no Asaas — página própria)

### Estado final
- **Alterado** `src/lib/asaas.ts`: `criarAssinatura` real — tokeniza cartão (`POST /creditCards`) + cria assinatura (`POST /subscriptions`) com **valor real do plano** e trial via `paymentDelay`. Antes enviava `value: 0` sem cartão (API rejeitava e o erro era engolido → parecia mock). Novos `getAsaasModo()` e `mascararChave()`. PCI: cartão nunca persistido/logado.
- **Criado** `src/lib/token-pagamento.ts`: token HMAC (`NEXTAUTH_SECRET`, validade 1h) para a página de pagamento pós-signup (sem sessão, sem migração).
- **Alterado** `src/app/api/signup/route.ts`: não cria mais assinatura; retorna `pagamentoUrl` (`/pagamento?t=...`).
- **Criado** `POST/GET /api/empresa/pagamento`: GET devolve dados da cobrança; POST valida cartão e cria a assinatura no Asaas, salvando os ids. Falha do Asaas vira `storeError` + resposta 502 com código rastreável.
- **Criado** `src/app/pagamento/page.tsx`: página própria de pagamento (formulário de cartão com máscaras, cartão de teste da sandbox 5162 3062 1493 2319 · 08/29 · 318, feedback com código de erro).
- **Alterado** `src/app/assinar/page.tsx`: redireciona para a página de pagamento após criar a conta.
- **Criado** `GET /api/asaas/diagnostico` (ADMIN/GOD): modo (mock/sandbox/producao), chave mascarada, teste real da API.
- **Testes**: `asaas.test.ts` (8), `token-pagamento.test.ts` (5), `pagamento-api.test.ts` (9). **353 passando** (Vitest). **Build**: ok (75 rotas).
- **Config Vercel**: `ASAAS_API_KEY` (nome exato). Chave sandbox usa URL default; chave de produção exigiria `ASAAS_BASE_URL=https://api.asaas.com/v3`.
- **Pendência (amanhã — ver `pedidos.md`)**: BUG — após o cadastro, não redireciona para a página de dados de pagamento (`/pagamento?t=...`).
- **Pendente (sessões anteriores, inalterado)**: aplicar migração `20260814120000_add_asaas_pagamento` (`npx prisma migrate deploy`), apontar webhook Asaas p/ `/api/webhooks/asaas` e configurar `ASAAS_WEBHOOK_TOKEN` no Vercel.

## 2026-08-14

### Estado final
- **Criado**: `POST /api/auth/verificar-acesso` — retorna motivo do bloqueio de login por pagamento (ATRASADO/CANCELADO/REEMBOLSADO/PENDENTE) com mensagem amigável; não revela conta inexistente; falha de banco não bloqueia fluxo.
- **Alterado**: `src/app/page.tsx` — login consulta a verificação antes do `signIn` e mostra o motivo específico do bloqueio (sem incrementar falhas/captcha).
- **Alterado**: `src/lib/nextauth.ts` — bloqueio por pagamento não conta mais como senha errada.
- **Testes**: `verificar-acesso.test.ts` (9 testes). **336 passando** (Vitest). **Build**: ok (72 rotas).
- **Pendente (sessões anteriores, inalterado)**: aplicar migração `20260814120000_add_asaas_pagamento` (`npx prisma migrate deploy`) e apontar webhook Asaas p/ `/api/webhooks/asaas`.

## 2026-08-14 (Assinatura/Financeiro)
- **Criado**: `src/lib/assinatura.ts` — cálculo de trial (createdAt + 7d), dias restantes, formatação BR, resumo de assinatura.
- **Criado**: `GET /api/empresa/assinatura` — RBAC ADMIN/GOD; ADMIN só da própria empresa; vencimento da recorrência via Asaas (`nextDueDate` + ciclo).
- **Criado**: `consultarAssinatura` em `src/lib/asaas.ts` (GET /subscriptions/{id}, mock em dev).
- **Alterado**: `src/app/minha-empresa/page.tsx` — seção "Assinatura e Financeiro" visível apenas para ADMIN (plano, status, trial com dias restantes, vencimento/ciclo, avisos de bloqueio).
- **Testes**: `assinatura.test.ts` + `assinatura-api.test.ts` (19 testes). **327 passando** (Vitest). **Build**: ok (71 rotas).
- **Pendente (sessão anterior, inalterado)**: aplicar migração `20260814120000_add_asaas_pagamento` (`npx prisma migrate deploy`) e apontar webhook Asaas p/ `/api/webhooks/asaas`.

## 2026-08-14 (Asaas)
- **Criado**: `src/lib/asaas.ts` — criarAssinatura, consultarCobranca, cancelarAssinatura, mapearStatusAsaas, fallback mock sem API key.
- **Criado**: `src/app/api/webhooks/asaas/route.ts` — token + consulta reversa + idempotência (TTLMap 24h) + mapeamento de eventos + invalida cache de módulos.
- **Alterado**: `prisma/schema.prisma` — enum `statusPagamento` + 4 campos novos em `empresa`.
- **Criada**: migração `20260814120000_add_asaas_pagamento` — **NÃO aplicada** (rodar `npx prisma migrate deploy` antes de subir).
- **Alterado**: `src/lib/nextauth.ts` — bloqueio de login por pagamento (PAGO ou trial; GOD liberado).
- **Alterado**: `src/lib/usedata.ts` — `checkEmpresaModule` considera statusPagamento/trialAtivo.
- **Alterado**: `src/app/api/signup/route.ts` — empresa nasce PENDENTE + trialAtivo=true; cria assinatura Asaas.
- **Alterado**: `.env.example` — vars Asaas documentadas.
- **Testes**: +18 novos (`asaas`, `asaas-webhook`, `asaas-bloqueio`, `usedata` atualizado). **308 passando** (Vitest). **Build**: ok (70 rotas).
- **Pendente**: aplicar migração no banco (`npx prisma migrate deploy`) e apontar o webhook no painel Asaas: `https://<domínio>/api/webhooks/asaas` com token `ASAAS_WEBHOOK_TOKEN`/`ASAAS_TOKEN_WEBHOOK`.

## 2026-08-14 (planos - WhatsApp)
- **Alterado**: `src/app/planos/page.tsx` — recurso WhatsApp dos planos agora aparece inativo (cadeado + badge "Indisponível", texto legível sem riscado) e, ao clicar, exibe toast "temporariamente indisponível". `montarRecursos()` retorna `{ texto, disponivel }`; WhatsApp = `disponivel: false`.
- **Build**: ok (69 rotas). **Testes**: 288 passando (Vitest).

## 2026-08-02

### Estado final
- **Criado**: `src/lib/planos.ts` — fonte única de regras dos planos (módulos, limites de usuário, bot IA, canais, preços).
- **Criado**: `src/lib/bot-script.ts` — bot sem IA (script determinístico) para plano START.
- **Criado**: `src/app/api/signup/route.ts` — auto-onboarding público (empresa + admin em transação).
- **Criado**: `src/app/api/empresa/plano/route.ts` — GET/PUT do plano da empresa (troca de plano).
- **Criado**: `src/app/assinar/page.tsx` — formulário de assinatura (empresa + admin + módulos).
- **Alterado**: `src/app/planos/page.tsx` — CTA para `/assinar`, recursos dinâmicos por plano, painel de troca de plano para logados.
- **Alterado**: `src/app/contact/page.tsx` — botão "Ver planos e assinar" → `/planos` (sessão anterior).
- **Alterado**: `src/app/api/users/route.ts` — limite de usuários GESTOR+ATENDENTE por plano.
- **Alterado**: `src/lib/chat-handler.ts` — `responderBot` decide IA vs script pelo plano da empresa.
- **Alterado**: `prisma/schema.prisma` — enum `plano` + campo `empresa.plano` (default START).
- **Migração aplicada**: `20260802213428_add_plano_empresa`.
- **Testes**: `src/__tests__/planos.test.ts` (8 testes). Build ok; 289 testes passando.
- **Criado**: `src/app/minha-empresa/` — painel do ADMIN/GESTOR com dados da empresa, URLs de webhook, token (copiar/regenerar), provedor BYO e bot.
- **Alterado**: `src/app/api/empresa/route.ts` — GET devolve segredos (token/api_key) para ADMIN/GESTOR da própria; PUT aceita ADMIN/GESTOR da própria (modulos segue GOD-only).
- **Alterado**: `src/app/api/empresa/prompt/route.ts` — GET/POST/PUT/DELETE liberados para ADMIN/GESTOR da própria empresa (helper `autorizarEmpresa`).
- **Alterado**: `src/app/components/sidebar.tsx` — seção fixa "Empresa → Minha Empresa" para ADMIN/GESTOR.
- **Build**: ok (67 rotas). **Testes**: 289 passando (Vitest).

### Planos dinâmicos (GOD CRUD)
- **Criado**: `prisma/migrations/20260802192500_add_planos_dinamicos` — tabela `planos` (seed Start/Profissional/Enterprise), `empresa.plano` String (slug), enum `plano` dropado. Migração aplicada e `prisma generate` ok.
- **Criado**: `src/lib/planos-server.ts` — acesso a banco + fluxo de extinção (agendar/cancelar/processar, migração automática).
- **Alterado**: `src/lib/planos.ts` — virou tipos + funções puras (removido `PLANOS`/`ORDEM_PLANOS`/`planoSlugParaId`).
- **Criado**: `src/app/api/planos/route.ts` — GET público + CRUD GOD + DELETE (extinguir/cancelar_extincao/forcar_exclusao).
- **Alterado**: `src/lib/bot-script.ts` e `chat-handler.ts` — `planoTemBotIA` async consultando banco.
- **Alterado**: consumidores — `api/signup`, `api/users`, `api/empresa/plano`, `planos/page.tsx`, `assinar/page.tsx`, `minha-empresa/page.tsx`.
- **Criado**: `src/app/god/planos/page.tsx` — CRUD de planos (criar/editar/destacar/extinguir em 30 dias/cancelar).
- **Alterado**: `src/app/components/sidebar.tsx` — item "Planos" (`/god/planos`) no bloco GOD.
- **Alterado**: `src/__tests__/planos.test.ts` — reescrito para funções puras (7 testes).
- **Build**: ok (69 rotas). **Testes**: 288 passando (Vitest).
- **Alterado**: `src/app/planos/page.tsx` — GOD vê todos os planos (inativos/em extinção) com badge de status, banner "Modo administrador" → `/god/planos`, botões Editar/Excluir (extinção 30 dias).

### Pendências / próximos passos
- **Checkout real**: acesso é liberado sem pagamento (simulado). Definir gateway (Mercado Pago, Stripe) e fluxo de cobrança.
- **Downgrade**: ao reduzir plano, não está bloqueando usuários acima do limite (apenas impede novas criações). Decidir tratamento.
- **Email automático**: confirmar domínio final (`APP_EMAIL_DOMAIN`) e se deseja `.com` ou `.com.br` como padrão.
- **WhatsApp/Telegram**: liberação por canal conforme plano precisa ser aplicada nos webhooks quando houver checkout real.
- **Migração de empresas em extinção**: validar manualmente o fluxo de 30 dias e a escolha do plano migrado.
- Documentar novos endpoints (`/api/planos`) no `/api-docs`.

## 2026-12-13 — Recursos de usuario e controle de branch (branch `dikma` — CONCLUÍDO)

### Estado final
- **Recurso: Redefinicao de senha por nivel** implementado na branch `dikma`:
  - API `PATCH /api/users/reset-password` com RBAC de hierarquia (GOD→todos abaixo, ADMIN→GESTOR/ATENDENTE empresa, GESTOR→ATENDENTE setor).
  - Modal de redefinicao (nova senha / repita senha / toggle revelar senha / validacao de coincidencia).
  - Botao cadeado "Redefinir senha" em `shared-usuarios.tsx` e `god/usuarios/page.tsx`.
- **Recurso: Manual do Usuario** implementado:
  - Pagina `/manual` com botao "Voltar ao sistema" / "Ir para o login" (conforme sessão).
  - Item "Manual do Usuario" na sidebar para GOD, ADMIN, GESTOR e ATENDENTE.
- **Arquivos de controle atualizados**: `memorias.md` e `checkpoints.md` registram as regras de controle (não mudar branch/commit sem pedido expresso) e as alterações realizadas.
- **Documento local gitignorado**: `instrução de recuperação de senha.md` adicionado ao `.gitignore`.
- **Build**: Turbopack compilou com sucesso. Erro pré-existente e não relacionado em `src/app/api/chat-oficina/route.ts` (`destinatarioCpf` inexistente no modelo `avisos`).

## 2026-12-13 — Compressao de imagem no upload de avatar (branch `dikma` — CONCLUÍDO)

### Estado final
- Adicionada funcao `compressImage` em `src/app/components/modal-edit-user.tsx` que redimensiona a imagem para max 1200px e qualidade 0.8 via canvas antes do envio no FormData.
- O `handleSubmit` agora usa a versão comprimida do avatar, evitando erro 413 (Payload Too Large) da Vercel ao trocar foto de perfil.
- Arquivo de controle `memorias.md` atualizado com o registro desta alteracao.

## REGRA DE CONTROLE — COMMIT (OBRIGATORIO)

- NUNCA fazer commit (local ou remoto) sem pedido expresso do usuario.
- NUNCA mudar de branch sem pedido expresso do usuario.
- Fazer somente o que o usuario pedir, nada mais, nenhuma iniciativa não solicitada.
- Todas as alteracoes permanecem sem commit na branch local ate solicitacao explícita.
