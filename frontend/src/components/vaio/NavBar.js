import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Search, Sparkles, ShoppingCart, User, Settings, LogOut, LogIn,
  Bookmark, Heart, History, LayoutGrid, Wallet, Crown, Menu, X, BadgeCheck, ChevronDown,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import NeonButton from "@/components/vaio/NeonButton";

function CreditsWidget({ credits }) {
  return (
    <Link
      to="/pricing"
      data-testid="nav-credits-widget"
      className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-3 py-1.5 text-xs text-white/90 hover:bg-white/8 hover:border-white/20 transition"
      title="Credits balance"
    >
      <Wallet className="w-3.5 h-3.5 text-[hsl(var(--accent))]" />
      <span className="mono tabular-nums">{credits ?? 0}</span>
      <span className="text-white/55">credits</span>
    </Link>
  );
}

export default function NavBar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  function submitSearch(e) {
    e.preventDefault();
    if (!q.trim()) return navigate("/marketplace");
    navigate(`/marketplace?q=${encodeURIComponent(q.trim())}`);
  }

  const navLinks = [
    { to: "/marketplace", label: "Marketplace", icon: LayoutGrid },
    { to: "/pricing", label: "Pricing", icon: Crown },
  ];

  return (
    <header
      data-testid="global-navbar"
      className={cn(
        "fixed top-0 inset-x-0 z-50 border-b border-white/8",
        "bg-[rgba(7,7,10,0.65)] backdrop-blur-xl"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-3 sm:gap-4">
        {/* Logo */}
        <Link to="/" data-testid="logo-home" className="flex items-center gap-2 shrink-0">
          <span className="relative inline-flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-[#A855F7] to-[#22D3EE] glow-violet">
            <Sparkles className="w-4 h-4 text-white" />
          </span>
          <span className="font-bold tracking-tight text-white text-lg">VAIO</span>
          <span className="text-[10px] tracking-[0.22em] uppercase text-white/55 mt-1">Prompts</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1 ml-2">
          {navLinks.map((l) => {
            const active = location.pathname === l.to;
            return (
              <Link
                key={l.to}
                to={l.to}
                data-testid={`nav-${l.label.toLowerCase()}`}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-sm transition",
                  active ? "text-white bg-white/6" : "text-white/70 hover:text-white hover:bg-white/4"
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        {/* Search */}
        <form onSubmit={submitSearch} className="flex-1 max-w-xl mx-auto">
          <label htmlFor="global-search" className="sr-only">Search prompts</label>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/45" />
            <input
              id="global-search"
              data-testid="global-search-input"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search prompts, creators, tags…"
              className="w-full h-10 pl-9 pr-4 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-white/40 outline-none focus:border-[hsl(var(--ring))] focus:ring-2 focus:ring-[hsl(var(--ring))]/40 transition"
            />
          </div>
        </form>

        {/* Right side */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user && <CreditsWidget credits={user.credits} />}
          {!user ? (
            <>
              <Link to="/login" data-testid="nav-login" className="hidden sm:inline-flex items-center gap-1 text-sm text-white/80 hover:text-white px-3 py-1.5 rounded-lg hover:bg-white/4">
                <LogIn className="w-4 h-4" /> Sign in
              </Link>
              <Link to="/register" data-testid="nav-register">
                <NeonButton variant="primary" className="h-9 px-4 text-sm">
                  Get Started
                </NeonButton>
              </Link>
            </>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  data-testid="nav-profile-menu"
                  className="inline-flex items-center gap-2 rounded-full bg-white/5 hover:bg-white/8 border border-white/10 hover:border-white/20 pl-1 pr-2.5 py-1 transition"
                >
                  <Avatar className="w-7 h-7">
                    <AvatarImage src={user.avatar_url || undefined} />
                    <AvatarFallback className="bg-[hsl(var(--primary))]/30 text-white text-xs">
                      {(user.display_name || user.email || "U").slice(0, 1).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-white/85 hidden sm:inline max-w-[100px] truncate">{user.display_name}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-white/55" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-[#0F1220] border-white/10 text-white">
                <DropdownMenuLabel className="text-white/85">
                  <div className="flex items-center gap-2">
                    <span className="truncate">@{user.username || user.email.split("@")[0]}</span>
                    {user.creator_verified && <BadgeCheck className="w-4 h-4 text-[hsl(var(--accent))]" />}
                  </div>
                  <div className="mt-1 text-[11px] text-white/55 mono">{user.plan?.toUpperCase()} · {user.credits} credits</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem onClick={() => navigate("/dashboard")} className="cursor-pointer" data-testid="menu-dashboard">
                  <LayoutGrid className="w-4 h-4 mr-2" /> Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/creator")} className="cursor-pointer" data-testid="menu-creator">
                  <Sparkles className="w-4 h-4 mr-2" /> Creator Studio
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/saved")} className="cursor-pointer">
                  <Bookmark className="w-4 h-4 mr-2" /> Saved
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/liked")} className="cursor-pointer">
                  <Heart className="w-4 h-4 mr-2" /> Liked
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/recent")} className="cursor-pointer">
                  <History className="w-4 h-4 mr-2" /> Recently Viewed
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem onClick={() => navigate(`/u/${user.username}`)} className="cursor-pointer">
                  <User className="w-4 h-4 mr-2" /> Public Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/settings")} className="cursor-pointer">
                  <Settings className="w-4 h-4 mr-2" /> Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem onClick={() => { logout(); navigate("/"); }} className="cursor-pointer text-[hsl(var(--destructive))]" data-testid="menu-logout">
                  <LogOut className="w-4 h-4 mr-2" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <button onClick={() => setMobileOpen((s) => !s)} className="md:hidden p-2 rounded-lg text-white/80 hover:bg-white/6" aria-label="Menu">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/8 bg-[rgba(7,7,10,0.92)] backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-4 py-3 grid gap-1">
            {navLinks.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg text-sm text-white/85 hover:bg-white/6">{l.label}</Link>
            ))}
            {user && (
              <>
                <Link to="/submit" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg text-sm text-[hsl(var(--primary))]">+ Submit Prompt</Link>
                <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg text-sm text-white/85 hover:bg-white/6">Dashboard</Link>
                <Link to="/creator" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg text-sm text-white/85 hover:bg-white/6">Creator Studio</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
