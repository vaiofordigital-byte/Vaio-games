import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Sliders } from "lucide-react";
import { api, apiError } from "@/lib/api";
import PromptCard from "@/components/vaio/PromptCard";
import FilterSidebar from "@/components/vaio/FilterSidebar";
import { GridSkeleton } from "@/components/vaio/Loaders";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

function useFilters() {
  const [sp, setSp] = useSearchParams();
  const filters = useMemo(() => ({
    q: sp.get("q") || undefined,
    category: sp.get("category") || undefined,
    model: sp.get("model") || undefined,
    style: sp.get("style") || undefined,
    tag: sp.get("tag") || undefined,
    min_price: sp.get("min_price") ? Number(sp.get("min_price")) : undefined,
    max_price: sp.get("max_price") ? Number(sp.get("max_price")) : undefined,
    sort: sp.get("sort") || "trending",
    page: sp.get("page") ? Number(sp.get("page")) : 1,
  }), [sp]);
  const update = (next) => {
    const merged = typeof next === "function" ? next(filters) : { ...filters, ...next };
    const params = {};
    Object.entries(merged).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && !(k === "sort" && v === "trending") && !(k === "page" && v === 1)) {
        params[k] = String(v);
      }
    });
    setSp(params, { replace: true });
  };
  return [filters, update];
}

export default function Marketplace() {
  const [filters, setFilters] = useFilters();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [models, setModels] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    (async () => {
      try {
        const [c, m] = await Promise.all([api.get("/categories"), api.get("/ai-models")]);
        setCategories(c.data.items || []);
        setModels(m.data.items || []);
      } catch (e) {}
    })();
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const params = { ...filters, limit: 24 };
    Object.keys(params).forEach((k) => params[k] === undefined && delete params[k]);
    api.get("/prompts", { params })
      .then((r) => { if (!alive) return; setItems(r.data.items || []); setTotal(r.data.total || 0); })
      .catch((e) => toast.error(apiError(e)))
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [filters]);

  async function quickLike(p) {
    if (!user) { toast("Sign in to like prompts"); return; }
    try {
      const r = await api.post(`/prompts/${p.id}/like`);
      setItems((arr) => arr.map((x) => x.id === p.id ? { ...x, is_liked: r.data.liked, likes: (x.likes || 0) + (r.data.liked ? 1 : -1) } : x));
    } catch (e) { toast.error(apiError(e)); }
  }
  async function quickSave(p) {
    if (!user) { toast("Sign in to save prompts"); return; }
    try {
      const r = await api.post(`/prompts/${p.id}/save`);
      setItems((arr) => arr.map((x) => x.id === p.id ? { ...x, is_saved: r.data.saved } : x));
    } catch (e) { toast.error(apiError(e)); }
  }

  const clearAll = () => setFilters({});
  const activeChips = Object.entries(filters)
    .filter(([k, v]) => v && k !== "sort" && k !== "page");

  return (
    <div data-testid="marketplace-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      <div className="flex items-end justify-between mb-4 gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Marketplace</h1>
          <p className="text-sm text-white/55">Discover {total.toLocaleString()} premium prompts across image, text, video, audio.</p>
        </div>
        <div className="lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <button data-testid="filters-open-button" className="inline-flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 h-10 text-sm text-white hover:bg-white/8">
                <Sliders className="w-4 h-4" /> Filters
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="bg-[#0B0C12] text-white border-white/10 w-[88vw] sm:w-[420px] p-4">
              <FilterSidebar mobile categories={categories} models={models} filters={filters} setFilters={setFilters} onClear={clearAll} />
            </SheetContent>
          </Sheet>
        </div>
      </div>
      {activeChips.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {activeChips.map(([k, v]) => (
            <button
              key={k}
              onClick={() => setFilters((f) => ({ ...f, [k]: undefined, page: 1 }))}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-3 py-1 text-[11px] text-white/85 hover:bg-white/10"
              data-testid={`active-filter-${k}`}
            >
              <span className="text-white/55">{k}:</span> {String(v)} ×
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="hidden lg:block">
          <FilterSidebar categories={categories} models={models} filters={filters} setFilters={setFilters} onClear={clearAll} />
        </div>
        <div className="flex-1 min-w-0">
          {loading ? <GridSkeleton count={12} /> : items.length === 0 ? (
            <div className="rounded-2xl panel hairline p-10 text-center text-white/65" data-testid="empty-state">
              No prompts match your filters. Try clearing them.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
              {items.map((p) => <PromptCard key={p.id} prompt={p} onLike={quickLike} onSave={quickSave} />)}
            </div>
          )}
          {/* simple pagination */}
          {total > 24 && (
            <div className="mt-8 flex items-center justify-center gap-3" data-testid="pagination">
              <button
                className="h-9 px-3 rounded-lg bg-white/5 border border-white/10 text-sm text-white hover:bg-white/10 disabled:opacity-50"
                disabled={(filters.page || 1) <= 1}
                onClick={() => setFilters((f) => ({ ...f, page: Math.max(1, (f.page || 1) - 1) }))}
              >← Prev</button>
              <span className="text-sm text-white/55 mono">Page {filters.page || 1} / {Math.max(1, Math.ceil(total / 24))}</span>
              <button
                className="h-9 px-3 rounded-lg bg-white/5 border border-white/10 text-sm text-white hover:bg-white/10 disabled:opacity-50"
                disabled={(filters.page || 1) >= Math.ceil(total / 24)}
                onClick={() => setFilters((f) => ({ ...f, page: (f.page || 1) + 1 }))}
              >Next →</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
