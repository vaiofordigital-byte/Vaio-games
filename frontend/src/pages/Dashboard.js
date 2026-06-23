import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Heart, History, Sparkles, Wallet, TrendingUp, Plus, Eye } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import NeonButton from "@/components/vaio/NeonButton";
import PromptCard from "@/components/vaio/PromptCard";
import { formatCount } from "@/lib/format";

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="rounded-2xl glass p-4 sm:p-5" data-testid={`stat-${label.toLowerCase().replace(/\s/g, "-")}`}>
      <div className="flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase text-white/55">
        <Icon className={`w-3.5 h-3.5 ${accent || "text-[hsl(var(--primary))]"}`} />
        {label}
      </div>
      <div className="mt-2 text-2xl font-semibold text-white">{value}</div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [saved, setSaved] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const [s, r, sv] = await Promise.all([
          api.get("/me/stats"),
          api.get("/me/recent?limit=4"),
          api.get("/me/saved?limit=4"),
        ]);
        setStats(s.data); setRecent(r.data.items || []); setSaved(sv.data.items || []);
      } catch (e) { /* ignore */ }
    })();
  }, []);

  return (
    <div data-testid="dashboard-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Hey, {user?.display_name?.split(" ")[0] || "Creator"} 👋</h1>
          <p className="text-sm text-white/55">Your VAIO command center.</p>
        </div>
        <Link to="/submit"><NeonButton variant="primary" className="h-10 px-4"><Plus className="w-4 h-4 mr-1" /> New Prompt</NeonButton></Link>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard icon={Wallet} label="Credits" value={stats?.credits ?? 0} accent="text-[hsl(var(--accent))]" />
        <StatCard icon={Bookmark} label="Saved" value={stats?.saved_count ?? 0} />
        <StatCard icon={Heart} label="Liked" value={stats?.liked_count ?? 0} />
        <StatCard icon={Sparkles} label="Submissions" value={stats?.submissions_count ?? 0} />
      </div>
      {stats?.submissions_count > 0 && (
        <div className="mt-3 grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <StatCard icon={Eye} label="Total views" value={formatCount(stats.total_views)} accent="text-[hsl(var(--accent))]" />
          <StatCard icon={Heart} label="Likes received" value={formatCount(stats.total_likes_received)} />
          <StatCard icon={Bookmark} label="Saves received" value={formatCount(stats.total_saves_received)} />
        </div>
      )}

      <Section title="Recently viewed" link={{ to: "/recent", label: "View all" }}>
        {recent.length === 0 ? <Empty msg="Nothing here yet. Explore the marketplace." /> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recent.map((p) => <PromptCard key={p.id} prompt={p} />)}
          </div>
        )}
      </Section>

      <Section title="Saved" link={{ to: "/saved", label: "View all" }}>
        {saved.length === 0 ? <Empty msg="Save prompts to build your personal library." /> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {saved.map((p) => <PromptCard key={p.id} prompt={p} />)}
          </div>
        )}
      </Section>
    </div>
  );
}

function Section({ title, link, children }) {
  return (
    <section className="mt-10">
      <div className="flex items-end justify-between mb-3">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        {link && <Link to={link.to} className="text-xs text-white/65 hover:text-white">{link.label} →</Link>}
      </div>
      {children}
    </section>
  );
}

function Empty({ msg }) {
  return <div className="rounded-2xl panel hairline p-6 text-sm text-white/65">{msg}</div>;
}
