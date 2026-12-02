
import { NextRequest, NextResponse } from 'next/server'
import { applyRateLimit } from '@/lib/rate-limit'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const rateLimit = await applyRateLimit(
      req,
      'busca-geral-chamados',
      10,
      60 * 1000
    )

    if (rateLimit) return rateLimit

    const { searchParams } = new URL(req.url)

    const cpf = (searchParams.get('cpf') || '').replace(/\D/g, '')
    const empresaId = searchParams.get('empresaId') || undefined

    if (!/^\d{11}$/.test(cpf)) {
      return NextResponse.json(
        { error: 'Informe um CPF válido com 11 dígitos.' },
        { status: 400 }
      )
    }

    console.log('Consulta geral de chamados:', { cpf, empresaId })

    const chamados = await prisma.chamado.findMany({
      where: {
        ...(empresaId ? { empresaId } : {}),
        OR: [
          { cpf },
          {
            colaborador: {
              is: {
                cpf
              }
            }
          }
        ]
      },
      include: {
        atendente: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true
          }
        },
        colaborador: {
          select: {
            id: true,
            nome: true,
            matricula: true,
            cpf: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 50
    })

    return NextResponse.json(chamados, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate'
      }
    })
  } catch (error) {
    console.error('Erro ao consultar chamados:', error)

    return NextResponse.json(
      { error: 'Erro ao consultar chamados.' },
      { status: 500 }
    )
  }
}
