import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const MODEL_META = {
  midjourney: { label: "Midjourney", color: "#A855F7" },
  chatgpt: { label: "ChatGPT", color: "#10B981" },
  flux: { label: "Flux", color: "#22D3EE" },
  leonardo: { label: "Leonardo", color: "#F59E0B" },
  gemini: { label: "Gemini", color: "#3B82F6" },
  dalle: { label: "DALL·E", color: "#EC4899" },
  sd: { label: "SD", color: "#8B5CF6" },
  claude: { label: "Claude", color: "#FB923C" },
  suno: { label: "Suno", color: "#06B6D4" },
  runway: { label: "Runway", color: "#F472B6" },
};

export function ModelBadge({ slug, className }) {
  const meta = MODEL_META[slug] || { label: slug || "Model", color: "#A855F7" };
  return (
    <Badge
      data-testid={`model-badge-${slug}`}
      variant="outline"
      className={cn(
        "backdrop-blur-md text-[11px] tracking-[0.10em] uppercase rounded-full px-2.5 py-0.5 border-white/15",
        "bg-black/45 text-white/90",
        className
      )}
      style={{ boxShadow: `inset 0 0 0 1px ${meta.color}33, 0 0 16px ${meta.color}22` }}
    >
      <span
        className="inline-block w-1.5 h-1.5 rounded-full mr-1.5"
        style={{ background: meta.color, boxShadow: `0 0 8px ${meta.color}` }}
      />
      {meta.label}
    </Badge>
  );
}

export default ModelBadge;
