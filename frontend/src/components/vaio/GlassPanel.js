import { cn } from "@/lib/utils";

export function GlassPanel({ as: Tag = "div", strong = false, className, children, ...rest }) {
  return (
    <Tag
      className={cn(
        "rounded-2xl backdrop-blur-md",
        strong ? "glass-strong" : "glass",
        className
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export default GlassPanel;
