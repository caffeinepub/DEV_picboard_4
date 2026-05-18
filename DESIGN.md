# Picture Board — Design Brief

**Tone**: Editorial, gallery-like minimalism. Images are hero; interface recedes.

**Palette**:
| Token | L | C | H | Purpose |
| --- | --- | --- | --- | --- |
| Background | 0.12 | 0 | 0 | Deep charcoal, image backdrop |
| Foreground | 0.95 | 0 | 0 | Near-white for text |
| Card | 0.18 | 0 | 0 | Lifted surface for thumbnails |
| Accent | 0.75 | 0.15 | 60 | Warm amber for CTAs |
| Border | 0.22 | 0 | 0 | Subtle separation |

**Typography**: Space Grotesk (display); Figtree (body).

**Structural Zones**:
| Zone | Background | Border | Purpose |
| --- | --- | --- | --- |
| Header | card | border-b | Logo, user identity, logout |
| Content Grid | background | none | Spacious layout, image cards |
| Picture Card | card | border | Hover lift, shadow-image-hover |
| Upload Modal | popover | border | File picker overlay |

**Component Patterns**:
- Picture card: `bg-card rounded-lg shadow-subtle hover:shadow-image-hover transition-smooth`
- Upload button: `bg-accent text-accent-foreground rounded-lg font-semibold`
- Input fields: `bg-input border border-border rounded-md text-foreground`

**Motion**: Subtle fades and scale-ups on image load. Smooth transitions on hover.

**Constraints**: Zero decorative gradients. Images are visual focus. Dark mode only. Clean typography on dark bg.

**Signature Detail**: Images lift slightly on hover with expanded shadow, creating tactile depth.
