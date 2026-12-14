"use client"

import { useState } from "react"
import { createPortal } from "react-dom"
import { Lock, X, Eye, EyeOff, Loader2 } from "lucide-react"
import { useSession } from "next-auth/react"
import toast from "react-hot-toast"

interface Props {
  open: boolean
  onClose: () => void
  user: { id: string; name: string; email: string; role: string }
}

export function ModalResetSenha({ open, onClose, user }: Props) {
  const [novaSenha, setNovaSenha] = useState("")
  const [confirmarSenha, setConfirmarSenha] = useState("")
  const [mostrarNova, setMostrarNova] = useState(false)
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false)
  const [loading, setLoading] = useState(false)

  const { data: session } = useSession()
  const currentUserId = session?.user?.id

  const podeRedefinir = () => {
    if (!currentUserId || currentUserId === user.id) return false
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!podeRedefinir()) {
      toast.error("Voce nao pode redefinir a senha deste usuario")
      return
    }
    if (!novaSenha || novaSenha.length < 6) {
      toast.error("A nova senha deve ter no minimo 6 caracteres")
      return
    }
    if (novaSenha !== confirmarSenha) {
      toast.error("As senhas nao coincidem")
      return
    }

    setLoading(true)
    try {
      const res = await fetch("/api/users/reset-password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: user.id, password: novaSenha }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(data.error || "Erro ao redefinir senha")
        return
      }

      toast.success("Senha redefinida com sucesso")
      setNovaSenha("")
      setConfirmarSenha("")
      onClose()
    } catch {
      toast.error("Erro ao conectar com o servidor")
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-reset-senha-title"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md rounded-3xl shadow-2xl border border-[var(--border-subtle)] bg-[var(--surface)] overflow-hidden transition-colors duration-300">
        <div className="relative h-32 bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)]">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/10 hover:bg-black/20 text-white backdrop-blur-md transition-all focus:outline-none focus:ring-2 focus:ring-white/50"
            aria-label="Fechar modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-8 pb-8">
          <div className="relative -mt-16 mb-6 flex justify-center">
            <div className="w-16 h-16 rounded-full border-4 border-[var(--surface)] bg-[var(--surface-elevated)] flex items-center justify-center shadow-lg">
              <Lock size={32} className="text-[var(--primary)]" />
            </div>
          </div>

          <div className="text-center mb-6">
            <h2 id="modal-reset-senha-title" className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
              Redefinir Senha
            </h2>
            <p className="text-sm font-medium opacity-70 mt-1 text-[var(--foreground)]">
              Defina uma nova senha para <strong>{user.name}</strong>
            </p>
            <p className="text-xs opacity-50 mt-2 text-[var(--foreground)]">
              Usuario: {user.email} &bull; {user.role}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4">
            {/* Nova senha */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider ml-1 opacity-70 text-[var(--foreground)]">
                Nova senha
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 opacity-50 text-[var(--foreground)]"
                  size={18}
                />
                <input
                  type={mostrarNova ? "text" : "password"}
                  placeholder="Minimo 6 caracteres"
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  className="w-full pl-11 pr-10 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--background)] text-[var(--foreground)] text-sm outline-none transition-all focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)]"
                />
                <button
                  type="button"
                  onClick={() => setMostrarNova(!mostrarNova)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs opacity-60 hover:opacity-100 transition-opacity p-1"
                  aria-label="Mostrar/ocultar senha"
                >
                  {mostrarNova ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Repita a senha */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider ml-1 opacity-70 text-[var(--foreground)]">
                Repita a senha
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 opacity-50 text-[var(--foreground)]"
                  size={18}
                />
                <input
                  type={mostrarConfirmar ? "text" : "password"}
                  placeholder="Confirme a nova senha"
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                  className="w-full pl-11 pr-10 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--background)] text-[var(--foreground)] text-sm outline-none transition-all focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)]"
                />
                <button
                  type="button"
                  onClick={() => setMostrarConfirmar(!mostrarConfirmar)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs opacity-60 hover:opacity-100 transition-opacity p-1"
                  aria-label="Mostrar/ocultar senha"
                >
                  {mostrarConfirmar ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {(novaSenha || confirmarSenha) && novaSenha !== confirmarSenha && (
                <p className="text-xs text-red-500 dark:text-red-400 ml-1">As senhas nao coincidem</p>
              )}
            </div>

            <div className="flex items-center gap-3 mt-8">
              <button
                onClick={onClose}
                type="button"
                className="flex-1 px-4 py-3 text-sm font-semibold rounded-xl border border-transparent hover:bg-black/5 dark:hover:bg-white/10 text-[var(--foreground)] transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-[2] relative px-4 py-3 text-sm font-semibold rounded-xl shadow-sm disabled:opacity-70 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 bg-[var(--primary)] text-white hover:opacity-90"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  "Confirmar Mudanca"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>,
    document.body
  )
}
