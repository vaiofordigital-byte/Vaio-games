import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, User, Loader2, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useAuth, apiError } from "@/lib/auth-context";
import NeonButton from "@/components/vaio/NeonButton";

const HERO_IMG = "https://images.pexels.com/photos/31971471/pexels-photo-31971471.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=900";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const u = await register({
        email, password, display_name: displayName, username: username || undefined,
      });
      toast.success(`Welcome to VAIO, ${u.display_name}!`);
      navigate("/");
    } catch (e) {
      setErr(apiError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div data-testid="register-page" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-14 grid lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-6">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="max-w-md mx-auto">
          <h1 className="text-3xl font-bold text-white tracking-tight">Create your account</h1>
          <p className="text-sm text-white/65 mt-1">Already have one? <Link to="/login" className="text-[hsl(var(--primary))] hover:underline">Sign in</Link>.</p>

          {err && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[hsl(var(--destructive))]/40 bg-[hsl(var(--destructive))]/10 p-3 text-sm text-[hsl(var(--destructive))]">
              <AlertTriangle className="w-4 h-4 mt-0.5" /> <span>{err}</span>
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-3">
            <div>
              <label className="text-[11px] tracking-[0.18em] uppercase text-white/55">Display name</label>
              <div className="relative mt-1">
                <User className="absolute w-4 h-4 left-3 top-1/2 -translate-y-1/2 text-white/45" />
                <input
                  data-testid="register-name-input" type="text" required
                  value={displayName} onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full h-11 pl-9 pr-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-[hsl(var(--ring))]"
                  placeholder="Your name"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] tracking-[0.18em] uppercase text-white/55">Username (optional)</label>
              <input
                data-testid="register-username-input" type="text"
                value={username} onChange={(e) => setUsername(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-[hsl(var(--ring))]"
                placeholder="phantom"
              />
            </div>
            <div>
              <label className="text-[11px] tracking-[0.18em] uppercase text-white/55">Email</label>
              <div className="relative mt-1">
                <Mail className="absolute w-4 h-4 left-3 top-1/2 -translate-y-1/2 text-white/45" />
                <input
                  data-testid="auth-email-input" type="email" required
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 pl-9 pr-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-[hsl(var(--ring))]"
                  placeholder="you@cyber.city"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] tracking-[0.18em] uppercase text-white/55">Password (min 8)</label>
              <div className="relative mt-1">
                <Lock className="absolute w-4 h-4 left-3 top-1/2 -translate-y-1/2 text-white/45" />
                <input
                  data-testid="auth-password-input" type="password" required minLength={8}
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 pl-9 pr-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-[hsl(var(--ring))]"
                  placeholder="••••••••"
                />
              </div>
            </div>
            <NeonButton type="submit" disabled={busy} variant="primary" className="h-11 w-full" data-testid="auth-submit-button">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create account"}
            </NeonButton>
          </form>
          <p className="mt-4 text-[11px] text-white/45">By creating an account, you agree to the Terms & Privacy.</p>
        </motion.div>
      </div>
      <div className="lg:col-span-6">
        <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} className="relative rounded-3xl overflow-hidden border border-white/10">
          <img src={HERO_IMG} alt="Cyber phantom" className="w-full h-[420px] sm:h-[560px] object-cover" />
          <div className="absolute inset-0 bg-gradient-to-tl from-black via-black/40 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5">
            <div className="text-[11px] tracking-[0.22em] uppercase text-white/65">Join VAIO</div>
            <h2 className="text-2xl font-semibold text-white mt-1">Get 25 welcome credits.</h2>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
