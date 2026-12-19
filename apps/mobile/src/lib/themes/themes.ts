// Theme tokens taken from the design mockups. Names and button texts are in the dictionaries:
// `theme.<id>.title` (themeTitle in pickable.ts) and `theme.<id>.done_label` (doneLabel.svelte.ts).
export interface ThemeInfo {
  id: string;
  dark: boolean;
  preview: { bg: string; card: string; accent: string; text: string; font: string; radius: string; border: string };
  decorations: string;
}

export const THEME_LIST: ThemeInfo[] = [
  {
    "id": "kawaii",
    "dark": false,
    "preview": {
      "bg": "#FFF1F6",
      "card": "#FFFFFF",
      "accent": "#C2387A",
      "text": "#46264B",
      "font": "'Baloo 2', system-ui, sans-serif",
      "radius": "24px",
      "border": "2px solid #46264B"
    },
    "decorations": "Sticker look: 2px dark outlines on everything, pastel tinted icon tiles, dashed outline for pending, blush-cheek avatar. Pure CSS: border + pastel backgrounds, dashed borders, emoji/SVG star sticker in a rounded tile."
  },
  {
    "id": "manga",
    "dark": false,
    "preview": {
      "bg": "#FFFFFF",
      "card": "#FFFFFF",
      "accent": "#D81E1E",
      "text": "#111111",
      "font": "'Anton', sans-serif",
      "radius": "0",
      "border": "3px solid #111111"
    },
    "decorations": "Black header with speed lines: repeating-conic-gradient(from 0deg at 82% 40%, #111111 0deg 6deg, #2A2A2A 6deg 12deg). Halftone dots on main, skewX(-6deg) buttons/labels, black tape headings, hard offset shadows."
  },
  {
    "id": "pixel",
    "dark": true,
    "preview": {
      "bg": "#1B1D3A",
      "card": "#2A2D5A",
      "accent": "#FFD166",
      "text": "#F4E9C9",
      "font": "'Pixelify Sans', 'Courier New', monospace",
      "radius": "0",
      "border": "3px solid #F4E9C9"
    },
    "decorations": "Square corners, 3px borders, hard 4px offset shadows, crispEdges pixel-art SVG icons, segmented streak bar (14x10px blocks, empty #454A85). Button double border via outline/box-shadow ring. All doable with borders and flex blocks."
  },
  {
    "id": "neon",
    "dark": true,
    "preview": {
      "bg": "#0A0F1F",
      "card": "#111A33",
      "accent": "#29E0FF",
      "text": "#E6F1FF",
      "font": "'Chakra Petch', system-ui, sans-serif",
      "radius": "0",
      "border": "1.5px solid #29E0FF"
    },
    "decorations": "Blueprint grid background, chamfered tiles via clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px)), parallelogram buttons via clip-path, '// ' code-style headings, magenta #FF4FD8 secondary outline."
  },
  {
    "id": "forest",
    "dark": false,
    "preview": {
      "bg": "#EAF1DC",
      "card": "#FFFFFF",
      "accent": "#3A7449",
      "text": "#2B3A28",
      "font": "'Quicksand', system-ui, sans-serif",
      "radius": "22px 26px 20px 24px",
      "border": "0"
    },
    "decorations": "Sky-blue #BFD8E6 header with rolling green hills (#A9C98A) at bottom; borderless cards with uneven organic radii; round icon bubbles; tab bar with 28px top radius. Hills: stacked radial-gradient ellipses."
  },
  {
    "id": "magical",
    "dark": false,
    "preview": {
      "bg": "#F8ECFF",
      "card": "#FFFFFF",
      "accent": "#B5179E",
      "text": "#3B1E5C",
      "font": "'Fredoka', system-ui, sans-serif",
      "radius": "22px",
      "border": "2px solid #D9B8FF"
    },
    "decorations": "Deep purple header with 36px rounded bottom, scattered gold #FFC93C four-point sparkles, pink #FF9ADB sparkle and blue #BDE3FF dots; gold 2px borders on stats/buttons. Sparkles: clip-path star or ✦ glyph pseudo-elements."
  },
  {
    "id": "shoujo",
    "dark": false,
    "preview": {
      "bg": "#FFFDFB",
      "card": "#FFFFFF",
      "accent": "#B03A64",
      "text": "#2A2230",
      "font": "'Cormorant Garamond', serif",
      "radius": "4px 18px 4px 18px",
      "border": "1.5px solid #2A2230"
    },
    "decorations": "Pink halftone dot paper, thin 1.5px ink lines, leaf-shaped asymmetric card radii, italic serif display type, line-art flower and sparkles in header corner (SVG or outlined ✧ glyphs). Done card inverts to ink #2A2230."
  },
  {
    "id": "notebook",
    "dark": false,
    "preview": {
      "bg": "#FDFCF5",
      "card": "#FFFFFF",
      "accent": "#1D3C8F",
      "text": "#1F2A44",
      "font": "'Patrick Hand', 'Comic Sans MS', cursive",
      "radius": "0",
      "border": "2px solid #1F2A44"
    },
    "decorations": "Ruled paper lines with red margin (gradients in bg), rotated sticky notes (rotate ±1-2deg, box-shadow 2px 3px 0 #D9D4B8), highlighter #FFF07A behind title, wavy red underline headings, red circled check stamp, strikethrough done."
  },
  {
    "id": "guild",
    "dark": true,
    "preview": {
      "bg": "#4A2F1B",
      "card": "#F3E3BF",
      "accent": "#9E2B25",
      "text": "#3A2412",
      "font": "'Cinzel', serif",
      "radius": "0",
      "border": "2px solid #3A2412"
    },
    "decorations": "Wood-plank wall (vertical stripe gradient), parchment quest notes rotated ±0.6-0.8deg with a 12px pushpin dot (absolute ::before circle, top -7px), red wax-seal check, shield avatar, gold 2px framed tiles."
  },
  {
    "id": "ink",
    "dark": false,
    "preview": {
      "bg": "#F3EFE6",
      "card": "#FFFFFF",
      "accent": "#B3261E",
      "text": "#16130F",
      "font": "'Kaushan Script', cursive",
      "radius": "2px 14px 4px 10px",
      "border": "2px solid #16130F"
    },
    "decorations": "Red rising-sun circle and black brush stroke behind header; cards have 8px left ink bar (border-left: 8px solid #16130F, red for overdue); stats are open blocks with 5px top rule; red hanko square check stamp."
  },
  {
    "id": "retro90",
    "dark": true,
    "preview": {
      "bg": "#2B1055",
      "card": "#43206F",
      "accent": "#FFD23F",
      "text": "#FFF6E5",
      "font": "'Righteous', sans-serif",
      "radius": "14px",
      "border": "2px solid #3FD0C9"
    },
    "decorations": "Banded sunset header: linear-gradient(#6A2C91 0 50px, #C2408F 50px 90px, #FF6FAE 90px 124px, #0E7C86 124px). Striped yellow sun (circle with pink bars), VHS 'PLAY' label, title text-shadow 3px 3px 0 #2B1055, 4px pink offset shadows on tiles."
  },
  {
    "id": "space",
    "dark": true,
    "preview": {
      "bg": "#0B1026",
      "card": "#121A3D",
      "accent": "#F2C14E",
      "text": "#F4EEDD",
      "font": "'Exo 2', system-ui, sans-serif",
      "radius": "18px",
      "border": "1.5px solid #5B73CC"
    },
    "decorations": "Two-layer radial-gradient starfield, ringed planet top-right (circle + tilted gold ellipse), pill stat capsules with 1.5px gold outline (radius 30px), small-caps style tracked eyebrow labels in gold."
  },
  {
    "id": "sport",
    "dark": false,
    "preview": {
      "bg": "#F4F6FA",
      "card": "#FFFFFF",
      "accent": "#F26B1D",
      "text": "#12213F",
      "font": "'Saira Condensed', system-ui, sans-serif",
      "radius": "0",
      "border": "0"
    },
    "decorations": "Navy header with skewed (-18deg) orange block and white stripe; dark scoreboard strip for stats; cards use border-left: 8px solid (navy, red overdue, #D9A400 pending); skewX(-10deg) italic uppercase buttons; 'VAR' badge."
  },
  {
    "id": "monsters",
    "dark": false,
    "preview": {
      "bg": "#DFF3FF",
      "card": "#FFFFFF",
      "accent": "#237A46",
      "text": "#1E2A3A",
      "font": "'Lilita One', sans-serif",
      "radius": "18px",
      "border": "3px solid #1E2A3A"
    },
    "decorations": "Pet monster 'Bulwik' illustration with hunger bar (track #FFFFFF, 2px border, radius 8px); '+10' point badges in 44px rounded squares with 2px outline as task icons; chunky 3px outlines; orange #FF8A3D hatch banner."
  },
  {
    "id": "ghosts",
    "dark": true,
    "preview": {
      "bg": "#221533",
      "card": "#33214D",
      "accent": "#FF9F45",
      "text": "#F5EEFF",
      "font": "'Grandstander', system-ui, sans-serif",
      "radius": "22px 22px 22px 6px",
      "border": "2px solid #6E52A0"
    },
    "decorations": "Crescent moon (two overlapping circles) with tiny bats and white star dots in header; speech-bubble radii (one 6px corner); ghost avatar with wavy hem. Stars via sparse radial-gradient dots."
  },
  {
    "id": "idols",
    "dark": true,
    "preview": {
      "bg": "#1A0B2E",
      "card": "#2A1150",
      "accent": "#FFE14D",
      "text": "#FFFFFF",
      "font": "'Poppins', system-ui, sans-serif",
      "radius": "16px",
      "border": "2px solid #6B3FB8"
    },
    "decorations": "Stage header #2A1150 with three translucent spotlight beams (pink/cyan/yellow triangles at 30-35% opacity, lamp dots at top) - doable with conic-gradient or clip-path triangles; setlist numbers '01', '02' instead of icons."
  },
  {
    "id": "lanterns",
    "dark": true,
    "preview": {
      "bg": "#14213D",
      "card": "#FFF5E1",
      "accent": "#C42A37",
      "text": "#14213D",
      "font": "'M PLUS Rounded 1c', system-ui, sans-serif",
      "radius": "4px 4px 14px 14px",
      "border": "0"
    },
    "decorations": "Garland of alternating red/yellow paper lanterns on a string in header; lantern-like cards with 6px colored top cap (border-top: 6px solid #FFC857, red #E63946 for overdue); fox mask avatar. Lanterns: ellipse divs with radial-gradient."
  },
  {
    "id": "waves",
    "dark": false,
    "preview": {
      "bg": "#F1E7D0",
      "card": "#FBF5E6",
      "accent": "#1E3F66",
      "text": "#1B2A41",
      "font": "'Alegreya', Georgia, serif",
      "radius": "0",
      "border": "2px solid #1B2A41"
    },
    "decorations": "Woodblock header: layered navy/blue wave silhouettes with cream curls and red #C8553D sun; cards have a 10px colored vertical strip instead of an icon (iconBg = strip color; red #C8553D overdue, #D9A441 pending). Waves: radial-gradient scallop repeats."
  },
  {
    "id": "detective",
    "dark": true,
    "preview": {
      "bg": "#18202E",
      "card": "#EBDDB8",
      "accent": "#18202E",
      "text": "#18202E",
      "font": "'Oswald', sans-serif",
      "radius": "0 10px 2px 2px",
      "border": "0"
    },
    "decorations": "Caution-tape strip: repeating-linear-gradient(-45deg, #FFD43B 0 18px, #18202E 18px 36px), 22px tall; manila case-file cards with folder-tab radius; rotated (-8deg) red 3px-bordered 'ZAMKNIĘTA' stamp; 5px yellow left rule on stats."
  },
  {
    "id": "bento",
    "dark": false,
    "preview": {
      "bg": "#FFF3E4",
      "card": "#FFFFFF",
      "accent": "#C73E22",
      "text": "#4A2C1A",
      "font": "'Comfortaa', system-ui, sans-serif",
      "radius": "16px",
      "border": "2.5px solid #4A2C1A"
    },
    "decorations": "Café awning strip at top: repeating-linear-gradient(90deg, #D9482B 0 30px, #FFFFFF 30px 60px), 30px tall, 3px bottom border; stats in a bento box (dark #4A2C1A 18px frame, 6px gap grid, 12px inner tiles)."
  },
  {
    "id": "ducks",
    "dark": false,
    "preview": {
      "bg": "#FFF9E3",
      "card": "#FFFFFF",
      "accent": "#FF9838",
      "text": "#23323A",
      "font": "'Baloo 2', system-ui, sans-serif",
      "radius": "20px",
      "border": "3px solid #23323A"
    },
    "decorations": "Pond header: sky #BFE6F2 over water band #7CC6DE with short white ripple dashes and a goose illustration; chunky 3px outlines; tactile buttons with 0 3px 0 drop. Water band: linear-gradient hard stop plus rounded white dash spans."
  },
  {
    "id": "capybara",
    "dark": false,
    "preview": {
      "bg": "#F6EBDD",
      "card": "#FFFFFF",
      "accent": "#1E6F69",
      "text": "#3B2A1E",
      "font": "'Outfit', system-ui, sans-serif",
      "radius": "24px",
      "border": "0"
    },
    "decorations": "Hot-spring scene header (#CFE9E4) with capybara wearing a mandarin; soft borderless 24px pill cards, dashed #A9774B pending card, tab bar with 28px rounded top. Calm, low-contrast palette."
  },
  {
    "id": "axolotl",
    "dark": false,
    "preview": {
      "bg": "#E9F7F1",
      "card": "#FFFFFF",
      "accent": "#B83A75",
      "text": "#2C2440",
      "font": "'Varela Round', system-ui, sans-serif",
      "radius": "26px",
      "border": "2px solid #C9E8DA"
    },
    "decorations": "Axolotl and frog illustration top-right; bubble-shaped stat tiles (40px radii with one 12px corner); bubble sticker reward card (#BEE3F5). Bubbles: circles with white inner highlight via radial-gradient."
  },
  {
    "id": "comic",
    "dark": false,
    "preview": {
      "bg": "#FFE433",
      "card": "#FFFFFF",
      "accent": "#C81E15",
      "text": "#101010",
      "font": "'Titan One', sans-serif",
      "radius": "0",
      "border": "3px solid #101010"
    },
    "decorations": "Ben-Day halftone dots on yellow, greeting in a white speech bubble (radius 22px 22px 22px 4px), starburst avatar, rotated (-2/1.5deg) label-tag headings, tilted 'TAK!' badge, hard black offset shadows."
  },
  {
    "id": "minimal",
    "dark": true,
    "preview": {
      "bg": "#0F1012",
      "card": "#1C1E22",
      "accent": "#B8F34A",
      "text": "#F2F2F0",
      "font": "'Inter', system-ui, sans-serif",
      "radius": "16px",
      "border": "0"
    },
    "decorations": "No decoration by design: 8px colored status dots instead of icons, segmented streak bar (4px pills, empty #33363C), strikethrough done items, hairline 1px #26282D tab bar divider. Title letter-spacing -0.5px."
  }
];
