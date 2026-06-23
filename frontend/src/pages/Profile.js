import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BadgeCheck, ArrowLeft } from "lucide-react";
import { api, resolveImageUrl } from "@/lib/api";
import PromptCard from "@/components/vaio/PromptCard";
import { GridSkeleton } from "@/components/vaio/Loaders";
import { formatCount } from "@/lib/format";

export default function Profile() {
  const { username } = useParams();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    (async () => {
      try {
        const [u, p] = await Promise.all([
          api.get(`/users/${username}`),
          api.get(`/users/${username}/prompts`),
        ]);
        if (!alive) return;
        setUser(u.data);
        setItems(p.data.items || []);
      } catch (e) {
        setNotFound(true);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [username]);

  if (notFound) return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center">
      <div className="text-3xl font-bold text-white">Creator not found</div>
      <Link to="/marketplace" className="text-[hsl(var(--primary))] mt-2 inline-block">Back to marketplace</Link>
    </div>
  );

  return (
    <div data-testid="profile-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      <Link to="/marketplace" className="inline-flex items-center gap-1 text-sm text-white/65 hover:text-white mb-4">
        <ArrowLeft className="w-4 h-4" /> Marketplace
      </Link>
      <div className="rounded-2xl glass-strong p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-5">
        <img src={resolveImageUrl(user?.avatar_url) || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200"} className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border border-white/15" alt="avatar" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-white tracking-tight">{user?.display_name}</h1>
            {user?.creator_verified && <BadgeCheck className="w-5 h-5 text-[hsl(var(--accent))]" />}
          </div>
          <div className="text-sm text-white/55">@{user?.username}</div>
          {user?.bio && <p className="mt-3 text-white/80 max-w-2xl">{user.bio}</p>}
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/70">
            <span><span className="text-white font-semibold mono">{formatCount(user?.prompts_count || 0)}</span> prompts</span>
            <span><span className="text-white font-semibold mono">{formatCount(user?.likes_received || 0)}</span> likes received</span>
            <span><span className="text-white font-semibold mono">{(user?.plan || "free").toUpperCase()}</span> plan</span>
          </div>
        </div>
      </div>
      <h2 className="mt-10 text-lg font-semibold text-white">Public prompts</h2>
      <div className="mt-3">
        {loading ? <GridSkeleton count={8} /> : items.length === 0 ? (
          <div className="rounded-2xl panel hairline p-8 text-center text-white/65">No public prompts yet.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {items.map((p) => <PromptCard key={p.id} prompt={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
