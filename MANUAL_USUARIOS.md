# Manual de Instruções — NoLevel Web

**Público-alvo:** Administradores (ADMIN), Gestores (GESTOR) e Atendentes (ATENDENTE)  
**Versão:** 1.0  
**Data:** 13/12/2026

---

## 1. Apresentação

O NoLevel Web é a plataforma de gestão de atendimento (chamados/tickets), usuários, empresas e módulos do ecossistema NoLevel. Este manual orienta os usuários com perfil **ADMIN**, **GESTOR** e **ATENDENTE** no uso das funcionalidades disponíveis pela interface web.

---

## 2. Perfis de Usuário

| Perfil | Resumo | Pode gerenciar usuários? | Pode criar chamados? | Pode gerenciar empresa? |
|---|---|---|---|---|
| **ADMIN** | Gerente da empresa | Sim (GESTOR e ATENDENTE da própria empresa) | Sim | Sim (própria empresa) |
| **GESTOR** | Gestor de setor | Sim (ATENDENTE do próprio setor e empresa) | Sim | Não (apenas visualiza) |
| **ATENDENTE** | Atendente de chamados | Não | Sim | Não |

---

## 3. Primeiro Acesso

1. Acesse a URL da plataforma fornecida pela sua empresa.
2. Informe seu **e-mail** e **senha** cadastrados.
3. Após o login, você será redirecionado para o painel inicial conforme seu perfil.

> **Bloqueio por pagamento:** se a empresa estiver com status de pagamento atrasado, cancelado ou reembolsado, o acesso pode ser restrito. Entre em contato com o ADMIN da empresa.

---

## 4. Painel Inicial / Minha Empresa

Disponível para **ADMIN e GESTOR**.

### O que você encontra por perfil:

**ADMIN:**
- Dados da empresa (nome, CNPJ, setores, logo)
- Plano contratado e status do pagamento (PAGO, PENDENTE, ATRASADO, CANCELADO, REEMBOLSADO)
- Dados de assinatura (próximo vencimento, ciclo de cobrança)
- URLs e tokens de webhook dos módulos contratados
- Gestão de usuários da empresa

**GESTOR:**
- Dados da empresa vinculada
- Setor de atuação
- Lista de atendentes do seu setor
- Chamados do seu setor

**ATENDENTE:**
- Tela principal de abertura e acompanhamento de chamados

---

## 5. Gestão de Usuários

### Onde encontrar

- **ADMIN:** menu lateral > Usuários (corporativo ou oficina)
- **GESTOR:** menu lateral > Usuários (apenas atendentes do seu setor)
- **ATENDENTE:** não tem acesso à lista de usuários

### Criar usuário (ADMIN e GESTOR)

1. Acesse a página de **Usuários**.
2. Clique em **Criar Usuário**.
3. Preencha: nome, e-mail, CPF, cargo (papel), setor e senha inicial.
4. **Regras importantes:**
   - **ADMIN** pode criar GESTOR e ATENDENTE da própria empresa.
   - **GESTOR** pode criar apenas ATENDENTE do seu próprio setor e empresa.
   - CPF e e-mail devem ser únicos no sistema.

### Editar usuário

1. Na lista de usuários, clique no botão **Editar** (ícone de lápis 📝) ao lado do usuário desejado.
2. A linha entra em modo de edição. Altere os campos necessários (nome, e-mail, CPF, setor).
3. Clique em **Salvar** (✅) para confirmar ou **Cancelar** (❌) para descartar.

> **Restrição:** um usuário não pode editar a si mesmo nesta tela. Para alterar seus próprios dados, use o menu Perfil.

### Excluir usuário (ADMIN e GESTOR)

1. Na lista de usuários, clique em **Excluir** (ícone de lixeira 🗑️).
2. Confirme a exclusão na caixa de diálogo.
3. **Regras:**
   - **ADMIN** pode excluir GESTOR e ATENDENTE da própria empresa.
   - **GESTOR** pode excluir ATENDENTE do próprio setor e empresa.
   - Não é possível excluir o último ADMIN ou GESTOR da empresa (o sistema impede para evitar que a empresa fique sem responsável).

---

## 6. 🔑 Redefinição de Senha (Novo Recurso)

Permite que um usuário de **nível acima** redefina a senha de um usuário de **nível abaixo**, sem precisar saber a senha antiga.

### Quem pode redefinir a senha de quem

| Quem está logado | Pode redefinir senha de | Escopo |
|---|---|---|
| **GOD (Master)** | ADMIN, GESTOR, ATENDENTE | Qualquer empresa |
| **ADMIN** | GESTOR, ATENDENTE | Apenas sua empresa |
| **GESTOR** | ATENDENTE | Sua empresa e seu setor |

### Como redefinir a senha

1. Acesse a página de **Usuários**.
2. Na linha do usuário alvo, clique em **Editar** (lápis 📝) para entrar no modo de edição inline.
3. Ao lado dos botões Salvar e Cancelar, aparecerá o botão **Redefinir senha** (ícone de cadeado 🔒).
4. Clique no cadeado. Será aberto um modal com:
   - **Nova senha** — campo de texto (mínimo 6 caracteres)
   - **Repita a senha** — campo de confirmação
   - **👁️ Olho** ao lado de cada campo — clique para revelar ou ocultar a senha enquanto digita
   - **Confirmar Mudança** — botão para salvar
5. Digite a nova senha nos dois campos.
6. O sistema verifica automaticamente se as senhas coincidem. Caso contrário, exibe erro e bloqueia a confirmação.
7. Clique em **Confirmar Mudança**.
8. Uma mensagem de sucesso confirma que a senha foi redefinida.

> **Limitações:**
> - Não é possível redefinir a senha de outro usuário GOD.
> - Não é possível redefinir a própria senha por este endpoint (use o menu Perfil do usuário logado).
> - GESTOR só pode redefinir senha de atendentes do seu próprio setor.

---

## 7. Chamados (Tickets)

### Abrir um chamado (Todos os perfis)

1. Acesse a tela de abertura de chamado (menu ou botão "Novo Chamado").
2. Preencha: título, descrição do problema, setor, prioridade (baixa, normal, alta, crítica).
3. Se for chamado de terceiro (colaborador sem cadastro no sistema), informe nome e matrícula/CPF.
4. Anexe arquivos, se necessário.
5. Clique em **Abrir Chamado**.

### Acompanhar chamados

- **ATENDENTE:** vê os chamados atribuídos a ele e do seu setor.
- **GESTOR:** vê todos os chamados do seu setor e empresa.
- **ADMIN:** vê todos os chamados da empresa.

Use os filtros de status (Novo, Em Atendimento, Aguardando, Concluído, Cancelado) e busca por número do ticket, nome ou CPF.

---

## 8. Perfil do Usuário Logado

Acesse pelo menu superior ou canto da tela > **Meu Perfil**.

O que pode ser alterado:
- Nome completo
- E-mail
- Senha (exige confirmação da senha atual)
- Foto de avatar

> Se alterar o e-mail ou a senha, o sistema pode solicitar reautenticação.

---

## 9. Regras de Permissão por Perfil (Resumo)

| Ação | ADMIN | GESTOR | ATENDENTE |
|---|---|---|---|
| Ver todos os usuários da empresa | ✅ | Apenas do seu setor | ❌ |
| Criar usuário | GESTOR e ATENDENTE | ATENDENTE do seu setor | ❌ |
| Editar usuário | GESTOR e ATENDENTE | ATENDENTE do seu setor | ❌ |
| Excluir usuário | GESTOR e ATENDENTE | ATENDENTE do seu setor | ❌ |
| Redefinir senha de outro | GESTOR e ATENDENTE | ATENDENTE do seu setor | ❌ |
| Ver/gerenciar plano da empresa | ✅ | ❌ | ❌ |
| Ver webhooks/tokens | ✅ | ❌ | ❌ |
| Abrir chamados | ✅ | ✅ | ✅ |
| Ver todos chamados da empresa | ✅ | Do seu setor | Próprios e setor |

---

## 10. Dicas e Boas Práticas

- **Senhas:** use senhas fortes (mínimo 6 caracteres, combine letras, números e símbolos). Não compartilhe sua senha.
- **CPF único:** cada usuário deve ter um CPF único no sistema.
- **Setor do GESTOR:** atendentes criados por um gestor ficam automaticamente no setor desse gestor.
- **Último administrador:** o sistema impede a exclusão do último ADMIN ou GESTOR para não deixar a empresa sem responsável.
- **Logout:** use o botão de sair no canto superior direito ao terminar o atendimento, especialmente em computadores compartilhados.

---

## 11. Suporte

Em caso de dúvidas ou problemas com acesso, entre em contato com o **ADMIN da sua empresa** ou com o suporte técnico do NoLevel.

---

*Documento gerado automaticamente. Não é parte do repositório versionado do projeto.*
