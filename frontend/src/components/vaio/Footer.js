import { Link } from "react-router-dom";
import { Sparkles, Github, Twitter, Mail } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  async function subscribe(e) {
    e.preventDefault();
    if (!email) return;
    setBusy(true);
    try {
      await api.post("/newsletter/subscribe", { email });
      toast.success("Subscribed! Welcome aboard.");
      setEmail("");
    } catch (err) {
      toast.error("Could not subscribe right now.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <footer className="relative z-10 mt-24 border-t border-white/8 bg-[rgba(7,7,10,0.85)]" data-testid="global-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid gap-10 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2">
            <span className="relative inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-[#A855F7] to-[#22D3EE]">
              <Sparkles className="w-4 h-4 text-white" />
            </span>
            <span className="font-bold text-white text-lg">VAIO Prompts</span>
          </div>
          <p className="mt-4 text-sm text-white/65 max-w-md">
            Premium AI prompt marketplace for Midjourney, ChatGPT, Flux, Leonardo, Gemini, and beyond. Discover, buy, sell, and create.
          </p>
          <form onSubmit={subscribe} className="mt-6 flex gap-2 max-w-md" data-testid="newsletter-form">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@cyber.city"
              data-testid="newsletter-email-input"
              className="flex-1 h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-white/40 outline-none focus:border-[hsl(var(--ring))]"
            />
            <button
              type="submit"
              disabled={busy}
              data-testid="newsletter-submit"
              className="h-10 px-4 rounded-xl bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-sm font-medium hover:brightness-110 disabled:opacity-60"
            >
              Subscribe
            </button>
          </form>
        </div>
        <div>
          <div className="text-[11px] tracking-[0.18em] uppercase text-white/55 mb-3">Marketplace</div>
          <ul className="space-y-2 text-sm text-white/75">
            <li><Link to="/marketplace" className="hover:text-white">Browse Prompts</Link></li>
            <li><Link to="/category/cyberpunk" className="hover:text-white">Cyberpunk</Link></li>
            <li><Link to="/category/portrait" className="hover:text-white">Portrait</Link></li>
            <li><Link to="/category/sci-fi" className="hover:text-white">Sci-Fi</Link></li>
            <li><Link to="/pricing" className="hover:text-white">Pricing</Link></li>
          </ul>
        </div>
        <div>
          <div className="text-[11px] tracking-[0.18em] uppercase text-white/55 mb-3">Company</div>
          <ul className="space-y-2 text-sm text-white/75">
            <li><Link to="/submit" className="hover:text-white">Become a Creator</Link></li>
            <li><a href="#" className="hover:text-white">Blog</a></li>
            <li><a href="#" className="hover:text-white">Affiliate</a></li>
            <li><a href="#" className="hover:text-white">Terms</a></li>
            <li><a href="#" className="hover:text-white">Privacy</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between text-xs text-white/55">
          <div>© {new Date().getFullYear()} VAIO Prompts. All rights reserved.</div>
          <div className="flex items-center gap-3">
            <a href="#" className="hover:text-white" aria-label="Twitter"><Twitter className="w-4 h-4" /></a>
            <a href="#" className="hover:text-white" aria-label="GitHub"><Github className="w-4 h-4" /></a>
            <a href="mailto:hello@vaio.com" className="hover:text-white" aria-label="Email"><Mail className="w-4 h-4" /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
