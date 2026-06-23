import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Mail, Lock, Loader2, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useAuth, apiError } from "@/lib/auth-context";
import NeonButton from "@/components/vaio/NeonButton";

const HERO_IMG = "https://images.pexels.com/photos/18076559/pexels-photo-18076559.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=900";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const next = new URLSearchParams(loc.search).get("next") || "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const u = await login({ email, password });
      toast.success(`Welcome back, ${u.display_name}`);
      navigate(next);
    } catch (e) {
      setErr(apiError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div data-testid="login-page" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-14 grid lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-6 order-2 lg:order-1">
        <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} className="relative rounded-3xl overflow-hidden border border-white/10">
          <img src={HERO_IMG} alt="Phantom mask" className="w-full h-[420px] sm:h-[560px] object-cover" />
          <div className="absolute inset-0 bg-gradient-to-tr from-black via-black/40 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5">
            <div className="text-[11px] tracking-[0.22em] uppercase text-white/65">Enter the vault</div>
            <h2 className="text-2xl font-semibold text-white mt-1">Premium prompts. Unlocked.</h2>
          </div>
        </motion.div>
      </div>
      <div className="lg:col-span-6 order-1 lg:order-2">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="max-w-md mx-auto">
          <h1 className="text-3xl font-bold text-white tracking-tight">Welcome back</h1>
          <p className="text-sm text-white/65 mt-1">Sign in to continue. New here? <Link to="/register" className="text-[hsl(var(--primary))] hover:underline">Create account</Link>.</p>

          {err && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[hsl(var(--destructive))]/40 bg-[hsl(var(--destructive))]/10 p-3 text-sm text-[hsl(var(--destructive))]">
              <AlertTriangle className="w-4 h-4 mt-0.5" /> <span>{err}</span>
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-3">
            <div>
              <label className="text-[11px] tracking-[0.18em] uppercase text-white/55">Email</label>
              <div className="relative mt-1">
                <Mail className="absolute w-4 h-4 left-3 top-1/2 -translate-y-1/2 text-white/45" />
                <input
                  data-testid="auth-email-input"
                  type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 pl-9 pr-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-[hsl(var(--ring))] focus:ring-2 focus:ring-[hsl(var(--ring))]/30"
                  placeholder="you@cyber.city"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] tracking-[0.18em] uppercase text-white/55">Password</label>
              <div className="relative mt-1">
                <Lock className="absolute w-4 h-4 left-3 top-1/2 -translate-y-1/2 text-white/45" />
                <input
                  data-testid="auth-password-input"
                  type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 pl-9 pr-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-[hsl(var(--ring))] focus:ring-2 focus:ring-[hsl(var(--ring))]/30"
                  placeholder="••••••••"
                />
              </div>
            </div>
            <NeonButton type="submit" disabled={busy} variant="primary" className="h-11 w-full" data-testid="auth-submit-button">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : "Sign in"}
            </NeonButton>
            <button
              type="button"
              onClick={() => toast("Google OAuth requires Google Client ID/Secret in backend .env. See README.")}
              data-testid="auth-google-button"
              className="h-11 w-full rounded-xl border border-white/10 bg-white/5 text-white hover:bg-white/10 transition text-sm inline-flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.6 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.5 6.1 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 16 19 13 24 13c3.1 0 5.9 1.2 8 3l5.7-5.7C34.5 6.1 29.5 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.3 0 10.1-2 13.7-5.3l-6.3-5.2C29.4 35 26.8 36 24 36c-5.3 0-9.7-3.4-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.6l6.3 5.2C40.9 36.6 44 31 44 24c0-1.2-.1-2.3-.4-3.5z"/></svg>
              Continue with Google
            </button>
          </form>

          <div className="mt-6 rounded-xl border border-white/10 bg-white/3 p-3 text-xs text-white/70">
            <div className="font-semibold text-white/90 mb-1">Try the demo</div>
            <div className="mono">admin@vaio.com / ChangeMe123!</div>
            <div className="mono">phantom@vaio.com / Phantom123!</div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
