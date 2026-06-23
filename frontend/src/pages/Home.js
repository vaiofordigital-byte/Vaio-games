import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Zap, BadgeCheck, TrendingUp, Wand2, Crown } from "lucide-react";
import { motion } from "framer-motion";
import { api, apiError } from "@/lib/api";
import PromptCard from "@/components/vaio/PromptCard";
import NeonButton from "@/components/vaio/NeonButton";
import { GridSkeleton } from "@/components/vaio/Loaders";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

const HERO_IMG = "https://images.pexels.com/photos/31971471/pexels-photo-31971471.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";

export default function Home() {
  const { user } = useAuth();
  const [trending, setTrending] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [newest, setNewest] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [t, f, n, c] = await Promise.all([
          api.get("/prompts/trending?limit=8"),
          api.get("/prompts/featured?limit=4"),
          api.get("/prompts/new?limit=8"),
          api.get("/categories"),
        ]);
        if (!alive) return;
        setTrending(t.data.items || []);
        setFeatured(f.data.items || []);
        setNewest(n.data.items || []);
        setCategories(c.data.items || []);
      } catch (e) {
        toast.error(apiError(e));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  async function quickLike(p) {
    if (!user) { toast("Sign in to like prompts"); return; }
    try {
      const r = await api.post(`/prompts/${p.id}/like`);
      const liked = r.data.liked;
      const patch = (arr) => arr.map((x) => x.id === p.id ? { ...x, is_liked: liked, likes: (x.likes || 0) + (liked ? 1 : -1) } : x);
      setTrending(patch); setFeatured(patch); setNewest(patch);
    } catch (e) { toast.error(apiError(e)); }
  }
  async function quickSave(p) {
    if (!user) { toast("Sign in to save prompts"); return; }
    try {
      const r = await api.post(`/prompts/${p.id}/save`);
      const saved = r.data.saved;
      const patch = (arr) => arr.map((x) => x.id === p.id ? { ...x, is_saved: saved } : x);
      setTrending(patch); setFeatured(patch); setNewest(patch);
    } catch (e) { toast.error(apiError(e)); }
  }

  return (
    <div data-testid="home-page">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-16 lg:pb-24 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-1 text-[11px] tracking-[0.18em] uppercase text-white/75 mb-5">
                <Sparkles className="w-3.5 h-3.5 text-[hsl(var(--accent))]" /> Premium AI Prompt Marketplace
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.03] text-white">
                Unlock <span className="text-glow-violet text-[hsl(var(--primary))]">cinematic AI</span><br />
                with prompts that ship.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-white/70 max-w-xl">
                Browse, buy, sell, and download high-quality prompts for Midjourney, ChatGPT, Flux, Leonardo, Gemini, and more. Built for creators who demand AAA results.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/marketplace" data-testid="hero-cta-browse">
                  <NeonButton variant="primary" className="h-11 px-5">
                    Browse Marketplace <ArrowRight className="w-4 h-4 ml-1" />
                  </NeonButton>
                </Link>
                <Link to={user ? "/submit" : "/register"} data-testid="hero-cta-creator">
                  <NeonButton variant="outline" className="h-11 px-5">
                    <Wand2 className="w-4 h-4 mr-1" /> Become a Creator
                  </NeonButton>
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-white/55">
                <span className="inline-flex items-center gap-1.5"><BadgeCheck className="w-4 h-4 text-[hsl(var(--accent))]" /> Verified creators</span>
                <span className="inline-flex items-center gap-1.5"><Zap className="w-4 h-4 text-[hsl(var(--primary))]" /> Instant unlock</span>
                <span className="inline-flex items-center gap-1.5"><Crown className="w-4 h-4 text-yellow-300" /> Premium packs</span>
              </div>
            </motion.div>
          </div>
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="relative scan-overlay"
            >
              <div className="relative rounded-3xl overflow-hidden border border-white/10 glow-soft">
                <img src={HERO_IMG} alt="Cyber phantom hero" className="w-full h-[420px] sm:h-[520px] object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                  <div>
                    <div className="text-[11px] tracking-[0.22em] uppercase text-white/65">Featured Drop</div>
                    <h3 className="text-xl sm:text-2xl font-semibold text-white mt-1">Cyber Phantom Assassin — Cinematic Pack</h3>
                  </div>
                  <Link to="/marketplace?category=cyberpunk">
                    <NeonButton variant="accent" className="h-9 px-4 text-xs">Explore</NeonButton>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2" data-testid="home-categories">
        <div className="flex items-end justify-between mb-4">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">Explore by category</h2>
          <Link to="/marketplace" className="text-xs text-white/65 hover:text-white">View all→</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {categories.slice(0, 10).map((c) => (
            <Link
              key={c.slug}
              to={`/category/${c.slug}`}
              data-testid={`category-tile-${c.slug}`}
              className="group rounded-2xl panel hairline p-4 hover:border-white/20 transition relative overflow-hidden"
            >
              <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-[hsl(var(--primary))]/10 blur-2xl group-hover:bg-[hsl(var(--primary))]/20" />
              <div className="relative">
                <div className="text-sm font-semibold text-white">{c.name}</div>
                <div className="mt-1 text-[11px] text-white/55 mono">{c.count || 0} prompts</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14" data-testid="home-featured-section">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">Featured prompts</h2>
            <p className="text-sm text-white/55">Hand-picked drops from top creators.</p>
          </div>
          <Link to="/marketplace?sort=trending" className="text-xs text-white/65 hover:text-white">See more→</Link>
        </div>
        {loading ? <GridSkeleton count={4} /> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {featured.map((p) => <PromptCard key={p.id} prompt={p} onLike={quickLike} onSave={quickSave} />)}
          </div>
        )}
      </section>

      {/* TRENDING */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14" data-testid="home-trending-section">
        <div className="flex items-end justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[hsl(var(--accent))]" />
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">Trending now</h2>
          </div>
          <Link to="/marketplace?sort=trending" className="text-xs text-white/65 hover:text-white">View all→</Link>
        </div>
        {loading ? <GridSkeleton count={8} /> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {trending.map((p) => <PromptCard key={p.id} prompt={p} onLike={quickLike} onSave={quickSave} />)}
          </div>
        )}
      </section>

      {/* NEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14" data-testid="home-new-section">
        <div className="flex items-end justify-between mb-4">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">New arrivals</h2>
          <Link to="/marketplace?sort=new" className="text-xs text-white/65 hover:text-white">Browse→</Link>
        </div>
        {loading ? <GridSkeleton count={8} /> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {newest.map((p) => <PromptCard key={p.id} prompt={p} onLike={quickLike} onSave={quickSave} />)}
          </div>
        )}
      </section>

      {/* CTA BAND */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="relative overflow-hidden rounded-3xl glass-strong p-8 sm:p-12">
          <div className="absolute -top-32 -left-32 w-72 h-72 rounded-full bg-[hsl(var(--primary))]/25 blur-3xl" />
          <div className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full bg-[hsl(var(--accent))]/20 blur-3xl" />
          <div className="relative grid lg:grid-cols-2 gap-6 items-center">
            <div>
              <h3 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">Earn from your craft.</h3>
              <p className="mt-2 text-white/75">List your prompts, set your price, and earn each time creators buy. Built-in analytics, instant payouts, and a global audience.</p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link to={user ? "/submit" : "/register"} data-testid="cta-submit">
                <NeonButton variant="primary" className="h-11 px-5">Start Selling</NeonButton>
              </Link>
              <Link to="/pricing">
                <NeonButton variant="outline" className="h-11 px-5">View Plans</NeonButton>
              </Link>
            </div>
          </div>
        </div>
      </section>
      <div className="h-20" />
    </div>
  );
}
