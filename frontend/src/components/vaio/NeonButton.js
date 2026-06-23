import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/**
 * NeonButton: wraps shadcn Button with VAIO glow variants.
 * variants: primary (violet), accent (cyan), ghost
 */
export function NeonButton({ className, variant = "primary", children, ...rest }) {
  const base = "rounded-xl font-medium transition active:scale-[0.98]";
  const variants = {
    primary:
      "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:brightness-110 hover:shadow-[0_0_0_1px_rgba(168,85,247,0.45),0_0_28px_rgba(168,85,247,0.30)]",
    accent:
      "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] hover:brightness-110 hover:shadow-[0_0_0_1px_rgba(34,211,238,0.45),0_0_24px_rgba(34,211,238,0.30)]",
    outline:
      "bg-white/5 text-white border border-white/12 hover:bg-white/10 hover:border-white/20 hover:shadow-[0_0_0_1px_rgba(34,211,238,0.25),0_0_18px_rgba(34,211,238,0.14)]",
    ghost:
      "bg-transparent text-white/90 hover:bg-white/6",
    danger:
      "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))] hover:brightness-110",
  };
  return (
    <Button className={cn(base, variants[variant] || variants.primary, className)} {...rest}>
      {children}
    </Button>
  );
}

export default NeonButton;
