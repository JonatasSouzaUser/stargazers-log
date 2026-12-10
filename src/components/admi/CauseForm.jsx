import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { ImagePlus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { CATEGORIES, IDENTITY_OPTIONS } from "@/lib/labels";
import { uploadPublic } from "@/lib/files";
import { publishCause } from "@/lib/server-fns";

const inputClass =
  "mt-1.5 h-10 w-full rounded-xl border border-border bg-background px-3 text-[12.5px] outline-none focus:border-primary/40";

export default function CauseForm({ request, partners = [], onCreated }) {
  const [form, setForm] = useState({
    title: "",
    summary: "",
    story: "",
    category: "educacao",
    city: "",
    state: "",
    goal_amount: "",
    available_amount: "",
    deadline: "",
    partner_id: "",
    partner_name: "",
    image_url: "",
    identity: "parcial",
    beneficiary_display: "",
    objective: "",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const publish = useServerFn(publishCause);

  useEffect(() => {
    if (!request) return;
    const needed = Number(request.amount_needed || 0) - Number(request.amount_available || 0);
    setForm((f) => ({
      ...f,
      title: request.goal || "",
      summary: (request.need_description || "").slice(0, 280),
      story: request.need_description || "",
      category: ["educacao", "empreendedorismo"].includes(request.category) ? request.category : "outro",
      city: request.city || "",
      state: request.state || "",
      goal_amount: needed > 0 ? String(needed) : "",
      available_amount: String(request.amount_available || 0),
      identity: request.identity || "parcial",
      beneficiary_display:
        request.identity === "anonimo" ? "Beneficiário em anonimato" : request.beneficiary_name,
    }));
  }, [request?.id]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function handleImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPublic(file);
      set("image_url", url);
      toast.success("Imagem enviada.");
    } catch {
      toast.error("Não foi possível enviar a imagem.");
    } finally {
      setUploading(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    const goal = Number(String(form.goal_amount).replace(",", "."));
    if (!form.title.trim() || !form.summary.trim() || !form.story.trim()) {
      toast.error("Preencha título, resumo e história.");
      return;
    }
    if (!goal || goal <= 0) {
      toast.error("Informe a meta financeira.");
      return;
    }
    setSaving(true);
    try {
      const partner = partners.find((p) => p.id === form.partner_id);
      const res = await publish({
        data: {
          requestId: request?.id,
          title: form.title,
          summary: form.summary,
          story: form.story,
          category: form.category,
          city: form.city || undefined,
          state: form.state || undefined,
          goal_amount: goal,
          available_amount: Number(String(form.available_amount || 0).replace(",", ".")) || 0,
          deadline: form.deadline || undefined,
          partner_id: form.partner_id || undefined,
          partner_name: partner?.name || form.partner_name || undefined,
          image_url: form.image_url || undefined,
          identity: form.identity,
          beneficiary_display: form.beneficiary_display || undefined,
          objective: form.objective || undefined,
        },
      });
      toast.success("Causa publicada no catálogo.");
      onCreated?.(res.id);
    } catch (err) {
      toast.error(err?.message || "Não foi possível publicar a causa.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="text-[11.5px] font-medium text-foreground/80">Título da causa</label>
          <input value={form.title} onChange={(e) => set("title", e.target.value)} className={inputClass} />
        </div>
        <div className="sm:col-span-2">
          <label className="text-[11.5px] font-medium text-foreground/80">Resumo (aparece no cartão)</label>
          <textarea value={form.summary} onChange={(e) => set("summary", e.target.value)} rows={2} className={inputClass} />
        </div>
        <div className="sm:col-span-2">
          <label className="text-[11.5px] font-medium text-foreground/80">História autorizada</label>
          <textarea value={form.story} onChange={(e) => set("story", e.target.value)} rows={4} className={inputClass} />
        </div>
        <div>
          <label className="text-[11.5px] font-medium text-foreground/80">Categoria</label>
          <select value={form.category} onChange={(e) => set("category", e.target.value)} className={inputClass}>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
            <option value="outro">Outra categoria</option>
          </select>
        </div>
        <div>
          <label className="text-[11.5px] font-medium text-foreground/80">Meta financeira (R$)</label>
          <input value={form.goal_amount} onChange={(e) => set("goal_amount", e.target.value)} inputMode="decimal" className={inputClass} />
        </div>
        <div>
          <label className="text-[11.5px] font-medium text-foreground/80">Valor já disponível (R$)</label>
          <input value={form.available_amount} onChange={(e) => set("available_amount", e.target.value)} inputMode="decimal" className={inputClass} />
        </div>
        <div>
          <label className="text-[11.5px] font-medium text-foreground/80">Prazo de captação</label>
          <input type="date" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="text-[11.5px] font-medium text-foreground/80">Cidade</label>
          <input value={form.city} onChange={(e) => set("city", e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="text-[11.5px] font-medium text-foreground/80">UF</label>
          <input value={form.state} onChange={(e) => set("state", e.target.value.toUpperCase().slice(0, 2))} className={inputClass} />
        </div>
        <div>
          <label className="text-[11.5px] font-medium text-foreground/80">Instituição parceira</label>
          <select value={form.partner_id} onChange={(e) => set("partner_id", e.target.value)} className={inputClass}>
            <option value="">Sem vínculo (definir depois)</option>
            {partners.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[11.5px] font-medium text-foreground/80">Identificação pública</label>
          <select value={form.identity} onChange={(e) => set("identity", e.target.value)} className={inputClass}>
            {IDENTITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[11.5px] font-medium text-foreground/80">Nome público do beneficiário</label>
          <input value={form.beneficiary_display} onChange={(e) => set("beneficiary_display", e.target.value)} className={inputClass} />
        </div>
        <div className="sm:col-span-2">
          <label className="text-[11.5px] font-medium text-foreground/80">Objetivo da causa</label>
          <textarea value={form.objective} onChange={(e) => set("objective", e.target.value)} rows={2} className={inputClass} />
        </div>
        <div className="sm:col-span-2">
          <label className="text-[11.5px] font-medium text-foreground/80">Imagem de apresentação</label>
          <div className="mt-1.5 flex items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-3.5 py-2 text-[12px] text-foreground/80 hover:border-primary/40">
              <ImagePlus className="h-3.5 w-3.5" /> {uploading ? "Enviando..." : "Enviar imagem"}
              <input type="file" accept="image/*" className="hidden" onChange={handleImage} disabled={uploading} />
            </label>
            {form.image_url && <span className="text-[11px] text-primary">Imagem anexada</span>}
          </div>
          <p className="mt-1 text-[10.5px] text-muted-foreground">
            A imagem é publicada no catálogo (armazenada publicamente).
          </p>
        </div>
      </div>
      <Button type="submit" disabled={saving || uploading} className="rounded-full px-6">
        {saving ? "Publicando..." : "Publicar causa"}
      </Button>
    </form>
  );
}