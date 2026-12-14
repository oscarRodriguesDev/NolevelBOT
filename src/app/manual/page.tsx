"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { LuArrowLeft, LuBookOpen, LuLock, LuUsers } from "react-icons/lu"

export default function ManualPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const isAuthenticated = !!session?.user
  const userRole = session?.user?.role as string | undefined

  // Redireciona com base na sessao
  function handleVoltar() {
    if (!isAuthenticated || status !== "authenticated") {
      router.push("/login")
      return
    }

    // Redireciona baseado na role do usuario logado
    if (userRole === "GOD") {
      router.push("/god/dashboard")
    } else {
      router.push("/dashboard")
    }
  }

  // Se ainda esta carregando a sessao, mostra estado neutro
  if (!mounted || status === "loading") {
    return (
      <main className="min-h-screen px-4 sm:px-6 lg:px-8 py-10"
        style={{ backgroundColor: "var(--background)", color: "var(--foreground)" }}
      >
        <div className="max-w-xl mx-auto flex flex-col items-center justify-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--primary)] mb-4" />
          <p className="text-muted-foreground text-sm">Carregando manual...</p>
        </div>
      </main>
    )
  }

  return (
    <main
      className="min-h-screen px-4 sm:px-6 lg:px-8 py-6 sm:py-10 transition-colors duration-300"
      style={{ backgroundColor: "var(--background)", color: "var(--foreground)" }}
    >
      <div className="max-w-4xl mx-auto">

        {/* Cabecalho com botao Voltar */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={handleVoltar}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-[var(--primary)]/5 text-[var(--foreground)] transition-colors text-sm"
              aria-label="Voltar ao sistema"
            >
              <LuArrowLeft size={16} />
              <span>{isAuthenticated ? "Voltar ao sistema" : "Ir para o login"}</span>
            </button>
          </div>

          <div className="text-center sm:text-left flex-1">
            <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] mb-1">
              Manual de Instrucoes
            </h1>
            <p className="text-lg text-muted-foreground">
              NoLevel Web — Guia para ADMIN, GESTOR e ATENDENTE
            </p>
            <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full border ${
                isAuthenticated ? "border-green-200 bg-green-50 text-green-700" : "border-red-200 bg-red-50 text-red-700"
              }`}>
                {isAuthenticated ? (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500" /> Sessao ativa
                  </>
                ) : (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> Sessao nao iniciada
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="h-px bg-border mb-8" />

        {/* Indice */}
        <section className="mb-8 rounded-xl border border-border bg-background p-6 shadow-sm">
          <h2 className="text-xl font-bold text-[var(--foreground)] mb-4 flex items-center gap-2">
            <LuBookOpen size={18} className="text-[var(--primary)]" /> Indice
          </h2>
          <ul className="space-y-2 text-sm text-muted-foreground list-none p-0">
            {[
              "1. Apresentacao",
              "2. Perfis de Usuario",
              "3. Primeiro Acesso",
              "4. Painel Inicial / Minha Empresa",
              "5. Gestao de Usuarios",
              "6. Redefinicao de Senha",
              "7. Chamados (Tickets)",
              "8. Perfil do Usuario Logado",
              "9. Matriz de Permissoes",
              "10. Dicas e Boas Praticas",
              "11. Suporte",
            ].map((item, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-[var(--primary)]" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* Conteudo do manual */}
        <section className="prose prose-lg max-w-none text-muted-foreground">
          <h2 className="text-2xl font-bold text-[var(--foreground)] mb-4">1. Apresentacao</h2>
          <p>
            O <strong>NoLevel Web</strong> e a plataforma de gerenciamento de atendimento (chamados/tickets),
            usuarios, empresas e modulos do ecossistema NoLevel. Este manual orienta os usuarios com
            perfil <strong>ADMIN</strong>, <strong>GESTOR</strong> e <strong>ATENDENTE</strong> no uso das
            funcionalidades disponiveis pela interface web.
          </p>

          <h2 className="text-2xl font-bold text-[var(--foreground)] mt-8 mb-4">2. Perfis de Usuario</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {[
              {
                badge: "ADMIN",
                badgeColor: "bg-blue-500",
                title: "Gerente da Empresa",
                desc: "Gerenciamento completo da propria empresa: usuarios, planos, webhooks e chamados de todos os setores.",
              },
              {
                badge: "GESTOR",
                badgeColor: "bg-emerald-500",
                title: "Gestor de Setor",
                desc: "Gerencia atendentes do proprio setor e empresa, acompanha chamados do seu escopo.",
              },
              {
                badge: "ATENDENTE",
                badgeColor: "bg-amber-500",
                title: "Atendente de Chamados",
                desc: "Abre e acompanha chamados atribuidos a ele e ao seu setor.",
              },
            ].map((p) => (
              <div
                key={p.badge}
                className="rounded-xl border border-border bg-background p-4 shadow-sm"
              >
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${p.badgeColor} text-white mb-2`}>
                  {p.badge}
                </span>
                <h3 className="font-bold text-[var(--foreground)] text-sm mb-1">{p.title}</h3>
                <p className="text-xs text-muted-foreground">{p.desc}</p>
              </div>
            ))}
          </div>

          <h2 className="text-2xl font-bold text-[var(--foreground)] mt-8 mb-4">3. Primeiro Acesso</h2>
          <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
            <li>Acesse a URL da plataforma fornecida pela sua empresa.</li>
            <li>Informe seu <strong>e-mail</strong> e <strong>senha</strong> cadastrados.</li>
            <li>Apos o login, voce sera redirecionado para o painel inicial conforme seu perfil.</li>
          </ol>
          <div className="mt-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
            <p className="text-sm text-blue-800">
              <strong className="font-semibold">Bloqueio por pagamento:</strong> se a empresa estiver com
              status de pagamento atrasado, cancelado ou reembolsado, o acesso pode ser restrito.
              Entre em contato com o ADMIN da empresa.
            </p>
          </div>

          <h2 className="text-2xl font-bold text-[var(--foreground)] mt-8 mb-4">4. Painel Inicial / Minha Empresa</h2>
          <p className="text-muted-foreground">Disponivel para <strong className="text-[var(--foreground)]">ADMIN e GESTOR</strong>.</p>
          <p className="text-muted-foreground">O que voce encontra por perfil:</p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground mt-2">
            <li><strong className="text-[var(--foreground)]">ADMIN:</strong> dados da empresa, plano e status do pagamento, dados de assinatura, URLs e tokens de webhook, gerenciamento de usuarios.</li>
            <li><strong className="text-[var(--foreground)]">GESTOR:</strong> dados da empresa vinculada, setor de atuacao, lista de atendentes do seu setor, chamados do seu setor.</li>
            <li><strong className="text-[var(--foreground)]">ATENDENTE:</strong> tela principal de abertura e acompanhamento de chamados.</li>
          </ul>

          <h2 className="text-2xl font-bold text-[var(--foreground)] mt-8 mb-4">5. Gestao de Usuarios</h2>
          <h3 className="text-lg font-bold text-[var(--foreground)] mb-2">Onde encontrar</h3>
          <ul className="list-disc list-inside space-y-1 text-muted-foreground mb-4">
            <li><strong>ADMIN:</strong> menu lateral {'>'} Usuarios (corporativo ou oficina).</li>
            <li><strong>GESTOR:</strong> menu lateral {'>'} Usuarios (apenas atendentes do seu setor).</li>
            <li><strong>ATENDENTE:</strong> nao tem acesso a lista de usuarios.</li>
          </ul>

          <h3 className="text-lg font-bold text-[var(--foreground)] mb-2">Criar usuario (ADMIN e GESTOR)</h3>
          <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
            <li>Acesse a pagina de <strong>Usuarios</strong>.</li>
            <li>Clique em <strong>Criar Usuario</strong>.</li>
            <li>Preencha: nome, e-mail, CPF, cargo (papel), setor e senha inicial.</li>
          </ol>
          <div className="mt-4 rounded-lg border border-orange-200 bg-orange-50 p-4">
            <p className="text-sm text-orange-800">
              <strong className="font-semibold">Regras importantes:</strong><br />
              • <strong>ADMIN</strong> pode criar GESTOR e ATENDENTE da propria empresa.<br />
              • <strong>GESTOR</strong> pode criar apenas ATENDENTE do seu proprio setor e empresa.<br />
              • CPF e e-mail devem ser unicos no sistema.
            </p>
          </div>

          <h3 className="text-lg font-bold text-[var(--foreground)] mt-6 mb-2">Editar usuario</h3>
          <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
            <li>Na lista de usuarios, clique no botao <strong>Editar</strong> (icone de lapiz 📝) ao lado do usuario desejado.</li>
            <li>A linha entra em modo de edicao. Altere os campos necessarios (nome, e-mail, CPF, setor).</li>
            <li>Clique em <strong>Salvar</strong> (✅) para confirmar ou <strong>Cancelar</strong> (❌) para descartar.</li>
          </ol>
          <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4">
            <p className="text-sm text-blue-800">
              <strong className="font-semibold">Restricao:</strong> um usuario nao pode editar a si mesmo nesta tela. Para alterar seus proprios dados, use o menu Perfil.
            </p>
          </div>

          <h3 className="text-lg font-bold text-[var(--foreground)] mt-6 mb-2">Excluir usuario (ADMIN e GESTOR)</h3>
          <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
            <li>Na lista de usuarios, clique em <strong>Excluir</strong> (icone de lixeira 🗑️).</li>
            <li>Confirme a exclusao na caixa de dialogo.</li>
          </ol>
          <div className="mt-4 rounded-lg border border-orange-200 bg-orange-50 p-4">
            <p className="text-sm text-orange-800">
              <strong className="font-semibold">Regras de exclusao:</strong><br />
              • <strong>ADMIN</strong> pode excluir GESTOR e ATENDENTE da propria empresa.<br />
              • <strong>GESTOR</strong> pode excluir ATENDENTE do proprio setor e empresa.<br />
              • Nao e possivel excluir o ultimo ADMIN ou GESTOR da empresa.
            </p>
          </div>

          <h2 className="text-2xl font-bold text-[var(--foreground)] mt-8 mb-4">6. Redefinicao de Senha (Novo Recurso)</h2>
          <p className="text-muted-foreground">
            Permite que um usuario de <strong className="text-[var(--foreground)]">nivel acima</strong>
            redefina a senha de um usuario de <strong className="text-[var(--foreground)]">nivel abaixo</strong>,
            sem precisar saber a senha antiga.
          </p>

          <h3 className="text-lg font-bold text-[var(--foreground)] mt-6 mb-2">Quem pode redefinir a senha de quem</h3>
          <table className="w-full text-sm mb-6 rounded-lg border border-border bg-background overflow-hidden">
            <thead className="bg-[var(--primary)] text-white">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Quem esta logado</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Pode redefinir senha de</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Escopo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="px-4 py-3 text-sm"><span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-500 text-white text-[10px] font-bold">GOD Master</span></td>
                <td className="px-4 py-3 text-sm">ADMIN, GESTOR, ATENDENTE</td>
                <td className="px-4 py-3 text-sm">Qualquer empresa</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-sm"><span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-500 text-white text-[10px] font-bold">ADMIN</span></td>
                <td className="px-4 py-3 text-sm">GESTOR, ATENDENTE</td>
                <td className="px-4 py-3 text-sm">Apenas sua empresa</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-sm"><span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold">GESTOR</span></td>
                <td className="px-4 py-3 text-sm">ATENDENTE</td>
                <td className="px-4 py-3 text-sm">Sua empresa e seu setor</td>
              </tr>
            </tbody>
          </table>

          <h3 className="text-lg font-bold text-[var(--foreground)] mb-2">Como redefinir a senha — passo a passo</h3>
          <div className="space-y-3 mb-6">
            {[
              { num: "1", txt: "Acesse a pagina de <strong>Usuarios</strong>." },
              { num: "2", txt: "Na linha do usuario alvo, clique em <strong>Editar</strong> (lapiz 📝) para entrar no modo de edicao inline." },
              { num: "3", txt: "Ao lado dos botoes Salvar e Cancelar, aparecera o botao <strong>Redefinir senha</strong> (icone de cadeado 🔒)." },
              { num: "4", txt: "Clique no cadeado. Sera aberto um modal com:" },
              { num: "5", txt: "Digite a nova senha nos dois campos." },
              { num: "6", txt: "O sistema verifica automaticamente se as senhas coincidem. Caso contrario, exibe erro e bloqueia a confirmacao." },
              { num: "7", txt: "Clique em <strong>Confirmar Mudanca</strong>." },
              { num: "8", txt: "Uma mensagem de sucesso confirma que a senha foi redefinida." },
            ].map((item, i) => (
              <div key={i} className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--primary)] text-white text-xs font-bold flex items-center justify-center">
                  {item.num}
                </span>
                <span className="text-muted-foreground text-sm" dangerouslySetInnerHTML={{ __html: item.txt }} />
              </div>
            ))}
          </div>

          <div className="bg-[var(--primary)]/5 rounded-lg border border-[var(--primary)]/20 p-4 mb-6">
            <p className="text-xs text-[var(--primary)] font-medium mb-1 uppercase tracking-wider">Campos do modal</p>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              <li><strong className="text-[var(--foreground)]">Nova senha</strong> — campo de texto (minimo 6 caracteres)</li>
              <li><strong className="text-[var(--foreground)]">Repita a senha</strong> — campo de confirmacao</li>
              <li><strong className="text-[var(--foreground)]">👁 Olho</strong> ao lado de cada campo — clique para revelar ou ocultar a senha enquanto digita</li>
              <li><strong className="text-[var(--foreground)]">Confirmar Mudanca</strong> — botao para salvar</li>
            </ul>
          </div>

          <div className="mt-4 rounded-lg border border-orange-200 bg-orange-50 p-4">
            <p className="text-sm text-orange-800">
              <strong className="font-semibold">Limitacoes:</strong><br />
              • Nao e possivel redefinir a senha de outro usuario GOD.<br />
              • Nao e possivel redefinir a propria senha por este endpoint (use o menu Perfil do usuario logado).<br />
              • GESTOR so pode redefinir senha de atendentes do seu proprio setor.
            </p>
          </div>

          <h2 className="text-2xl font-bold text-[var(--foreground)] mt-8 mb-4">7. Chamados (Tickets)</h2>
          <h3 className="text-lg font-bold text-[var(--foreground)] mb-2">Abrir um chamado (Todos os perfis)</h3>
          <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
            <li>Acesse a tela de abertura de chamado (menu ou botao "Novo Chamado").</li>
            <li>Preencha: título, descricao do problema, setor, prioridade (baixa, normal, alta, critica).</li>
            <li>Se for chamado de terceiro (colaborador sem cadastro no sistema), informe nome e matricula/CPF.</li>
            <li>Anexe arquivos, se necessario.</li>
            <li>Clique em <strong>Abrir Chamado</strong>.</li>
          </ol>
          <h3 className="text-lg font-bold text-[var(--foreground)] mt-4 mb-2">Acompanhar chamados</h3>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground mb-4">
            <li><strong className="text-[var(--foreground)]">ATENDENTE:</strong> ve os chamados atribuidos a ele e do seu setor.</li>
            <li><strong className="text-[var(--foreground)]">GESTOR:</strong> ve todos os chamados do seu setor e empresa.</li>
            <li><strong className="text-[var(--foreground)]">ADMIN:</strong> ve todos os chamados da empresa.</li>
          </ul>
          <p className="text-muted-foreground">Use os filtros de status (Novo, Em Atendimento, Aguardando, Concluido, Cancelado) e busca por numero do ticket, nome ou CPF.</p>

          <h2 className="text-2xl font-bold text-[var(--foreground)] mt-8 mb-4">8. Perfil do Usuario Logado</h2>
          <p className="text-muted-foreground">Acesse pelo menu superior ou canto da tela {'>'} <strong className="text-[var(--foreground)]">Meu Perfil</strong>.</p>
          <p className="text-muted-foreground">O que pode ser alterado:</p>
          <ul className="list-disc list-inside space-y-1 text-muted-foreground mb-4">
            <li>Nome completo</li>
            <li>E-mail</li>
            <li>Senha (exige confirmacao da senha atual)</li>
            <li>Foto de avatar</li>
          </ul>
          <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4">
            <p className="text-sm text-blue-800">Se alterar o e-mail ou a senha, o sistema pode solicitar reautenticacao.</p>
          </div>

          <h2 className="text-2xl font-bold text-[var(--foreground)] mt-8 mb-4">9. Matriz de Permissoes</h2>
          <table className="w-full text-sm mb-6 rounded-lg border border-border bg-background overflow-hidden">
            <thead className="bg-[var(--primary)] text-white">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Acao</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">ADMIN</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">GESTOR</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">ATENDENTE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[["Ver todos os usuarios da empresa", "✅", "Apenas do seu setor", "❌"],
                ["Criar usuario", "GESTOR e ATENDENTE", "ATENDENTE do seu setor", "❌"],
                ["Editar usuario", "GESTOR e ATENDENTE", "ATENDENTE do seu setor", "❌"],
                ["Excluir usuario", "GESTOR e ATENDENTE", "ATENDENTE do seu setor", "❌"],
                ["Redefinir senha de outro", "GESTOR e ATENDENTE", "ATENDENTE do seu setor", "❌"],
                ["Ver/gerenciar plano da empresa", "✅", "❌", "❌"],
                ["Ver webhooks/tokens", "✅", "❌", "❌"],
                ["Abrir chamados", "✅", "✅", "✅"],
                ["Ver todos chamados da empresa", "✅", "Do seu setor", "Proprios e setor"]].map((row, i) => (
                <tr key={i}>
                  <td className="px-4 py-3 text-sm font-medium text-[var(--foreground)]">{row[0]}</td>
                  <td className="px-4 py-3 text-sm">{row[1]}</td>
                  <td className="px-4 py-3 text-sm">{row[2]}</td>
                  <td className="px-4 py-3 text-sm">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2 className="text-2xl font-bold text-[var(--foreground)] mt-8 mb-4">10. Dicas e Boas Praticas</h2>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground mb-6">
            <li><strong className="text-[var(--foreground)]">Senhas:</strong> use senhas fortes (minimo 6 caracteres, combine letras, numeros e simbolos). Nao compartilhe sua senha.</li>
            <li><strong className="text-[var(--foreground)]">CPF unico:</strong> cada usuario deve ter um CPF unico no sistema.</li>
            <li><strong className="text-[var(--foreground)]">Setor do GESTOR:</strong> atendentes criados por um gestor ficam automaticamente no setor desse gestor.</li>
            <li><strong className="text-[var(--foreground)]">Ultimo administrador:</strong> o sistema impede a exclusao do ultimo ADMIN ou GESTOR para nao deixar a empresa sem responsavel.</li>
            <li><strong className="text-[var(--foreground)]">Logout:</strong> use o botao de sair no canto superior direito ao terminar o atendimento, especialmente em computadores compartilhados.</li>
          </ul>

          <h2 className="text-2xl font-bold text-[var(--foreground)] mb-4">11. Suporte</h2>
          <p className="text-muted-foreground">
            Em caso de duvidas ou problemas com acesso, entre em contato com o
            <strong className="text-[var(--foreground)]">ADMIN da sua empresa</strong> ou com o suporte tecnico do NoLevel.
          </p>

          <div className="mt-8 pt-6 border-t border-border text-xs text-muted-foreground text-center">
            Documento gerado automaticamente — Nao e parte do repositorio versionado do projeto.<br />
            NoLevel Web &copy; 2026 — Manual para ADMIN, GESTOR e ATENDENTE
          </div>
        </section>

      </div>
    </main>
  )
}
