import { useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { formatBRL, formatDate } from "@/lib/format";
import { CATEGORY_LABEL, IDENTITY_LABEL } from "@/lib/labels";
import { openPrivate } from "@/lib/files";
import { submitRequestDecision } from "@/lib/server-fns";

const DECISIONS = [
  { value: "em_analise", label: "Em análise" },
  { value: "pendente", label: "Pendente de informações" },
  { value: "aprovada", label: "Aprovada" },
  { value: "aprovada_com_condicoes", label: "Aprovada com condições" },
  { value: "analise_especial", label: "Encaminhar para análise especial" },
  { value: "nao_aprovada", label: "Não aprovada" },
];

const inputClass =
  "mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-[12.5px] outline-none focus:border-primary/40";

export default function RequestReviewDialog({ request, open, onOpenChange, onDecided }) {
  const [status, setStatus] = useState(request?.status === "enviada" ? "em_analise" : request?.status || "em_analise");
  const [reason, setReason] = useState(request?.decision_reason || "");
  const [conditions, setConditions] = useState(request?.conditions || "");
  const [notes, setNotes] = useState(request?.admin_notes || "");
  const [saving, setSaving] = useState(false);
  const decide = useServerFn(submitRequestDecision);

  if (!request) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await decide({ data: { requestId: request.id, status, reason, conditions, notes } });
      toast.success("Decisão registrada e beneficiário notificado.");
      onOpenChange(false);
      onDecided?.();
    } catch (err) {
      toast.error(err?.message || "Não foi possível registrar a decisão.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-[18px]">{request.goal || request.beneficiary_name}</DialogTitle>
          <DialogDescription className="text-[12.5px]">
            {CATEGORY_LABEL[request.category] || "Categoria"} · enviada em {formatDate(request.created_date)}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border/80 p-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Beneficiário
            </p>
            <p className="mt-1.5 text-[12.5px] font-medium text-foreground">{request.beneficiary_name}</p>
            <p className="text-[11.5px] text-muted-foreground">{request.email}</p>
            <p className="text-[11.5px] text-muted-foreground">{request.phone || "Telefone não informado"}</p>
            <p className="mt-1 text-[11.5px] text-muted-foreground">
              {[request.city, request.state].filter(Boolean).join(" · ") || "Local não informado"}
            </p>
          </div>
          <div className="rounded-xl border border-border/80 p-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Socioeconômico
            </p>
            <p className="mt-1.5 text-[11.5px] text-foreground/80">Renda: {request.household_income || "—"}</p>
            <p className="text-[11.5px] text-foreground/80">Família: {request.household_size || "—"}</p>
            <p className="text-[11.5px] text-foreground/80">Trabalho: {request.employment_status || "—"}</p>
            <p className="mt-1 text-[11.5px] text-foreground/80">Identificação: {IDENTITY_LABEL[request.identity]}</p>
          </div>
          <div className="sm:col-span-2 rounded-xl border border-border/80 p-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Necessidade
            </p>
            <p className="mt-1.5 whitespace-pre-line text-[12.5px] leading-relaxed text-foreground/80">
              {request.need_description}
            </p>
            <div className="mt-3 flex flex-wrap gap-4 text-[11.5px]">
              <span>
                Necessário: <strong className="font-medium">{formatBRL(request.amount_needed)}</strong>
              </span>
              <span>
                Já possui: <strong className="font-medium">{formatBRL(request.amount_available)}</strong>
              </span>
            </div>
          </div>
          {(request.documents || []).length > 0 && (
            <div className="sm:col-span-2 rounded-xl border border-border/80 p-4">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Documentos
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {request.documents.map((d, i) => (
                  <button
                    key={i}
                    onClick={() => openPrivate(d.file_uri)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[11px] text-foreground/75 hover:border-primary/40"
                  >
                    <Paperclip className="h-3 w-3" /> {d.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
            Decisão da equipe
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[11.5px] font-medium text-foreground/80">Resultado</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
                {DECISIONS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11.5px] font-medium text-foreground/80">Condições (se houver)</label>
              <input value={conditions} onChange={(e) => setConditions(e.target.value)} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11.5px] font-medium text-foreground/80">Parecer enviado ao beneficiário</label>
              <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11.5px] font-medium text-foreground/80">Notas internas</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className={inputClass} />
            </div>
          </div>
          <Button type="submit" disabled={saving} className="mt-4 rounded-full px-6">
            {saving ? "Registrando..." : "Registrar decisão"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}