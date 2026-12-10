import { useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/app/StatusBadge";
import { formatBRL, formatDate, progressOf } from "@/lib/format";
import { CAUSE_STATUS, CATEGORY_LABEL } from "@/lib/labels";
import { updateCauseStatus } from "@/lib/server-fns";
import { useProfile } from "@/lib/useProfile";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 text-[12px] outline-none focus:border-primary/40";

export default function CauseAdminCard({ cause, onChanged }) {
  const { profile } = useProfile();
  const [status, setStatus] = useState(cause.status);
  const [results, setResults] = useState(cause.results || "");
  const [showUpdate, setShowUpdate] = useState(false);
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateBody, setUpdateBody] = useState("");
  const [saving, setSaving] = useState(false);
  const changeStatus = useServerFn(updateCauseStatus);
  const progress = progressOf(cause);

  async function saveStatus() {
    setSaving(true);
    try {
      await changeStatus({ data: { causeId: cause.id, status, results } });
      toast.success("Situação atualizada.");
      onChanged?.();
    } catch (err) {
      toast.error(err?.message || "Não foi possível atualizar.");
    } finally {
      setSaving(false);
    }
  }

  async function publishUpdate(e) {
    e.preventDefault();
    if (!updateTitle.trim() || !updateBody.trim()) return;
    try {
      await base44.entities.CauseUpdate.create({
        cause_id: cause.id,
        title: updateTitle,
        body: updateBody,
        author_name: profile?.full_name || "Equipe InvestClub",
      });
      setUpdateTitle("");
      setUpdateBody("");
      setShowUpdate(false);
      toast.success("Atualização publicada na causa.");
    } catch {
      toast.error("Não foi possível publicar a atualização.");
    }
  }

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge kind="cause" value={cause.status} />
            <span className="text-[10.5px] uppercase tracking-[0.1em] text-muted-foreground">
              {CATEGORY_LABEL[cause.category] || "Causa"}
            </span>
          </div>
          <p className="mt-2 font-heading text-[14.5px] font-semibold text-foreground">{cause.title}</p>
          <p className="mt-1 text-[11.5px] text-muted-foreground">
            {formatBRL(cause.confirmed_amount)} de {formatBRL(cause.goal_amount)} · {progress}% ·{" "}
            {[cause.city, cause.state].filter(Boolean).join(" · ")}
            {cause.deadline ? ` · até ${formatDate(cause.deadline)}` : ""}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Parceira: {cause.partner_name || "sem vínculo"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-9 rounded-full border border-border bg-background px-3 text-[11.5px]">
            {Object.entries(CAUSE_STATUS).map(([value, s]) => (
              <option key={value} value={value}>
                {s.label}
              </option>
            ))}
          </select>
          <Button size="sm" className="h-9 rounded-full text-[11.5px]" onClick={saveStatus} disabled={saving}>
            Salvar
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-9 rounded-full text-[11.5px]"
            onClick={() => setShowUpdate((v) => !v)}
          >
            <Plus className="mr-1 h-3.5 w-3.5" /> Atualização
          </Button>
        </div>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
        <textarea
          value={results}
          onChange={(e) => setResults(e.target.value)}
          rows={2}
          placeholder="Resultados e prestação de contas (visível no catálogo)"
          className={inputClass}
        />
      </div>

      {showUpdate && (
        <form onSubmit={publishUpdate} className="mt-3 rounded-xl border border-border/80 bg-background p-3">
          <input
            value={updateTitle}
            onChange={(e) => setUpdateTitle(e.target.value)}
            placeholder="Título da atualização"
            className={inputClass}
          />
          <textarea
            value={updateBody}
            onChange={(e) => setUpdateBody(e.target.value)}
            rows={2}
            placeholder="O que mudou nesta causa?"
            className={inputClass}
          />
          <Button type="submit" size="sm" className="mt-2 h-8 rounded-full text-[11.5px]">
            Publicar atualização
          </Button>
        </form>
      )}
    </div>
  );
}