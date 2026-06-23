import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, Bookmark, Lock, Eye } from "lucide-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import ModelBadge from "@/components/vaio/ModelBadge";
import { formatPrice, formatCount } from "@/lib/format";
import { resolveImageUrl } from "@/lib/api";
import { cn } from "@/lib/utils";

const FALLBACK = "https://images.unsplash.com/photo-1537135201917-2d9f9bbe00b5?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85";

export function PromptCard({ prompt, onLike, onSave, className }) {
  if (!prompt) return null;
  const isFree = (prompt.price_usd || 0) === 0;
  const img = resolveImageUrl(prompt.preview_image_url) || FALLBACK;
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
      data-testid="prompt-card"
      className={cn(
        "group relative rounded-2xl panel hairline overflow-hidden",
        "hover:border-white/20",
        className
      )}
    >
      <Link to={`/prompt/${prompt.id}`} className="block">
        <div className="relative">
          <AspectRatio ratio={4 / 3} className="rounded-t-2xl overflow-hidden">
            <img
              src={img}
              alt={prompt.title}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              onError={(e) => { e.currentTarget.src = FALLBACK; }}
            />
          </AspectRatio>
          <div className="card-scrim absolute inset-0" />
          <div className="absolute top-2 left-2 z-10">
            <ModelBadge slug={prompt.model} />
          </div>
          {!isFree && (
            <div className="absolute top-2 right-2 z-10">
              <span
                data-testid="prompt-card-price"
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium bg-black/55 text-white border border-white/10 backdrop-blur-md"
              >
                <Lock className="w-3 h-3 text-[hsl(var(--primary))]" /> {formatPrice(prompt.price_usd)}
              </span>
            </div>
          )}
          <div className="absolute bottom-2 right-2 z-10 flex items-center gap-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[11px] text-white/85 border border-white/10">
              <Eye className="w-3 h-3" /> {formatCount(prompt.views)}
            </span>
          </div>
        </div>
      </Link>

      <div className="p-3.5">
        <Link to={`/prompt/${prompt.id}`}>
          <h3 className="text-sm sm:text-base font-semibold leading-snug line-clamp-2 text-white hover:text-white/90">
            {prompt.title}
          </h3>
        </Link>
        <div className="mt-2 flex items-center justify-between">
          <Link to={`/u/${prompt.creator_username}`} className="flex items-center gap-2 text-xs text-white/65 hover:text-white">
            <img
              src={prompt.creator_avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80"}
              alt={prompt.creator_username}
              className="w-5 h-5 rounded-full border border-white/15 object-cover"
              onError={(e) => { e.currentTarget.style.display = "none"; }}
            />
            <span className="truncate max-w-[110px]">@{prompt.creator_username}</span>
          </Link>
          <div className="flex items-center gap-1">
            <button
              type="button"
              data-testid="prompt-card-like-button"
              onClick={(e) => { e.preventDefault(); onLike && onLike(prompt); }}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] transition",
                prompt.is_liked
                  ? "text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10"
                  : "text-white/70 hover:text-white hover:bg-white/6"
              )}
            >
              <Heart className={cn("w-3.5 h-3.5", prompt.is_liked && "fill-current")} />
              {formatCount(prompt.likes)}
            </button>
            <button
              type="button"
              data-testid="prompt-card-save-button"
              onClick={(e) => { e.preventDefault(); onSave && onSave(prompt); }}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] transition",
                prompt.is_saved
                  ? "text-[hsl(var(--accent))] bg-[hsl(var(--accent))]/10"
                  : "text-white/70 hover:text-white hover:bg-white/6"
              )}
            >
              <Bookmark className={cn("w-3.5 h-3.5", prompt.is_saved && "fill-current")} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default PromptCard;
