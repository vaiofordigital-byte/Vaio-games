{
  "meta": {
    "product": "VAIO Prompts",
    "tagline": "Premium prompt marketplace with AAA cyberpunk polish",
    "visual_personality": [
      "cyber phantom assassin (cinematic, masked, silver hair)",
      "premium SaaS dashboard (Apple-level clarity)",
      "AAA gaming marketplace (inventory/armory vibes)",
      "futuristic glassmorphism (controlled blur, crisp borders)",
      "neon violet primary + cyan secondary (high-contrast, restrained)"
    ],
    "non_goals": [
      "grungy/dirty cyberpunk",
      "terminal/monospace-only UI",
      "heavy blur on long lists",
      "large gradients covering reading areas"
    ]
  },

  "inspiration_refs": {
    "moodboard_links": [
      {
        "label": "Dribbble cyberpunk UI tag",
        "url": "https://dribbble.com/tags/cyberpunk-ui"
      },
      {
        "label": "Dribbble neon glass search",
        "url": "https://dribbble.com/search/neon-glass"
      },
      {
        "label": "Behance glassmorphism UI search",
        "url": "https://www.behance.net/search/projects/glassmorphism%20ui"
      },
      {
        "label": "v0 cyberpunk dashboard template (layout reference)",
        "url": "https://v0.app/templates/cyberpunk-dashboard-design-v9Hg1dBb5o3"
      },
      {
        "label": "Neon glass technique article",
        "url": "https://blog.prototypr.io/new-glassmorphism-how-to-create-neon-glass-effect-ui-design-3a6c866d3b63"
      }
    ],
    "design_fusion_recipe": {
      "layout_principle": "Bento grid + marketplace inventory grid (dense but breathable)",
      "typography_vibe": "Geometric sci-fi headings + highly readable UI body",
      "surface_language": "Glass panels with subtle inner glow + hairline borders",
      "motion_language": "AAA UI: scanlines, hover bloom, focus rings, subtle parallax"
    }
  },

  "image_urls": {
    "hero_splash": [
      {
        "category": "home-hero",
        "description": "Cyberpunk masked figure / cinematic neon purple vibe. Use as hero background with heavy dark overlay + subtle grain.",
        "url": "https://images.pexels.com/photos/31971471/pexels-photo-31971471.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
      },
      {
        "category": "home-hero",
        "description": "Reflective mask under neon lighting (secondary hero / auth background option).",
        "url": "https://images.pexels.com/photos/18076559/pexels-photo-18076559.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
      }
    ],
    "marketplace_card_previews": [
      {
        "category": "marketplace-placeholder",
        "description": "Neon cyberpunk city scene for prompt preview placeholders (use with AspectRatio).",
        "url": "https://images.unsplash.com/photo-1537135201917-2d9f9bbe00b5?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85"
      },
      {
        "category": "marketplace-placeholder",
        "description": "Night city / neon signage placeholder for prompt previews.",
        "url": "https://images.unsplash.com/photo-1600998837340-4887228e311f?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85"
      }
    ],
    "background_textures": [
      {
        "category": "global-bg",
        "description": "Abstract dark tech grid texture. Use as very subtle overlay (opacity 0.06–0.10) behind everything.",
        "url": "https://images.unsplash.com/photo-1718844054447-42759fd577e5?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85"
      }
    ]
  },

  "typography": {
    "google_fonts": {
      "heading": {
        "family": "Space Grotesk",
        "weights": [500, 600, 700],
        "usage": "H1/H2, pricing plan names, section titles, card titles"
      },
      "body": {
        "family": "Manrope",
        "weights": [400, 500, 600],
        "usage": "Body, UI labels, tables, filters, form text"
      },
      "mono": {
        "family": "IBM Plex Mono",
        "weights": [400, 500],
        "usage": "Prompt snippets, code-like metadata, IDs, model tokens"
      }
    },
    "tailwind_text_hierarchy": {
      "h1": "text-4xl sm:text-5xl lg:text-6xl tracking-tight",
      "h2": "text-base md:text-lg text-muted-foreground",
      "section_title": "text-xl sm:text-2xl font-semibold tracking-tight",
      "card_title": "text-base font-semibold leading-snug",
      "body": "text-sm sm:text-base leading-relaxed",
      "small": "text-xs text-muted-foreground"
    },
    "type_rules": [
      "Avoid all-caps paragraphs; reserve ALL CAPS for tiny labels (text-[11px] tracking-[0.18em]).",
      "Use mono only for prompt blocks and technical metadata; never for long reading sections.",
      "Keep line length ~60–80 chars on desktop reading areas (blog, prompt detail)."
    ]
  },

  "color_system": {
    "notes": [
      "Dark mode is canonical. Light mode optional.",
      "Neon must be controlled: use glow on focus/hover/selected states, not everywhere.",
      "Maintain WCAG AA: body text should be near-white on near-black; neon used as accent only."
    ],
    "palette_hex": {
      "bg_0": "#07070A",
      "bg_1": "#0B0C12",
      "panel": "#0F1220",
      "panel_glass": "rgba(15, 18, 32, 0.62)",
      "border": "rgba(255, 255, 255, 0.10)",
      "border_strong": "rgba(255, 255, 255, 0.16)",
      "text": "#F4F6FF",
      "text_muted": "#A7A9C0",
      "text_dim": "#7B7E98",
      "primary_violet": "#A855F7",
      "primary_violet_2": "#7C3AED",
      "cyan": "#22D3EE",
      "cyan_2": "#06B6D4",
      "success": "#2EE59D",
      "warning": "#FBBF24",
      "danger": "#FB7185"
    },
    "palette_hsl_tokens": {
      "dark": {
        "--background": "240 33% 3%",
        "--foreground": "230 60% 98%",
        "--card": "232 34% 8%",
        "--card-foreground": "230 60% 98%",
        "--popover": "232 34% 8%",
        "--popover-foreground": "230 60% 98%",
        "--primary": "270 92% 70%",
        "--primary-foreground": "240 33% 6%",
        "--secondary": "232 28% 14%",
        "--secondary-foreground": "230 60% 98%",
        "--muted": "232 22% 16%",
        "--muted-foreground": "232 12% 70%",
        "--accent": "190 95% 55%",
        "--accent-foreground": "240 33% 6%",
        "--destructive": "350 90% 70%",
        "--destructive-foreground": "240 33% 6%",
        "--border": "0 0% 100%",
        "--input": "0 0% 100%",
        "--ring": "270 92% 70%",
        "--radius": "0.9rem"
      },
      "light_optional": {
        "--background": "240 33% 98%",
        "--foreground": "240 33% 10%",
        "--card": "0 0% 100%",
        "--card-foreground": "240 33% 10%",
        "--primary": "270 92% 45%",
        "--primary-foreground": "0 0% 100%",
        "--accent": "190 95% 35%",
        "--accent-foreground": "0 0% 100%",
        "--border": "240 10% 86%",
        "--ring": "270 92% 45%"
      }
    },
    "gradients_allowed": {
      "hero_only_max_20pct": [
        {
          "name": "violet-cyan-aurora",
          "css": "radial-gradient(900px circle at 20% 10%, rgba(168,85,247,0.22), transparent 55%), radial-gradient(700px circle at 80% 20%, rgba(34,211,238,0.16), transparent 60%)"
        },
        {
          "name": "vault-iris",
          "css": "radial-gradient(600px circle at 50% 40%, rgba(124,58,237,0.18), transparent 60%), radial-gradient(900px circle at 50% 120%, rgba(34,211,238,0.10), transparent 55%)"
        }
      ],
      "restriction": "Follow GRADIENT RESTRICTION RULE at end of file. No saturated purple/pink combos; keep alpha low and area limited."
    }
  },

  "design_tokens_css": {
    "instructions": "Main agent should update /app/frontend/src/index.css :root and .dark tokens to match below. Keep shadcn token names; add extra custom tokens under :root for glow/noise.",
    "css": ":root {\n  --font-heading: 'Space Grotesk', ui-sans-serif, system-ui;\n  --font-body: 'Manrope', ui-sans-serif, system-ui;\n  --font-mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular;\n\n  --radius: 0.9rem;\n\n  /* Glow system */\n  --glow-violet: 0 0 0 1px rgba(168,85,247,0.35), 0 0 24px rgba(168,85,247,0.22);\n  --glow-cyan: 0 0 0 1px rgba(34,211,238,0.30), 0 0 22px rgba(34,211,238,0.18);\n  --glow-soft: 0 10px 40px rgba(0,0,0,0.55);\n\n  /* Glass */\n  --glass-bg: rgba(15, 18, 32, 0.62);\n  --glass-border: rgba(255,255,255,0.10);\n  --glass-border-strong: rgba(255,255,255,0.16);\n\n  /* Noise overlay */\n  --noise-opacity: 0.08;\n}\n\n.dark {\n  --background: 240 33% 3%;\n  --foreground: 230 60% 98%;\n  --card: 232 34% 8%;\n  --card-foreground: 230 60% 98%;\n  --popover: 232 34% 8%;\n  --popover-foreground: 230 60% 98%;\n  --primary: 270 92% 70%;\n  --primary-foreground: 240 33% 6%;\n  --secondary: 232 28% 14%;\n  --secondary-foreground: 230 60% 98%;\n  --muted: 232 22% 16%;\n  --muted-foreground: 232 12% 70%;\n  --accent: 190 95% 55%;\n  --accent-foreground: 240 33% 6%;\n  --destructive: 350 90% 70%;\n  --destructive-foreground: 240 33% 6%;\n  --border: 0 0% 100%;\n  --input: 0 0% 100%;\n  --ring: 270 92% 70%;\n }\n\n/* Global background helpers (use on page wrappers) */\n.bg-vaio {\n  background-color: #07070A;\n  background-image: radial-gradient(900px circle at 20% 10%, rgba(168,85,247,0.22), transparent 55%), radial-gradient(700px circle at 80% 20%, rgba(34,211,238,0.16), transparent 60%);\n}\n\n.vaio-noise::before {\n  content: '';\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  opacity: var(--noise-opacity);\n  mix-blend-mode: overlay;\n  background-image: url('https://images.unsplash.com/photo-1718844054447-42759fd577e5?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85');\n  background-size: cover;\n}\n"
  },

  "spacing_grid": {
    "spacing_scale_px": {
      "0": 0,
      "1": 4,
      "2": 8,
      "3": 12,
      "4": 16,
      "5": 20,
      "6": 24,
      "8": 32,
      "10": 40,
      "12": 48,
      "16": 64,
      "20": 80,
      "24": 96
    },
    "layout_grid": {
      "container": "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
      "dashboard": "12-col grid on lg; 4-col on mobile",
      "marketplace_grid": "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5",
      "bento": "grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6"
    },
    "radii": {
      "card": "rounded-2xl",
      "button": "rounded-xl",
      "chip": "rounded-full",
      "input": "rounded-xl"
    }
  },

  "shadow_glow_system": {
    "shadows": {
      "elev_1": "shadow-[0_10px_30px_rgba(0,0,0,0.45)]",
      "elev_2": "shadow-[0_18px_60px_rgba(0,0,0,0.55)]"
    },
    "glows": {
      "violet": "shadow-[0_0_0_1px_rgba(168,85,247,0.35),0_0_24px_rgba(168,85,247,0.22)]",
      "cyan": "shadow-[0_0_0_1px_rgba(34,211,238,0.30),0_0_22px_rgba(34,211,238,0.18)]",
      "focus_ring": "focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] focus-visible:ring-offset-0"
    },
    "glass_recipe": {
      "class": "bg-[var(--glass-bg)] backdrop-blur-md border border-[var(--glass-border)]",
      "performance_note": "Use backdrop-blur-md only on hero panels, nav, sidebars. For long lists (marketplace grid), prefer solid panel bg (bg-card/80) without blur."
    }
  },

  "motion": {
    "principles": [
      "Everything interactive gets a micro-animation: hover bloom, press scale, focus ring pulse.",
      "Avoid constant motion in reading areas; reserve scanline/radar sweeps for hero/auth backgrounds.",
      "Prefer transform + opacity animations (GPU-friendly). Avoid animating box-shadow on huge lists."
    ],
    "durations": {
      "fast": "150ms",
      "base": "220ms",
      "slow": "380ms"
    },
    "easings": {
      "standard": "cubic-bezier(0.2, 0.8, 0.2, 1)",
      "snappy": "cubic-bezier(0.2, 0.9, 0.2, 1)",
      "soft": "cubic-bezier(0.16, 1, 0.3, 1)"
    },
    "framer_motion_usage": {
      "install": "npm i framer-motion",
      "patterns": {
        "card_hover": "whileHover={{ y: -2, scale: 1.01 }} transition={{ duration: 0.22, ease: [0.2,0.8,0.2,1] }}",
        "page_enter": "initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.38, ease: [0.16,1,0.3,1] }}",
        "drawer": "Use shadcn Drawer/Sheet; animate overlay opacity only."
      }
    }
  },

  "iconography": {
    "library": "lucide-react",
    "rules": [
      "Use 1.5px stroke icons for premium feel.",
      "Primary actions: violet icon + subtle glow on hover.",
      "Status icons: success=green, warning=amber, danger=pink/red.",
      "Never use emoji icons."
    ],
    "common_icons": [
      "Search",
      "Sparkles",
      "ShoppingCart",
      "Heart",
      "Bookmark",
      "Shield",
      "BadgeCheck",
      "Wand2",
      "SlidersHorizontal",
      "LayoutGrid",
      "TrendingUp",
      "Wallet",
      "CreditCard",
      "User",
      "Settings",
      "LogOut"
    ]
  },

  "component_path": {
    "shadcn_primary": [
      "/app/frontend/src/components/ui/button.jsx",
      "/app/frontend/src/components/ui/card.jsx",
      "/app/frontend/src/components/ui/badge.jsx",
      "/app/frontend/src/components/ui/input.jsx",
      "/app/frontend/src/components/ui/textarea.jsx",
      "/app/frontend/src/components/ui/tabs.jsx",
      "/app/frontend/src/components/ui/dialog.jsx",
      "/app/frontend/src/components/ui/drawer.jsx",
      "/app/frontend/src/components/ui/sheet.jsx",
      "/app/frontend/src/components/ui/command.jsx",
      "/app/frontend/src/components/ui/slider.jsx",
      "/app/frontend/src/components/ui/scroll-area.jsx",
      "/app/frontend/src/components/ui/carousel.jsx",
      "/app/frontend/src/components/ui/table.jsx",
      "/app/frontend/src/components/ui/pagination.jsx",
      "/app/frontend/src/components/ui/sonner.jsx"
    ],
    "recommended_new_components_to_create": [
      {
        "path": "/app/frontend/src/components/vaio/GlassPanel.js",
        "purpose": "Reusable glass container with optional blur + border + noise overlay"
      },
      {
        "path": "/app/frontend/src/components/vaio/NeonButton.js",
        "purpose": "Wrap shadcn Button variants with violet/cyan glow recipes"
      },
      {
        "path": "/app/frontend/src/components/vaio/PromptCard.js",
        "purpose": "Marketplace card pattern (image, title, badges, price, likes, creator)"
      },
      {
        "path": "/app/frontend/src/components/vaio/LockedPromptOverlay.js",
        "purpose": "Blurred prompt content with purchase CTA"
      },
      {
        "path": "/app/frontend/src/components/vaio/CreditsWidget.js",
        "purpose": "Nav widget showing credits balance + quick top-up"
      },
      {
        "path": "/app/frontend/src/components/vaio/FilterSidebar.js",
        "purpose": "Desktop sidebar + mobile Sheet drawer filters"
      },
      {
        "path": "/app/frontend/src/components/vaio/ModelBadge.js",
        "purpose": "Consistent AI model badge mapping (ChatGPT, Midjourney, Flux, etc.)"
      }
    ]
  },

  "component_recipes": {
    "global_app_shell": {
      "top_nav": {
        "layout": "Left: logo + primary nav (Marketplace, Collections, Blog, Pricing). Center: search. Right: credits widget + cart + profile.",
        "classes": "sticky top-0 z-50 border-b border-white/10 bg-[rgba(7,7,10,0.55)] backdrop-blur-md",
        "data_testids": {
          "search": "global-search-input",
          "credits": "nav-credits-widget",
          "cart": "nav-cart-button",
          "profile": "nav-profile-menu"
        }
      },
      "background": {
        "wrapper_classes": "relative min-h-screen bg-vaio vaio-noise",
        "note": "Keep noise subtle; ensure text contrast remains high."
      }
    },

    "buttons": {
      "primary": {
        "use": "Buy, Unlock, Publish, Continue",
        "classes": "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:brightness-110 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]",
        "glow": "hover:shadow-[0_0_0_1px_rgba(168,85,247,0.35),0_0_24px_rgba(168,85,247,0.22)]",
        "data_testid_examples": [
          "prompt-buy-button",
          "auth-submit-button",
          "submit-prompt-publish-button"
        ]
      },
      "secondary": {
        "use": "Save, Like, Add to cart",
        "classes": "bg-white/5 text-white border border-white/10 hover:bg-white/8 hover:border-white/15 active:scale-[0.98]",
        "accent": "hover:shadow-[0_0_0_1px_rgba(34,211,238,0.25),0_0_18px_rgba(34,211,238,0.14)]"
      },
      "ghost": {
        "use": "Inline actions, toolbar",
        "classes": "bg-transparent hover:bg-white/5 text-white/90"
      }
    },

    "inputs": {
      "base": {
        "classes": "bg-white/5 border border-white/10 text-white placeholder:text-white/35 rounded-xl focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] focus-visible:border-transparent",
        "micro_interaction": "On focus: add subtle violet glow shadow; on invalid: danger ring + helper text."
      },
      "search_autocomplete": {
        "component": "shadcn Command",
        "pattern": "Search input triggers Command dialog/popover with suggestions, recent searches, trending tags.",
        "data_testids": {
          "input": "marketplace-search-input",
          "suggestions": "marketplace-search-suggestions"
        }
      }
    },

    "prompt_card": {
      "structure": [
        "Card (solid panel, no blur for perf)",
        "AspectRatio image preview with gradient scrim",
        "Top-left: model badge; top-right: like button",
        "Title + creator row",
        "Bottom row: price + save/bookmark"
      ],
      "classes": {
        "card": "group rounded-2xl border border-white/10 bg-[rgba(15,18,32,0.72)] hover:border-white/16 hover:bg-[rgba(15,18,32,0.82)]",
        "image": "rounded-xl overflow-hidden",
        "scrim": "absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent",
        "hover": "transition-colors duration-200"
      },
      "badges": {
        "model": "Badge variant=secondary + text-xs + border-white/10",
        "style": "Badge variant=outline + text-xs"
      },
      "data_testids": {
        "card": "prompt-card",
        "like": "prompt-card-like-button",
        "save": "prompt-card-save-button",
        "price": "prompt-card-price"
      }
    },

    "locked_prompt_overlay": {
      "pattern": "Prompt text area shows blurred lines + lock icon + CTA. After purchase, reveal with fade.",
      "classes": {
        "container": "relative rounded-2xl border border-white/10 bg-white/5 overflow-hidden",
        "blur_layer": "pointer-events-none select-none blur-[6px] opacity-70",
        "cta": "absolute inset-0 flex items-center justify-center bg-black/55"
      },
      "data_testids": {
        "locked": "prompt-locked-overlay",
        "unlock": "prompt-unlock-button"
      }
    },

    "filters": {
      "desktop_sidebar": {
        "component": "shadcn ScrollArea + Checkbox + Slider + ToggleGroup",
        "classes": "sticky top-20 h-[calc(100vh-6rem)] rounded-2xl border border-white/10 bg-[var(--glass-bg)] backdrop-blur-md",
        "sections": [
          "Category (checkbox list)",
          "AI Model (toggle pills)",
          "Style tags (toggle group)",
          "Price range (slider)",
          "Popularity (radio group)"
        ]
      },
      "mobile_drawer": {
        "component": "shadcn Sheet or Drawer",
        "trigger": "Floating filter button bottom-right",
        "data_testids": {
          "open": "filters-open-button",
          "apply": "filters-apply-button",
          "clear": "filters-clear-button"
        }
      },
      "filter_chip": {
        "classes": "inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/85 hover:bg-white/8",
        "remove_icon": "X"
      }
    },

    "dashboards": {
      "stat_card": {
        "classes": "rounded-2xl border border-white/10 bg-[var(--glass-bg)] backdrop-blur-md p-4 sm:p-5",
        "header": "label (text-[11px] tracking-[0.18em] text-white/55) + value (text-2xl font-semibold)",
        "sparkline": "Use Recharts tiny line; cyan stroke; no heavy gradients"
      },
      "chart_container": {
        "classes": "rounded-2xl border border-white/10 bg-[rgba(15,18,32,0.72)] p-4 sm:p-6",
        "note": "Prefer solid panel for charts for readability; add subtle cyan gridlines."
      },
      "tables": {
        "component": "shadcn Table",
        "classes": "rounded-2xl border border-white/10 overflow-hidden",
        "row_hover": "hover:bg-white/4"
      }
    },

    "carousels": {
      "home_sections": {
        "component": "shadcn Carousel",
        "usage": "Trending/Featured/New/Best-Selling rows",
        "controls": "Ghost icon buttons with cyan hover glow",
        "data_testids": {
          "trending": "home-trending-carousel",
          "featured": "home-featured-carousel"
        }
      }
    },

    "auth_vault": {
      "layout": "Full-screen split: left cinematic image, right vault panel. On mobile: image becomes top banner.",
      "background": "Use vault-iris gradient + subtle scanline overlay (CSS).",
      "panel": "GlassPanel with stronger border + inner glow.",
      "micro_interactions": [
        "Input focus triggers violet ring + faint pulse",
        "Submit button has hover bloom + press scale",
        "Google OAuth button uses cyan accent"
      ],
      "data_testids": {
        "email": "auth-email-input",
        "password": "auth-password-input",
        "google": "auth-google-button",
        "submit": "auth-submit-button"
      }
    }
  },

  "page_level_layout_sketches": {
    "home": {
      "above_fold": [
        "Hero: cinematic splash background (masked figure) with dark overlay",
        "Left: H1 + H2 + primary CTA (Browse Marketplace) + secondary CTA (Become a Creator)",
        "Right: 2x2 bento of featured prompt cards (real marketplace teasers)",
        "Under hero: Trending carousel + Category tiles"
      ],
      "sections": [
        "Featured Collections (bento)",
        "Trending / New / Best-selling carousels",
        "Creator spotlight (3 cards)",
        "Blog teaser row",
        "Footer (solid dark, no gradients)"
      ]
    },
    "marketplace": {
      "layout": [
        "Top: sticky search + sort + active filter chips",
        "Desktop: left filter sidebar (sticky) + right grid",
        "Mobile: filter Sheet + grid 1-col then 2-col"
      ]
    },
    "prompt_detail": {
      "layout": [
        "Top: large preview (AspectRatio) with metadata overlay",
        "Right rail on desktop: price card + buy button + creator card",
        "Main: locked prompt overlay + tabs (Details, Reviews, Related)",
        "Related prompts carousel"
      ]
    },
    "submit_prompt": {
      "layout": [
        "Stepper-like header (Draft → Preview → Publish)",
        "Form left: title, description, model, tags, price, prompt text",
        "Right: live preview card + 'Generate preview image' (Gemini Nano Banana)",
        "Bottom sticky action bar on mobile"
      ],
      "data_testids": {
        "generate_preview": "submit-generate-preview-image-button",
        "prompt_text": "submit-prompt-textarea"
      }
    },
    "creator_dashboard": {
      "layout": [
        "Top: stat cards (Sales, Earnings, Conversion, Refunds)",
        "Middle: earnings chart + recent sales table",
        "Bottom: my prompts table with status badges + actions"
      ]
    },
    "auth": {
      "layout": [
        "Vault split-screen",
        "Minimal fields + strong CTA",
        "Security microcopy + trust badges"
      ]
    }
  },

  "libraries": {
    "recommended": [
      {
        "name": "framer-motion",
        "why": "Micro-interactions + page transitions",
        "install": "npm i framer-motion"
      },
      {
        "name": "recharts",
        "why": "Creator dashboard charts",
        "install": "npm i recharts"
      }
    ],
    "optional": [
      {
        "name": "react-parallax-tilt",
        "why": "Subtle 3D tilt on hero bento cards only (not on long lists)",
        "install": "npm i react-parallax-tilt"
      }
    ]
  },

  "accessibility": {
    "rules": [
      "Text contrast: body text must remain readable on glass panels; if not, reduce transparency or increase panel darkness.",
      "Focus states: always visible; use ring token (violet) and avoid removing outlines.",
      "Reduced motion: respect prefers-reduced-motion; disable scanline/radar sweeps and parallax.",
      "Hit targets: min 44px for primary touch targets (buttons, icon buttons).",
      "Keyboard nav: Command search, filters, dialogs must be fully navigable."
    ]
  },

  "testing_attributes": {
    "rule": "All interactive and key informational elements MUST include data-testid (kebab-case, role-based).",
    "examples": [
      "marketplace-search-input",
      "filters-open-button",
      "filters-apply-button",
      "prompt-card",
      "prompt-buy-button",
      "prompt-locked-overlay",
      "nav-credits-widget",
      "pricing-plan-pro-select-button",
      "checkout-pay-button",
      "admin-moderation-approve-button"
    ]
  },

  "instructions_to_main_agent": {
    "high_priority": [
      "Replace default CRA App.css centered header styles; do not center the whole app container.",
      "Update index.css shadcn tokens for dark mode to match the violet/cyan system above.",
      "Use blur sparingly: nav + sidebars + hero panels only. Marketplace grid cards should be solid panels for performance.",
      "Implement search autocomplete using shadcn Command; filters using Sheet/Drawer on mobile.",
      "Ensure every button/input/link that matters has data-testid.",
      "Avoid gradients in reading areas; keep gradients as subtle hero/background accents only (<=20% viewport)."
    ],
    "implementation_notes_js": [
      "Project uses .js (not .tsx). Create new components as .js and use named exports for components.",
      "Pages should default export functions.",
      "Use lucide-react icons; no emoji icons."
    ]
  },

  "general_ui_ux_design_guidelines_appendix": "<General UI UX Design Guidelines>\n    - You must **not** apply universal transition. Eg: `transition: all`. This results in breaking transforms. Always add transitions for specific interactive elements like button, input excluding transforms\n    - You must **not** center align the app container, ie do not add `.App { text-align: center; }` in the css file. This disrupts the human natural reading flow of text\n   - NEVER: use AI assistant Emoji characters like`🤖🧠💭💡🔮🎯📚🎭🎬🎪🎉🎊🎁🎀🎂🍰🎈🎨🎰💰💵💳🏦💎🪙💸🤑📊📈📉💹🔢🏆🥇 etc for icons. Always use **FontAwesome cdn** or **lucid-react** library already installed in the package.json\n\n **GRADIENT RESTRICTION RULE**\nNEVER use dark/saturated gradient combos (e.g., purple/pink) on any UI element.  Prohibited gradients: blue-500 to purple 600, purple 500 to pink-500, green-500 to blue-500, red to pink etc\nNEVER use dark gradients for logo, testimonial, footer etc\nNEVER let gradients cover more than 20% of the viewport.\nNEVER apply gradients to text-heavy content or reading areas.\nNEVER use gradients on small UI elements (<100px width).\nNEVER stack multiple gradient layers in the same viewport.\n\n**ENFORCEMENT RULE:**\n    • Id gradient area exceeds 20% of viewport OR affects readability, **THEN** use solid colors\n\n**How and where to use:**\n   • Section backgrounds (not content backgrounds)\n   • Hero section header content. Eg: dark to light to dark color\n   • Decorative overlays and accent elements only\n   • Hero section with 2-3 mild color\n   • Gradients creation can be done for any angle say horizontal, vertical or diagonal\n\n- For AI chat, voice application, **do not use purple color. Use color like light green, ocean blue, peach orange etc**\n\n</Font Guidelines>\n\n- Every interaction needs micro-animations - hover states, transitions, parallax effects, and entrance animations. Static = dead. \n   \n- Use 2-3x more spacing than feels comfortable. Cramped designs look cheap.\n\n- Subtle grain textures, noise overlays, custom cursors, selection states, and loading animations: separates good from extraordinary.\n   \n- Before generating UI, infer the visual style from the problem statement (palette, contrast, mood, motion) and immediately instantiate it by setting global design tokens (primary, secondary/accent, background, foreground, ring, state colors), rather than relying on any library defaults. Don't make the background dark as a default step, always understand problem first and define colors accordingly\n    Eg: - if it implies playful/energetic, choose a colorful scheme\n           - if it implies monochrome/minimal, choose a black–white/neutral scheme\n\n**Component Reuse:**\n\t- Prioritize using pre-existing components from src/components/ui when applicable\n\t- Create new components that match the style and conventions of existing components when needed\n\t- Examine existing components to understand the project's component patterns before creating new ones\n\n**IMPORTANT**: Do not use HTML based component like dropdown, calendar, toast etc. You **MUST** always use `/app/frontend/src/components/ui/ ` only as a primary components as these are modern and stylish component\n\n**Best Practices:**\n\t- Use Shadcn/UI as the primary component library for consistency and accessibility\n\t- Import path: ./components/[component-name]\n\n**Export Conventions:**\n\t- Components MUST use named exports (export const ComponentName = ...)\n\t- Pages MUST use default exports (export default function PageName() {...})\n\n**Toasts:**\n  - Use `sonner` for toasts\"\n  - Sonner component are located in `/app/src/components/ui/sonner.tsx`\n\nUse 2–4 color gradients, subtle textures/noise overlays, or CSS-based noise to avoid flat visuals.\n</General UI UX Design Guidelines>"
}
