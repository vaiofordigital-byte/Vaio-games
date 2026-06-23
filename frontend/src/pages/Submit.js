import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Wand2, Loader2, Sparkles, Image as ImageIcon, ArrowLeft, Save } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { api, apiError, resolveImageUrl } from "@/lib/api";
import NeonButton from "@/components/vaio/NeonButton";
import ModelBadge from "@/components/vaio/ModelBadge";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth-context";

export default function Submit() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [models, setModels] = useState([]);
  const [form, setForm] = useState({
    title: "", description: "", prompt_text: "",
    category: "cyberpunk", model: "midjourney",
    style_tags: [], tags: [],
    price_usd: 0, preview_image_url: "",
  });
  const [tagInput, setTagInput] = useState("");
  const [styleInput, setStyleInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    (async () => {
      const [c, m] = await Promise.all([api.get("/categories"), api.get("/ai-models")]);
      setCategories(c.data.items || []);
      setModels(m.data.items || []);
    })();
  }, []);

  const previewSrc = useMemo(() => resolveImageUrl(form.preview_image_url) || "", [form.preview_image_url]);

  function update(k, v) { setForm((f) => ({ ...f, [k]: v })); }
  function addTag(kind) {
    const v = (kind === "tag" ? tagInput : styleInput).trim().toLowerCase().replace(/\s+/g, "-");
    if (!v) return;
    if (kind === "tag") {
      if (!form.tags.includes(v) && form.tags.length < 15) update("tags", [...form.tags, v]);
      setTagInput("");
    } else {
      if (!form.style_tags.includes(v) && form.style_tags.length < 10) update("style_tags", [...form.style_tags, v]);
      setStyleInput("");
    }
  }
  function removeTag(kind, v) {
    if (kind === "tag") update("tags", form.tags.filter((t) => t !== v));
    else update("style_tags", form.style_tags.filter((t) => t !== v));
  }

  async function generatePreview() {
    if (!form.prompt_text || form.prompt_text.length < 10) {
      toast.error("Write a prompt (10+ chars) first, then generate.");
      return;
    }
    setGenerating(true);
    try {
      const { data } = await api.post("/ai/generate-preview", { prompt: form.prompt_text });
      update("preview_image_url", data.url);
      toast.success("AI preview generated");
    } catch (e) {
      toast.error(apiError(e));
    } finally {
      setGenerating(false);
    }
  }

  async function submit() {
    if (form.title.length < 4 || form.description.length < 10 || form.prompt_text.length < 10) {
      toast.error("Please fill title, description, and prompt text.");
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post("/prompts", form);
      toast.success("Prompt published");
      navigate(`/prompt/${data.id}`);
    } catch (e) {
      toast.error(apiError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div data-testid="submit-page" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1 text-sm text-white/65 hover:text-white mb-4">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>
      <h1 className="text-3xl font-bold text-white tracking-tight">Submit a new prompt</h1>
      <p className="text-sm text-white/55 mt-1">Craft a premium listing. Generate an AI preview or paste your own image URL.</p>

      <div className="mt-6 grid lg:grid-cols-12 gap-6">
        {/* Left: form */}
        <div className="lg:col-span-7 space-y-5">
          <Field label="Title">
            <input data-testid="submit-title" value={form.title} onChange={(e) => update("title", e.target.value)}
              placeholder="e.g. Cyber Phantom Assassin — Cinematic Splash"
              className="w-full h-11 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-[hsl(var(--ring))]" />
          </Field>
          <Field label="Description">
            <Textarea data-testid="submit-description" value={form.description} onChange={(e) => update("description", e.target.value)}
              placeholder="What does this prompt produce? Who should use it?"
              className="min-h-[90px] bg-white/5 border-white/10 text-white" />
          </Field>
          <Field label="Prompt text">
            <Textarea data-testid="submit-prompt-textarea" value={form.prompt_text} onChange={(e) => update("prompt_text", e.target.value)}
              placeholder="Paste your full prompt here…"
              className="min-h-[180px] bg-white/5 border-white/10 text-white font-mono text-sm" />
          </Field>
          <div className="grid sm:grid-cols-3 gap-3">
            <Field label="Category">
              <select data-testid="submit-category" value={form.category} onChange={(e) => update("category", e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none">
                {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="AI Model">
              <select data-testid="submit-model" value={form.model} onChange={(e) => update("model", e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none">
                {models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
              </select>
            </Field>
            <Field label="Price (USD)">
              <input data-testid="submit-price" type="number" min="0" step="0.01" value={form.price_usd}
                onChange={(e) => update("price_usd", Number(e.target.value))}
                className="w-full h-11 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none" />
            </Field>
          </div>
          <Field label="Style tags">
            <div className="flex flex-wrap gap-2 mb-2">
              {form.style_tags.map((t) => (
                <button key={t} onClick={() => removeTag("style", t)} className="text-[11px] px-2.5 py-1 rounded-full bg-[hsl(var(--accent))]/12 text-[hsl(var(--accent))] border border-[hsl(var(--accent))]/30">#{t} ×</button>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={styleInput} onChange={(e) => setStyleInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag("style"); } }}
                placeholder="cinematic, photoreal…" className="flex-1 h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none" />
              <button onClick={() => addTag("style")} className="h-10 px-3 rounded-xl bg-white/8 border border-white/10 text-sm text-white hover:bg-white/12">Add</button>
            </div>
          </Field>
          <Field label="Tags">
            <div className="flex flex-wrap gap-2 mb-2">
              {form.tags.map((t) => (
                <button key={t} onClick={() => removeTag("tag", t)} className="text-[11px] px-2.5 py-1 rounded-full bg-white/6 text-white/85 border border-white/10">{t} ×</button>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag("tag"); } }}
                placeholder="e.g. phantom, neon, violet" className="flex-1 h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none" />
              <button onClick={() => addTag("tag")} className="h-10 px-3 rounded-xl bg-white/8 border border-white/10 text-sm text-white hover:bg-white/12">Add</button>
            </div>
          </Field>
          <Field label="Preview image URL (or generate)">
            <div className="flex gap-2">
              <input data-testid="submit-preview-url" value={form.preview_image_url} onChange={(e) => update("preview_image_url", e.target.value)}
                placeholder="https://… or use the Generate button" className="flex-1 h-11 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none" />
              <NeonButton variant="accent" onClick={generatePreview} disabled={generating} className="h-11 px-4" data-testid="submit-generate-preview-image-button">
                {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Wand2 className="w-4 h-4 mr-1.5" /> Generate</>}
              </NeonButton>
            </div>
          </Field>
          <div className="sticky bottom-3 z-10 -mx-2 px-2 pt-3">
            <NeonButton variant="primary" onClick={submit} disabled={busy} className="h-12 w-full text-base" data-testid="submit-prompt-publish-button">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4 mr-1.5" /> Publish</>}
            </NeonButton>
          </div>
        </div>

        {/* Right: live preview */}
        <div className="lg:col-span-5">
          <div className="sticky top-24">
            <div className="text-[11px] tracking-[0.18em] uppercase text-white/55 mb-2">Live preview</div>
            <motion.div layout className="rounded-2xl panel hairline overflow-hidden">
              <div className="relative aspect-[4/3] bg-[#0d0f1a]">
                {previewSrc ? (
                  <img src={previewSrc} className="w-full h-full object-cover" alt="preview" />
                ) : (
                  <div className="absolute inset-0 grid place-items-center text-white/40 text-sm flex-col">
                    <ImageIcon className="w-10 h-10 mb-2" />
                    Paste an image URL or click Generate
                  </div>
                )}
                <div className="absolute top-2 left-2"><ModelBadge slug={form.model} /></div>
              </div>
              <div className="p-4">
                <div className="text-sm font-semibold text-white line-clamp-2">{form.title || "Your prompt title"}</div>
                <div className="mt-1 text-xs text-white/65">@{user?.username || "you"}</div>
                <div className="mt-2 flex items-center justify-between text-xs text-white/70">
                  <span className="text-white">{form.price_usd > 0 ? `$${form.price_usd.toFixed(2)}` : "Free"}</span>
                  <span className="inline-flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-[hsl(var(--accent))]" /> Preview</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-[11px] tracking-[0.18em] uppercase text-white/55">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
