import { useEffect, useState } from "react";
import { Sliders, X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

const SORTS = [
  { value: "trending", label: "Trending" },
  { value: "new", label: "Newest" },
  { value: "popular", label: "Most Viewed" },
  { value: "top_rated", label: "Top Rated" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

export default function FilterSidebar({
  categories = [], models = [], filters, setFilters, onClear, mobile = false, onClose,
}) {
  const [localPrice, setLocalPrice] = useState([filters.min_price ?? 0, filters.max_price ?? 50]);

  useEffect(() => {
    setLocalPrice([filters.min_price ?? 0, filters.max_price ?? 50]);
  }, [filters.min_price, filters.max_price]);

  const toggleCategory = (slug) => {
    setFilters((f) => ({ ...f, category: f.category === slug ? undefined : slug, page: 1 }));
  };
  const toggleModel = (slug) => {
    setFilters((f) => ({ ...f, model: f.model === slug ? undefined : slug, page: 1 }));
  };
  const applyPrice = () => {
    setFilters((f) => ({ ...f, min_price: localPrice[0], max_price: localPrice[1], page: 1 }));
  };

  return (
    <aside className={cn("w-full lg:w-72 shrink-0", mobile ? "" : "sticky top-24")} data-testid="filter-sidebar">
      <div className="rounded-2xl panel hairline p-4 sm:p-5 space-y-6">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 text-sm text-white">
            <Sliders className="w-4 h-4 text-[hsl(var(--accent))]" />
            <span className="font-semibold">Filters</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              data-testid="filters-clear-button"
              onClick={onClear}
              className="text-[11px] uppercase tracking-[0.14em] text-white/55 hover:text-white"
            >
              Clear
            </button>
            {mobile && (
              <button onClick={onClose} className="p-1 rounded text-white/60 hover:text-white" aria-label="Close filters">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div>
          <div className="text-[11px] tracking-[0.18em] uppercase text-white/55 mb-2">Sort by</div>
          <select
            data-testid="filter-sort"
            value={filters.sort || "trending"}
            onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value, page: 1 }))}
            className="w-full h-9 rounded-xl bg-white/5 border border-white/10 text-sm text-white px-3 outline-none focus:border-[hsl(var(--ring))]"
          >
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        <div>
          <div className="text-[11px] tracking-[0.18em] uppercase text-white/55 mb-2">Category</div>
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {categories.map((c) => (
              <label key={c.slug} className="flex items-center justify-between gap-2 cursor-pointer rounded-lg px-2 py-1.5 hover:bg-white/4">
                <span className="flex items-center gap-2 text-sm text-white/85">
                  <Checkbox
                    checked={filters.category === c.slug}
                    onCheckedChange={() => toggleCategory(c.slug)}
                    data-testid={`filter-category-${c.slug}`}
                  />
                  {c.name}
                </span>
                <span className="text-[11px] text-white/45 mono">{c.count ?? 0}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <div className="text-[11px] tracking-[0.18em] uppercase text-white/55 mb-2">AI Model</div>
          <div className="flex flex-wrap gap-1.5">
            {models.map((m) => {
              const active = filters.model === m.slug;
              return (
                <button
                  key={m.slug}
                  data-testid={`filter-model-${m.slug}`}
                  onClick={() => toggleModel(m.slug)}
                  className={cn(
                    "text-[11px] px-2.5 py-1 rounded-full border transition",
                    active
                      ? "bg-[hsl(var(--primary))]/15 border-[hsl(var(--primary))]/50 text-white"
                      : "bg-white/4 border-white/10 text-white/75 hover:bg-white/8"
                  )}
                >
                  {m.name}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="text-[11px] tracking-[0.18em] uppercase text-white/55 mb-2">Price ($)</div>
          <div className="px-1">
            <Slider
              min={0}
              max={50}
              step={1}
              value={localPrice}
              onValueChange={setLocalPrice}
              onValueCommit={applyPrice}
              data-testid="filter-price-slider"
            />
            <div className="mt-2 flex items-center justify-between text-xs text-white/65 mono">
              <span>${localPrice[0]}</span>
              <span>${localPrice[1]}{localPrice[1] >= 50 ? "+" : ""}</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
