import { Check, Sparkles, Crown, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import NeonButton from "@/components/vaio/NeonButton";
import { motion } from "framer-motion";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    blurb: "Explore the marketplace. Save & like prompts. 25 welcome credits.",
    perks: ["25 welcome credits", "Save & like prompts", "Browse public prompts", "AI preview x3 / day"],
    cta: "Get started",
    to: "/register",
    accent: "from-white/15 to-white/5",
    icon: Sparkles,
  },
  {
    name: "Pro",
    price: "$9",
    period: "/ month",
    blurb: "For prompt artists who sell and ship.",
    perks: ["500 monthly credits", "Sell unlimited prompts", "Advanced analytics", "AI preview x50 / day", "Priority support"],
    cta: "Upgrade to Pro",
    to: "/register",
    accent: "from-[#A855F7]/35 to-[#7C3AED]/10",
    icon: Zap,
    featured: true,
  },
  {
    name: "Premium",
    price: "$29",
    period: "/ month",
    blurb: "For studios and AAA creators with volume needs.",
    perks: ["2500 monthly credits", "Featured listings", "0% marketplace fee", "AI preview unlimited", "Dedicated CSM"],
    cta: "Go Premium",
    to: "/register",
    accent: "from-[#22D3EE]/25 to-[#06B6D4]/10",
    icon: Crown,
  },
];

export default function Pricing() {
  return (
    <div data-testid="pricing-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="max-w-2xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-1 text-[11px] tracking-[0.18em] uppercase text-white/75 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[hsl(var(--accent))]" /> Plans & pricing
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">Choose your tier.</h1>
        <p className="mt-3 text-white/65">Stripe + PayPal checkout activates in <strong className="text-white">Phase 3</strong> of build. Prices below are the launch plan.</p>
      </div>
      <div className="mt-10 grid md:grid-cols-3 gap-5">
        {PLANS.map((p, i) => (
          <motion.div key={p.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <div className={`relative rounded-3xl glass-strong p-6 ${p.featured ? "glow-violet" : ""}`} data-testid={`plan-${p.name.toLowerCase()}`}>
              <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${p.accent} pointer-events-none`} />
              <div className="relative">
                {p.featured && <div className="text-[10px] tracking-[0.22em] uppercase text-[hsl(var(--primary))]">Most popular</div>}
                <div className="mt-1 flex items-center gap-2">
                  <p.icon className={`w-4 h-4 ${p.featured ? "text-[hsl(var(--primary))]" : "text-[hsl(var(--accent))]"}`} />
                  <h3 className="text-xl font-semibold text-white">{p.name}</h3>
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-white">{p.price}</span>
                  <span className="text-sm text-white/60">{p.period}</span>
                </div>
                <p className="mt-2 text-sm text-white/70">{p.blurb}</p>
                <ul className="mt-5 space-y-2 text-sm text-white/80">
                  {p.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[hsl(var(--accent))] mt-0.5" /> <span>{perk}</span>
                    </li>
                  ))}
                </ul>
                <Link to={p.to} className="inline-block w-full mt-6">
                  <NeonButton variant={p.featured ? "primary" : "outline"} className="h-11 w-full" data-testid={`plan-${p.name.toLowerCase()}-cta`}>
                    {p.cta}
                  </NeonButton>
                </Link>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="mt-12 text-center text-xs text-white/55">All plans include cancel-anytime, EU + US billing. Real Stripe & PayPal checkout coming in Phase 3.</div>
    </div>
  );
}
