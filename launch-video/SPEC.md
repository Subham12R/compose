# ComposeUI launch film — SPEC

Plan doc: https://claude.ai/artifact/BnXQVZbeDzoztph447V9Dq

GOAL:    A Next.js developer who builds with an agent feels understood ("fast but generic"),
         then leaves believing ComposeUI gives their agent taste. They remember
         "taste you can install" and compose.subham12r.dev.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps
TIME:    70 s x 30 fps = 2100 frames. Music bed: Minimal Technology Corporate (SoulProdMusic, Pixabay), not yet in assets/.
LOOK:    ground #FFFFFF (AI act inverts to #0C0C0F), ink #111113, secondary ink #71717A.
         No video accent colour; colour appears only where a real component renders it
         (Figma blue #0D99FF selection, red #F2555A redlines, the hero accent gradient,
         the orb's aurora palette, book cloth, gauge green #19BA62).
         One face: SF Pro (local), medium 500. Captions 76 px, tracking -0.025em. Hero headline 132 px.
         Medium: the product's own bevel surfaces (gradient #FFF→#F1F1F5, 1 px hairline, inner highlight).
         Shadow: 0 30px 60px -20px rgba(0,0,0,0.18) under hero objects only.
OBJECTS: hero selection frame + handles + redlines; six isometric cubes (hero.tsx);
         Squish switch, Hold-to-deploy button, Rolling number (motion-primitives / motion-kit);
         3D Book (books.tsx); AI Orb WebGL shader (ai-extras.tsx); Approval card (ai-native-demos.tsx);
         Sales Goal gauge, 14 wedges (extra-charts.tsx); wordmark (compose-wordmark.tsx).
         Every one is rebuilt from its source file with its real labels, sizes, colours and easing.
MOTION:  spring = cubic-bezier(0.34,1.56,0.64,1) (repo SPRING), out = cubic-bezier(0.22,1,0.36,1) (repo EASE_OUT),
         select = cubic-bezier(0.65,0,0.35,1), word-in = cubic-bezier(0.2,0.8,0.2,1).
         Components play their own transition durations from source (switch 420 ms, hold 1100 ms, book 1000 ms).
         Titles land then hold dead still; exit by blur 8 px + fade in 0.2 s.
SHOTS (v2, ~59.4 s, each act sped up with timeScale):
  0.0–8.0    open     "So you build with an agent." / "It ships in minutes." / "It looks like everyone else's."
                      then an empty Figma selection box draws, handles pop, "You want it to feel designed."
  8.0–13.5   hero     headline rises inside that same box; redlines; cubes fly in.
  13.5–19.5  gallery1 "127+ components." then a 3D isometric wall of 41 real component cards, columns flowing
                      in alternate directions; zooms through to the next act.
  19.5–27.0  motion   switch flips → hold button fills to Deployed → counter rolls 100 → 256 → 999. "Motion, tuned by hand."
  27.0–32.0  book     book turns, cloth cycles 5 colours, opens on Chapter one.
  32.0–40.4  ai       ground floods dark; orb idle → listen → think → speak; approval card answered. "Built for interfaces that think."
  40.4–44.4  charts   gauge wedges pop to 72.5%. "Data, composed."
  44.4–48.9  gallery2 pull back from the Quarterly goal card into a tilted 5×9 wall of every component, rows drifting.
  48.9–55.4  agent    prompt → MCP chip → CLI line → switch lands in the opening selection box. "Your agent has taste now."
  55.4–59.4  end      wordmark wipes in, compose.subham12r.dev, "Taste you can install."
BANNED:  dark void with floating UI (dark used once, for the AI act, with the orb filling 45% of height);
         glow/particles/lens flares; purple-blue mesh gradients; three cards in a row; docked logo;
         everything fading + sliding up; titles moving while read; invented UI.
         Note: "everything centred" is normally banned, but centring is Subham's brand rule, so it stays.
QA:      3 s line 2; 7 s box + caption; 10 s full hero; 15–19 s gallery flowing; 24.5 s Deployed; 26.5 s 999;
         29.5 s book; 34 s orb; 38.8 s approval card; 42.5 s gauge; 46–48 s component wall; 53.5 s switch in box; 59 s end card.
