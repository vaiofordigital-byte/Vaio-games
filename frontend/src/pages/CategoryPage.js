import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import PromptCard from "@/components/vaio/PromptCard";
import { GridSkeleton } from "@/components/vaio/Loaders";
import { ArrowLeft } from "lucide-react";

export default function CategoryPage() {
  const { slug } = useParams();
  const [items, setItems] = useState([]);
  const [cat, setCat] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    (async () => {
      try {
        const [pRes, cRes] = await Promise.all([
          api.get("/prompts", { params: { category: slug, limit: 24 } }),
          api.get("/categories"),
        ]);
        if (!alive) return;
        setItems(pRes.data.items || []);
        setCat((cRes.data.items || []).find((c) => c.slug === slug));
      } catch {}
      finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, [slug]);

  return (
    <div data-testid="category-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      <Link to="/marketplace" className="inline-flex items-center gap-1 text-sm text-white/65 hover:text-white mb-4">
        <ArrowLeft className="w-4 h-4" /> Marketplace
      </Link>
      <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">{cat?.name || slug}</h1>
      <p className="text-sm text-white/55 mt-1">{cat?.description}</p>
      <div className="mt-6">
        {loading ? <GridSkeleton count={8} /> : items.length === 0 ? (
          <div className="rounded-2xl panel hairline p-10 text-center text-white/65">No prompts in this category yet.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {items.map((p) => <PromptCard key={p.id} prompt={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
