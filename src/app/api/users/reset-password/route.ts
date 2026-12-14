import { NextRequest, NextResponse } from "next/server"
import { applyRateLimit } from "@/lib/rate-limit"
import { hash } from "bcryptjs"
import { ROLE } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { getServerSessionRBAC } from "@/lib/rbac-server"
import { ROLES_HIERARCHY } from "@/lib/rbac"
import { passwordSchema } from "@/lib/validation"

// PATCH /api/users/reset-password
// Redefine a senha de um usuario de nivel inferior (RBAC de hierarquia).
// Regras:
//   - GOD redefine ADMIN, GESTOR e ATENDENTE (qualquer empresa, exceto GOD)
//   - ADMIN redefine GESTOR e ATENDENTE da propria empresa
//   - GESTOR redefine ATENDENTE da propria empresa e setor
//   - Ninguem redefine a si mesmo nem a outro GOD
export async function PATCH(req: NextRequest) {
  const rateLimit = await applyRateLimit(req, "users", 20, 60 * 1000)
  if (rateLimit) return rateLimit

  const { session, error } = await getServerSessionRBAC(["GOD", "ADMIN", "GESTOR"])
  if (error) return error
  if (!session) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const { id, password } = body

    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "ID do usuario e obrigatorio" }, { status: 400 })
    }

    const parsed = passwordSchema.safeParse(password)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues?.[0]?.message || "Senha invalida" },
        { status: 400 }
      )
    }

    const targetUser = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true, empresaId: true, setor: true, name: true },
    })

    if (!targetUser) {
      return NextResponse.json({ error: "Usuario nao encontrado" }, { status: 404 })
    }

    const userRole = session.role
    const userId = session.id
    const userEmpresaId = session.empresaId
    const userSetor = session.setor

    // Nao pode redefinir a propria senha por este endpoint
    if (userId === id) {
      return NextResponse.json(
        { error: "Voce nao pode redefinir a propria senha por aqui" },
        { status: 403 }
      )
    }

    // Nao pode redefinir senha de Master (GOD)
    if (targetUser.role === "GOD") {
      return NextResponse.json(
        { error: "Nao e possivel redefinir a senha de um Master" },
        { status: 403 }
      )
    }

    // Hierarquia: so pode redefinir quem esta abaixo (nivel menor)
    if (!(ROLES_HIERARCHY[userRole] > ROLES_HIERARCHY[targetUser.role])) {
      return NextResponse.json(
        { error: "Voce so pode redefinir a senha de usuarios abaixo do seu nivel" },
        { status: 403 }
      )
    }

    // Escopo de empresa (nao se aplica a GOD)
    if (userRole !== "GOD" && targetUser.empresaId !== userEmpresaId) {
      return NextResponse.json(
        { error: "Usuario nao pertence a sua empresa" },
        { status: 403 }
      )
    }

    // GESTOR so pode redefinir atendente do proprio setor
    if (userRole === "GESTOR" && targetUser.setor !== userSetor) {
      return NextResponse.json(
        { error: "Atendente nao pertence ao seu setor" },
        { status: 403 }
      )
    }

    const hashedPassword = await hash(parsed.data, 10)

    await prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
    })

    return NextResponse.json({ message: "Senha redefinida com sucesso" })
  } catch (error) {
    console.error("Erro ao redefinir senha:", error)
    return NextResponse.json({ error: "Erro ao redefinir senha" }, { status: 500 })
  }
}
