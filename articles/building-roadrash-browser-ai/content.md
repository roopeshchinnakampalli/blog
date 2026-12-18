## Introduction

For a long time, I’ve had a persistent idea in the back of my mind: rebuilding a classic RoadRash-style game that runs directly inside a web browser.

No installations.
No emulators.
Just a playable experience accessible from anywhere.

With modern AI models becoming increasingly capable at generating code, I decided to treat this as an experiment: could AI act as a meaningful development partner for building such a game?

Rather than keeping this as a private project, I chose to build it publicly.

## The Setup

To formalize the experiment, I created a dedicated space:

- Domain: https://builtwithai.fyi
- Project URL: https://roadrash.builtwithai.fyi

The objective was straightforward: rely heavily on AI-assisted development, intervene minimally, and observe where things succeed or break.

Since I already had a Google AI Pro subscription, I decided to begin entirely within Google’s AI tooling ecosystem.

## Phase 1: Prompt Engineering with Gemini

Instead of immediately asking an agent to build the game, I first asked Gemini a meta-level question:

“Generate a prompt that can be used with Jules to build a RoadRash-style browser game.”

Gemini produced a detailed prompt, which I then supplied directly to Jules to initiate the build process.

## Phase 2: Jules Execution

Jules ran for several hours without interruption and ultimately produced a working output.

The result was technically functional: a playable motorcycle game running in the browser. However, the experience was extremely minimal and lacked the defining characteristics of the classic RoadRash games.

While this demonstrated that long-form autonomous code generation is possible, the outcome felt more like a prototype than a recognizable game.

## Phase 3: Iteration Challenges

The natural next step was refinement. I attempted to provide additional prompts to Jules to improve visuals, mechanics, and overall feel.

At this point, the workflow became unstable. Jules repeatedly failed to pause or resume sessions, effectively blocking further progress through that channel.

This highlighted a practical limitation of agent-based development: session reliability becomes a critical dependency.

## Phase 4: Gemini Code Assist

To continue iteration, I moved the generated code into VS Code and used Gemini Code Assist to request structural and gameplay improvements.

The result was unexpected but instructive. The game stopped rendering correctly, ultimately producing a blank screen. Debugging revealed that seemingly reasonable AI-generated modifications can easily destabilize an otherwise working system.

This was a reminder that AI-assisted refactoring remains fragile, particularly for interactive graphical applications.

## Key Observations

Several patterns became clear throughout this experiment:

1. AI can bootstrap complex projects quickly, especially from a blank slate.
2. Visual and experiential fidelity is far harder than generating functional code.
3. Agent workflows are highly sensitive to prompt specificity.
4. Iteration and refinement are currently the weakest parts of the process.
5. Human oversight remains essential, particularly for preserving architectural intent.

Most importantly, building something that “works” is very different from building something that “feels right.”

## Next Steps

Given the mixed results within a single tooling ecosystem, the next logical step is comparative experimentation.

Future iterations will explore alternative models and agents, particularly Claude, to evaluate differences in reasoning, rendering approaches, and code stability.

The goal is not merely to complete the game, but to better understand how AI tools behave in non-trivial creative and technical workflows.

## Conclusion

This project has been both frustrating and informative. AI models are clearly capable of generating substantial amounts of code, yet achieving authenticity, polish, and reliable iteration remains challenging.

Despite the setbacks, the experiment has been worthwhile. Each failure reveals more about the current boundaries of AI-assisted development.

Progress continues.

---

## Update (December 2026): Rebuilt & Enhanced with Gemini Neon

If you grew up playing Road Rash in the 90s, you remember what made it unforgettable: tearing down California highways at 140+ MPH, catching air over blind hill crests, trading punches and chain swings shoulder-to-shoulder with rival bikers, dodging oncoming headlights, and praying you don’t wipe out right next to Officer O’Leary.

I recently revisited the project and overhauled the browser remake using the **Gemini Neon** model — live now at [roadrash.builtwithai.fyi](https://roadrash.builtwithai.fyi/) — replacing the early, flat 3D prototype with a full 2.5D pseudo-3D HTML5 Canvas engine written in TypeScript. Things have improved drastically, and the game is a night-and-day leap over the earlier version. The entire production bundle is **109 KB** with zero external sprite sheets or audio files: every bike, tree, car, mountain range, and engine rev is generated procedurally in the browser.

### What’s New in This Update

#### 1. Authentic 2.5D Pseudo-3D Road Engine & Classic Graphics
Classic Road Rash (DOS / Genesis) is defined by its 2.5D road projection. The renderer is rebuilt around an 800×600 retro 4:3 viewport with:

- Sweeping curves, calibrated highway hill grades, and crest jumps (**BIG AIR!**) with separated ground shadows when airborne.
- Seamless 3-layer parallax skies and horizons (coastal ocean cliffs, snow-capped Sierra peaks, misty redwood ridges, golden Napa hills, and flat-top Mojave mesas).
- Unified procedural pixel-art superbike sprites so idle, leaning, punching, kicking, weapon swings, wipeout tumbles, and animated run-back-to-bike recoveries stay visually consistent across every rider and bike color.

#### 2. Five Classic Stages
Each stage has its own sky palette, terrain, roadside landmarks, traffic density, police presence, and prize purse:

- **Pacific Coast (Level 1)** — Sunlit ocean cliffs, California palms, sweeping coastal bends.
- **Sierra Nevada (Level 2)** — Snow-capped peaks, evergreens, granite boulders, steep mountain passes.
- **Redwood Forest (Level 3)** — Misty emerald canopy, towering giant sequoias, relentless technical S-curves.
- **Napa Valley (Level 4)** — Golden-hour sunset vineyards, tall cypress avenues, blind crests, heavy commuter traffic.
- **Desert Highway (Level 5)** — Crimson Mojave sunset, red-rock mesas, saguaro cacti, 180 MPH straights, and 4 cop patrols.

#### 3. Real Road Rash Combat, Traffic & Police Pursuits
- **Directional Combat & Weapon Stealing:** Throw left/right punches (`A`/`Z`/`Space`) or heavy sideways kicks (`S`/`X`) to boot rivals straight into oncoming traffic. Knock down or counter armed rivals to steal their Club or Chain mid-race.
- **Traffic & Cops:** Dodge slower same-lane vehicles and oncoming cars with headlights in the left lane. Patrol cops flash red/blue lights and chase you down — wipe out near an officer and you get **BUSTED!**
- **11 Named Rivals:** Race and brawl against Natasha, Biff, Slater, Viper, Roxy, Axle, Cobra, Sledge, Trixie, Torque, and Vandal — each with individual skill, aggression, and visible stamina bars.

#### 4. Classic Cockpit Dashboard & Live Rearview Mirrors
Just like the DOS original, the bottom cockpit console gives you everything at a glance:

- Working **Left & Right Rearview Mirrors** reflecting approaching rivals, traffic, and flashing police bikes behind you in real time.
- Analog **MPH Speedometer** and **5-Gear RPM Tachometer** with redline.
- Rider Stamina, Bike Integrity, Nitro (NOS) pips, and a live Rival/Cop Condition bar whenever you’re dueling side-by-side.

#### 5. Career Mode, Bike Shop, Nitro Boost & Auto-Save
- **5 Superbikes in the Bike Shop (`B`):** Upgrade from the starter Shuriken 400 (138 MPH) through the Panda 600, Banzai 750, and Diablo 1000 up to the Wild Thing 2000 (184 MPH, 170 armor, and 4x Nitro Boost). Each bike comes with its own paint scheme visible in the showroom and on the road.
- **Risk & Reward Economy:** Earn race prize purses (up to $6,500 on Desert Highway) plus $100 knockdown bonuses — or lose cash to Bike Repair Bills when wrecked and Police Bail Fines when busted.
- **Persistent Progress:** Cash, owned/equipped bikes, stage qualifications, and personal best ranks/times auto-save via `localStorage`.

#### 6. Procedural Web Audio Retro Sound Engine
Using the Web Audio API (no MP3/WAV downloads), the game synthesizes:

- A continuous 5-gear RPM-mapped superbike engine that drops pitch realistically on upshifts.
- Punch/kick/weapon impacts, crash slides, Nitro ignition roar, countdown tones, and a distance-modulated police siren.
- A toggleable (`M`) 90s Genesis/DOS-style synth-rock bassline loop.

### Under the Hood: Bugs Caught & Fixed Along the Way

Building a 2.5D racer from scratch surfaces classic retro-engine quirks. A few highlights from debugging this release:

- **60Hz Multi-Hit Combat:** Early combat checked hitbox overlap every physics tick, meaning a single 500ms rival swing could deal damage 30 times and instantly drain your health. Adding per-swing hit registration flags made brawls fair and punchy.
- **Horizon Seam & Curve Snapping:** Random mountain heights created visible tiling seams and abrupt sky jumps when entering curves. Switching to periodic 2π sine-harmonic horizons and accumulated curve offsets made parallax butter-smooth.
- **Perspective Sprite Scaling & Road Seams:** Tying sprite widths directly to each projected road segment’s screen half-width (`roadHalfW`) locked rivals, cars, and trees into consistent perspective with the player bike, and a `+1px` polygon vertical overlap eliminated 1px grass bleed-through between road slices.

### Try It Out

Play directly in your browser (desktop keyboard recommended):

- **Play Live:** [roadrash.builtwithai.fyi](https://roadrash.builtwithai.fyi/)
- **Source Code:** [github.com/roopeshchinnakampalli/roadrash](https://github.com/roopeshchinnakampalli/roadrash)

**Quick Controls:** `↑`/`W` Throttle · `↓` Brake · `←`/`→` Steer · `A`/`Z`/`Space` Punch/Weapon · `S`/`X` Kick · `Shift`/`N` Nitro · `B` Bike Shop · `M` Mute


