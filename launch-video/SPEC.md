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
SHOTS:
  0.0–14.0  open    "So you build with an agent." / "It ships in minutes." / "It looks like everyone else's."
                    then an empty Figma selection box draws, handles pop, "You want it to feel designed."
  14.0–22.0 hero    headline rises word by word inside that same box; redlines; cubes fly in.
  22.0–34.0 motion  switch flips → hold button fills to Deployed → counter rolls 1,280 → 1,342. "Motion, tuned by hand."
  34.0–41.0 book    book turns, opens on Chapter one, cloth cycles 5 colours. "Even details have depth."
  41.0–52.0 ai      ground floods dark; orb idle → listen → think → speak; approval card answered. "Built for interfaces that think."
  52.0–58.0 charts  gauge wedges pop to 72.5%. "Data, composed."
  58.0–66.0 agent   prompt → MCP chip → CLI line → switch lands in the opening selection box. "Your agent has taste now."
  66.0–70.0 end     wordmark wipes in, compose.subham12r.dev, "Taste you can install."
BANNED:  dark void with floating UI (dark used once, for the AI act, with the orb filling 45% of height);
         glow/particles/lens flares; purple-blue mesh gradients; three cards in a row; docked logo;
         everything fading + sliding up; titles moving while read; invented UI.
         Note: "everything centred" is normally banned, but centring is Subham's brand rule, so it stays.
QA:      2.0 s line 1 readable; 12.5 s box + handles; 19 s full hero; 27 s hold button mid-fill;
         33 s counter at 1,342; 38 s book open; 47 s orb thinking; 57 s gauge at 72.5%; 64 s switch in box; 69 s end card.
