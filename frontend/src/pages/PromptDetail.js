import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Lock, Heart, Bookmark, Copy, ShoppingCart, Star, Eye, BadgeCheck, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { api, apiError, resolveImageUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import NeonButton from "@/components/vaio/NeonButton";
import ModelBadge from "@/components/vaio/ModelBadge";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { formatPrice, formatCount, timeAgo } from "@/lib/format";
import { PageSpinner } from "@/components/vaio/Loaders";

export default function PromptDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [p, setP] = useState(null);
  const [loading, setLoading] = useState(true);
  const [related, setRelated] = useState([]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api.get(`/prompts/${id}`)
      .then(async (r) => {
        if (!alive) return;
        setP(r.data);
        // related
        const rel = await api.get("/prompts", { params: { category: r.data.category, limit: 6 } });
        setRelated((rel.data.items || []).filter((x) => x.id !== id).slice(0, 4));
      })
      .catch((e) => toast.error(apiError(e)))
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [id]);

  async function toggleLike() {
    if (!user) { navigate("/login"); return; }
    try {
      const r = await api.post(`/prompts/${id}/like`);
      setP((x) => ({ ...x, is_liked: r.data.liked, likes: (x.likes || 0) + (r.data.liked ? 1 : -1) }));
    } catch (e) { toast.error(apiError(e)); }
  }
  async function toggleSave() {
    if (!user) { navigate("/login"); return; }
    try {
      const r = await api.post(`/prompts/${id}/save`);
      setP((x) => ({ ...x, is_saved: r.data.saved }));
      toast.success(r.data.saved ? "Saved to your library" : "Removed from saved");
    } catch (e) { toast.error(apiError(e)); }
  }
  async function copyPrompt() {
    if (!p) return;
    if (p.locked) {
      toast.error("This prompt is locked. Purchase to unlock the full text.");
      return;
    }
    try {
      await navigator.clipboard.writeText(p.prompt_text);
      toast.success("Prompt copied to clipboard");
    } catch (e) {
      toast.error("Could not copy. Select & copy manually.");
    }
  }

  if (loading) return <PageSpinner label="Loading prompt…" />;
  if (!p) return <PageSpinner label="Not found" />;

  const img = resolveImageUrl(p.preview_image_url) || "https://images.unsplash.com/photo-1537135201917-2d9f9bbe00b5?crop=entropy&cs=srgb&fm=jpg&q=85";

  return (
    <div data-testid="prompt-detail-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      <Link to="/marketplace" className="inline-flex items-center gap-1 text-sm text-white/65 hover:text-white mb-5">
        <ArrowLeft className="w-4 h-4" /> Back to marketplace
      </Link>

      <div className="grid lg:grid-cols-12 gap-6 lg:gap-10">
        <div className="lg:col-span-8">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <div className="relative rounded-3xl overflow-hidden border border-white/10 glow-soft">
              <img src={img} alt={p.title} className="w-full max-h-[520px] object-cover" />
              <div className="absolute top-3 left-3"><ModelBadge slug={p.model} /></div>
              {p.category && (
                <div className="absolute top-3 right-3">
                  <Badge className="bg-black/55 border-white/10 text-white text-[11px]">{p.category}</Badge>
                </div>
              )}
            </div>
          </motion.div>

          <div className="mt-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{p.title}</h1>
            <p className="mt-2 text-white/70">{p.description}</p>
            <div className="mt-3 flex items-center gap-3 text-xs text-white/55">
              <span className="inline-flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {formatCount(p.views)} views</span>
              <span className="inline-flex items-center gap-1"><Heart className="w-3.5 h-3.5" /> {formatCount(p.likes)} likes</span>
              <span className="inline-flex items-center gap-1"><Bookmark className="w-3.5 h-3.5" /> {formatCount(p.saves)} saves</span>
              <span>· {timeAgo(p.created_at)}</span>
            </div>
            {(p.tags?.length || p.style_tags?.length) && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {p.style_tags?.map((t) => (
                  <span key={t} className="text-[11px] px-2.5 py-1 rounded-full bg-[hsl(var(--accent))]/10 text-[hsl(var(--accent))] border border-[hsl(var(--accent))]/30">#{t}</span>
                ))}
                {p.tags?.map((t) => (
                  <span key={t} className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 text-white/70 border border-white/10">{t}</span>
                ))}
              </div>
            )}
          </div>

          <Tabs defaultValue="prompt" className="mt-8">
            <TabsList className="bg-white/5 border border-white/10 rounded-xl">
              <TabsTrigger value="prompt" className="data-[state=active]:bg-[hsl(var(--primary))]/20 data-[state=active]:text-white" data-testid="tab-prompt">Prompt</TabsTrigger>
              <TabsTrigger value="details" className="data-[state=active]:bg-[hsl(var(--primary))]/20 data-[state=active]:text-white" data-testid="tab-details">Details</TabsTrigger>
              <TabsTrigger value="reviews" className="data-[state=active]:bg-[hsl(var(--primary))]/20 data-[state=active]:text-white" data-testid="tab-reviews">Reviews</TabsTrigger>
            </TabsList>
            <TabsContent value="prompt" className="mt-4">
              <div className="relative rounded-2xl panel hairline p-5">
                {p.locked ? (
                  <div className="relative" data-testid="prompt-locked-overlay">
                    <div className="select-none blur-[6px] opacity-70 mono text-sm whitespace-pre-wrap text-white/90">
                      {p.prompt_text || ""}{"\n"}
                      {Array(6).fill("— hidden until you purchase — ").join("\n")}
                    </div>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                      <Lock className="w-6 h-6 text-[hsl(var(--primary))] mb-2" />
                      <p className="text-white text-sm max-w-md">This prompt is locked. Purchase to instantly unlock the full text and download access.</p>
                      <NeonButton variant="primary" className="mt-3 h-9 px-4" data-testid="prompt-unlock-button">
                        <ShoppingCart className="w-4 h-4 mr-1" /> Unlock for {formatPrice(p.price_usd)}
                      </NeonButton>
                      <span className="mt-2 text-[11px] text-white/45">Stripe & PayPal checkout — coming in Phase 2 of build.</span>
                    </div>
                  </div>
                ) : (
                  <pre data-testid="prompt-text" className="mono text-sm whitespace-pre-wrap text-white/95 leading-relaxed">{p.prompt_text}</pre>
                )}
              </div>
              {!p.locked && (
                <div className="mt-3 flex items-center gap-2">
                  <NeonButton variant="outline" onClick={copyPrompt} className="h-9 px-4 text-sm" data-testid="copy-prompt-button">
                    <Copy className="w-4 h-4 mr-1.5" /> Copy prompt
                  </NeonButton>
                </div>
              )}
            </TabsContent>
            <TabsContent value="details" className="mt-4">
              <div className="rounded-2xl panel hairline p-5 grid sm:grid-cols-2 gap-4 text-sm">
                <Detail k="AI Model" v={p.model} />
                <Detail k="Category" v={p.category} />
                <Detail k="Style" v={p.style_tags?.join(", ") || "—"} />
                <Detail k="Price" v={formatPrice(p.price_usd)} />
                <Detail k="Created" v={timeAgo(p.created_at)} />
                <Detail k="Updated" v={timeAgo(p.updated_at)} />
              </div>
            </TabsContent>
            <TabsContent value="reviews" className="mt-4">
              <div className="rounded-2xl panel hairline p-6 text-sm text-white/70">
                {p.rating_count ? (
                  <div>{p.rating_avg.toFixed(1)} · {p.rating_count} reviews</div>
                ) : (
                  <div>No reviews yet. Reviews open after first purchase — coming in Phase 4.</div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right rail */}
        <aside className="lg:col-span-4">
          <div className="rounded-2xl glass-strong p-5 sticky top-24">
            <div className="flex items-baseline justify-between">
              <div className="text-3xl font-bold text-white" data-testid="detail-price">{formatPrice(p.price_usd)}</div>
              <span className="text-[11px] text-white/55 mono">USD</span>
            </div>
            <div className="mt-4 grid gap-2">
              {p.locked ? (
                <NeonButton variant="primary" className="h-11 w-full" data-testid="prompt-buy-button">
                  <ShoppingCart className="w-4 h-4 mr-1.5" /> Buy & Unlock
                </NeonButton>
              ) : (
                <NeonButton variant="primary" className="h-11 w-full" onClick={copyPrompt} data-testid="prompt-copy-cta">
                  <Copy className="w-4 h-4 mr-1.5" /> Copy Prompt
                </NeonButton>
              )}
              <div className="grid grid-cols-2 gap-2">
                <NeonButton variant="outline" onClick={toggleLike} data-testid="detail-like-button" className="h-10">
                  <Heart className={`w-4 h-4 mr-1.5 ${p.is_liked ? "fill-current text-[hsl(var(--primary))]" : ""}`} /> {p.is_liked ? "Liked" : "Like"}
                </NeonButton>
                <NeonButton variant="outline" onClick={toggleSave} data-testid="detail-save-button" className="h-10">
                  <Bookmark className={`w-4 h-4 mr-1.5 ${p.is_saved ? "fill-current text-[hsl(var(--accent))]" : ""}`} /> {p.is_saved ? "Saved" : "Save"}
                </NeonButton>
              </div>
            </div>
            <div className="mt-5 border-t border-white/10 pt-4 flex items-center gap-3">
              <img src={p.creator_avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120"} alt={p.creator_username} className="w-10 h-10 rounded-full object-cover border border-white/15" />
              <div className="min-w-0">
                <Link to={`/u/${p.creator_username}`} className="text-sm font-semibold text-white truncate flex items-center gap-1 hover:underline">
                  {p.creator_display_name} <BadgeCheck className="w-3.5 h-3.5 text-[hsl(var(--accent))]" />
                </Link>
                <div className="text-[11px] text-white/55">@{p.creator_username}</div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div className="mt-14">
          <h2 className="text-xl font-semibold text-white mb-4">Related prompts</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((r) => (
              <Link key={r.id} to={`/prompt/${r.id}`} className="rounded-2xl panel hairline overflow-hidden block hover:border-white/20">
                <div className="aspect-[4/3] overflow-hidden">
                  <img src={resolveImageUrl(r.preview_image_url)} className="w-full h-full object-cover" alt={r.title} />
                </div>
                <div className="p-3 text-sm text-white line-clamp-2">{r.title}</div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({ k, v }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[11px] tracking-[0.18em] uppercase text-white/55">{k}</span>
      <span className="text-white">{v}</span>
    </div>
  );
}
