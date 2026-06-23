import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Wallet, Eye, Heart, Bookmark, TrendingUp, Plus, Pencil, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import NeonButton from "@/components/vaio/NeonButton";
import { formatCount, formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import ModelBadge from "@/components/vaio/ModelBadge";
import { resolveImageUrl } from "@/lib/api";

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <motion.div whileHover={{ y: -2 }} className="rounded-2xl glass p-4 sm:p-5">
      <div className="flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase text-white/55">
        <Icon className={`w-3.5 h-3.5 ${accent || "text-[hsl(var(--primary))]"}`} /> {label}
      </div>
      <div className="mt-2 text-2xl font-semibold text-white">{value}</div>
    </motion.div>
  );
}

export default function CreatorDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [submissions, setSubmissions] = useState([]);

  async function load() {
    const [s, sub] = await Promise.all([
      api.get("/me/stats"),
      api.get("/me/submissions"),
    ]);
    setStats(s.data);
    setSubmissions(sub.data.items || []);
  }

  useEffect(() => { load(); }, []);

  async function del(id) {
    if (!window.confirm("Delete this prompt? This cannot be undone.")) return;
    try {
      await api.delete(`/prompts/${id}`);
      setSubmissions((arr) => arr.filter((p) => p.id !== id));
      toast.success("Prompt deleted");
    } catch (e) { toast.error("Could not delete"); }
  }

  // Mock 14-day series from submissions (until Phase 4 analytics ledger exists)
  const chartData = Array.from({ length: 14 }).map((_, i) => ({
    d: `D${i + 1}`,
    views: Math.max(0, Math.round(((stats?.total_views || 0) / 14) * (0.6 + Math.random() * 0.8))),
    likes: Math.max(0, Math.round(((stats?.total_likes_received || 0) / 14) * (0.6 + Math.random() * 0.8))),
  }));

  return (
    <div data-testid="creator-dashboard-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Creator Studio</h1>
          <p className="text-sm text-white/55">Manage prompts, analytics, and earnings. @{user?.username}</p>
        </div>
        <Link to="/submit"><NeonButton variant="primary" className="h-10 px-4"><Plus className="w-4 h-4 mr-1" /> New Prompt</NeonButton></Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard icon={Eye} label="Total views" value={formatCount(stats?.total_views || 0)} accent="text-[hsl(var(--accent))]" />
        <StatCard icon={Heart} label="Likes" value={formatCount(stats?.total_likes_received || 0)} />
        <StatCard icon={Bookmark} label="Saves" value={formatCount(stats?.total_saves_received || 0)} />
        <StatCard icon={Wallet} label="Credits" value={stats?.credits || 0} accent="text-[hsl(var(--accent))]" />
      </div>

      <div className="mt-6 grid lg:grid-cols-3 gap-4">
        <div className="rounded-2xl panel hairline p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-white text-sm font-semibold"><TrendingUp className="w-4 h-4 text-[hsl(var(--accent))]" /> Engagement (14d)</div>
            <span className="text-[11px] text-white/55 mono">illustrative</span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                <XAxis dataKey="d" tick={{ fill: "#7B7E98", fontSize: 11 }} axisLine={{ stroke: "#1a1d2a" }} tickLine={false} />
                <YAxis tick={{ fill: "#7B7E98", fontSize: 11 }} axisLine={{ stroke: "#1a1d2a" }} tickLine={false} />
                <Tooltip contentStyle={{ background: "#0F1220", border: "1px solid #2a2d3a", borderRadius: 10, fontSize: 12, color: "#fff" }} />
                <Line type="monotone" dataKey="views" stroke="#22D3EE" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="likes" stroke="#A855F7" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-2xl glass p-5">
          <div className="text-sm font-semibold text-white">Earnings</div>
          <div className="mt-3 text-3xl font-bold text-white">$0.00</div>
          <p className="mt-1 text-xs text-white/55">Real earnings unlock with Stripe + PayPal in Phase 3.</p>
          <div className="mt-4 text-[11px] text-white/55 space-y-1">
            <div className="flex justify-between"><span>Pending</span><span className="mono">$0.00</span></div>
            <div className="flex justify-between"><span>Available</span><span className="mono">$0.00</span></div>
            <div className="flex justify-between"><span>Withdrawn</span><span className="mono">$0.00</span></div>
          </div>
          <NeonButton variant="outline" className="mt-4 w-full h-9 text-sm" disabled>Withdraw — coming soon</NeonButton>
        </div>
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-white">My prompts</h2>
          <span className="text-xs text-white/55">{submissions.length} total</span>
        </div>
        <div className="rounded-2xl panel hairline overflow-hidden">
          {submissions.length === 0 ? (
            <div className="p-8 text-sm text-white/65 text-center">No prompts yet. <Link to="/submit" className="text-[hsl(var(--primary))] hover:underline">Submit your first</Link>.</div>
          ) : (
            <div className="divide-y divide-white/8">
              {submissions.map((p) => (
                <div key={p.id} className="flex items-center gap-3 p-3 sm:p-4 hover:bg-white/3" data-testid="creator-prompt-row">
                  <img src={resolveImageUrl(p.preview_image_url) || ""} alt="" className="w-14 h-14 sm:w-16 sm:h-12 rounded-lg object-cover bg-white/5" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Link to={`/prompt/${p.id}`} className="text-sm font-semibold text-white truncate hover:underline">{p.title}</Link>
                      <ModelBadge slug={p.model} />
                      <Badge variant="outline" className="border-white/15 text-white/70 text-[10px]">{p.status}</Badge>
                    </div>
                    <div className="mt-0.5 text-xs text-white/55 flex flex-wrap items-center gap-3">
                      <span>{formatPrice(p.price_usd)}</span>
                      <span className="inline-flex items-center gap-1"><Eye className="w-3 h-3" /> {formatCount(p.views)}</span>
                      <span className="inline-flex items-center gap-1"><Heart className="w-3 h-3" /> {formatCount(p.likes)}</span>
                      <span className="inline-flex items-center gap-1"><Bookmark className="w-3 h-3" /> {formatCount(p.saves)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Link to={`/prompt/${p.id}`} className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/6" title="View"><Eye className="w-4 h-4" /></Link>
                    <button onClick={() => del(p.id)} className="p-2 rounded-lg text-white/60 hover:text-[hsl(var(--destructive))] hover:bg-white/6" title="Delete"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
