import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import PromptCard from "@/components/vaio/PromptCard";
import { GridSkeleton } from "@/components/vaio/Loaders";
import { toast } from "sonner";
import { Heart } from "lucide-react";

export default function Liked() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      try { const r = await api.get("/me/liked"); setItems(r.data.items || []); }
      catch { toast.error("Could not load"); }
      finally { setLoading(false); }
    })();
  }, []);
  async function toggleLike(p) {
    try {
      const r = await api.post(`/prompts/${p.id}/like`);
      if (!r.data.liked) setItems((arr) => arr.filter((x) => x.id !== p.id));
    } catch {}
  }
  return (
    <div data-testid="liked-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      <div className="flex items-center gap-2 mb-6">
        <Heart className="w-5 h-5 text-[hsl(var(--primary))]" />
        <h1 className="text-3xl font-bold text-white tracking-tight">Liked prompts</h1>
      </div>
      {loading ? <GridSkeleton count={8} /> : items.length === 0 ? (
        <div className="rounded-2xl panel hairline p-10 text-center text-white/65">You haven’t liked anything yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {items.map((p) => <PromptCard key={p.id} prompt={p} onLike={toggleLike} />)}
        </div>
      )}
    </div>
  );
}
