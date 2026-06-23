import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import PromptCard from "@/components/vaio/PromptCard";
import { GridSkeleton } from "@/components/vaio/Loaders";
import { History } from "lucide-react";

export default function Recent() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get("/me/recent").then((r) => setItems(r.data.items || [])).finally(() => setLoading(false));
  }, []);
  return (
    <div data-testid="recent-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      <div className="flex items-center gap-2 mb-6">
        <History className="w-5 h-5 text-[hsl(var(--accent))]" />
        <h1 className="text-3xl font-bold text-white tracking-tight">Recently viewed</h1>
      </div>
      {loading ? <GridSkeleton count={8} /> : items.length === 0 ? (
        <div className="rounded-2xl panel hairline p-10 text-center text-white/65">Nothing to show.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {items.map((p) => <PromptCard key={p.id} prompt={p} />)}
        </div>
      )}
    </div>
  );
}
