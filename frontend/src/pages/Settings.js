import { useEffect, useState } from "react";
import { Save, KeyRound, AlertTriangle, Check } from "lucide-react";
import { toast } from "sonner";
import { api, apiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import NeonButton from "@/components/vaio/NeonButton";
import { Textarea } from "@/components/ui/textarea";

export default function Settings() {
  const { user, refreshMe } = useAuth();
  const [form, setForm] = useState({
    display_name: user?.display_name || "",
    username: user?.username || "",
    bio: user?.bio || "",
    avatar_url: user?.avatar_url || "",
    is_creator: !!user?.is_creator,
  });
  const [pw, setPw] = useState({ current_password: "", new_password: "" });
  const [busy, setBusy] = useState(false);
  const [pwBusy, setPwBusy] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        display_name: user.display_name || "",
        username: user.username || "",
        bio: user.bio || "",
        avatar_url: user.avatar_url || "",
        is_creator: !!user.is_creator,
      });
    }
  }, [user]);

  async function saveProfile() {
    setBusy(true);
    try {
      await api.put("/users/me", form);
      await refreshMe();
      toast.success("Profile updated");
    } catch (e) { toast.error(apiError(e)); }
    finally { setBusy(false); }
  }
  async function changePassword() {
    if (pw.new_password.length < 8) { toast.error("New password too short"); return; }
    setPwBusy(true);
    try {
      await api.post("/auth/change-password", pw);
      toast.success("Password changed");
      setPw({ current_password: "", new_password: "" });
      await refreshMe();
    } catch (e) { toast.error(apiError(e)); }
    finally { setPwBusy(false); }
  }

  return (
    <div data-testid="settings-page" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      <h1 className="text-3xl font-bold text-white tracking-tight">Settings</h1>
      <p className="text-sm text-white/55 mt-1">Manage your account and creator profile.</p>

      {user?.must_change_password && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-yellow-400/40 bg-yellow-300/10 p-3 text-sm text-yellow-200">
          <AlertTriangle className="w-4 h-4 mt-0.5" />
          <span>This is the default admin password. Change it now to secure your account.</span>
        </div>
      )}

      <section className="mt-6 rounded-2xl glass p-5">
        <h2 className="text-sm font-semibold text-white">Profile</h2>
        <div className="mt-4 space-y-3">
          <Field label="Display name">
            <input value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-[hsl(var(--ring))]" />
          </Field>
          <Field label="Username">
            <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase() })}
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-[hsl(var(--ring))] mono" />
          </Field>
          <Field label="Avatar URL">
            <input value={form.avatar_url} onChange={(e) => setForm({ ...form, avatar_url: e.target.value })}
              placeholder="https://…" className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-[hsl(var(--ring))]" />
          </Field>
          <Field label="Bio">
            <Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="min-h-[90px] bg-white/5 border-white/10 text-white" />
          </Field>
          <label className="inline-flex items-center gap-2 text-sm text-white/80">
            <input type="checkbox" checked={form.is_creator} onChange={(e) => setForm({ ...form, is_creator: e.target.checked })} />
            Enable Creator profile (sell prompts)
          </label>
        </div>
        <div className="mt-4">
          <NeonButton onClick={saveProfile} variant="primary" className="h-10 px-4" disabled={busy} data-testid="save-profile-button">
            <Save className="w-4 h-4 mr-1.5" /> Save profile
          </NeonButton>
        </div>
      </section>

      <section className="mt-6 rounded-2xl glass p-5">
        <h2 className="text-sm font-semibold text-white">Change password</h2>
        <div className="mt-4 grid sm:grid-cols-2 gap-3">
          <Field label="Current password">
            <input type="password" value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-[hsl(var(--ring))]" />
          </Field>
          <Field label="New password (min 8)">
            <input type="password" minLength={8} value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-[hsl(var(--ring))]" />
          </Field>
        </div>
        <div className="mt-4">
          <NeonButton onClick={changePassword} variant="accent" className="h-10 px-4" disabled={pwBusy} data-testid="change-password-button">
            <KeyRound className="w-4 h-4 mr-1.5" /> Update password
          </NeonButton>
        </div>
      </section>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-[11px] tracking-[0.18em] uppercase text-white/55">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
