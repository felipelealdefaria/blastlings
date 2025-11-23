# BLASTLINGS - Trials of Impact

**Tagline:** "Tiny heroes. Massive blasts."

## Game Identity

BLASTLINGS is a pixel-art browser game set in a broken desert world made of floating islands. The characters are tiny cloned soldiers created long ago for the "Trials of Impact" — an ancient competition where victory is decided only by perfect precision shots. The world is serious and mysterious, but the gameplay experience is fun and competitive. The visual style is minimal, retro, and post-apocalyptic. The main focus is on angle, power and impact.

## The World - PEBBLIA

Pebblia is what remains of a destroyed planet:
- 🏜️ Desert tones with floating islands
- 🌫️ Dust storms and tinted yellow skies  
- 🗿 Ancient ruins and crystal fragments
- ⚙️ Broken metal machinery from The Founders
- 🪨 Cracked stone and weathered surfaces

## The Blastlings

Tiny cloned soldiers (5-10cm tall) created by the extinct Founders civilization:
- **Design:** Large helmet, small body, serious appearance
- **Purpose:** Precision artillery combat in the Trials of Impact
- **Culture:** "If I can land the perfect shot, I deserved to exist."
- **Squads:** TROOPER-01, TROOPER-02, etc.

## Visual Theme Implementation

### Character Sprites
- 16x16 pixel Blastling soldiers
- Large desert brown helmets with red visor glow
- Small desert uniform bodies
- Combat stance positioning
- No cartoon elements - serious military appearance

### Environment
- **Background:** Tinted yellow sky (#D4B896) 
- **Terrain:** Desert gradient (light to deep desert browns)
- **Details:** Crystal fragments, ancient metal debris, weathered stone
- **Style:** Post-apocalyptic pixel art with muted desert colors

### UI Design
- **Colors:** Desert gold (#FFCC44), rusty metal (#AA7744), dark desert brown (#2D1B0A)
- **Style:** Tactical military interface with rounded panels
- **Typography:** Bold, capitalized terminology (ANGLE, POWER, ORDNANCE)
- **Theme:** "Trials of Impact" status messages and Blastling identification

### Ordnance System
- **FRAG:** Standard impact ordnance (60 damage, 60 radius)
- **MISSILE:** Heavy impact warhead (80 damage, 80 radius)  
- **CLUSTER:** Area denial payload (40 damage, 40 radius)
- **SCATTER:** Multi-projectile burst (30 damage, 20 radius)

## Core Gameplay

**Turn-based precision artillery combat:**
- WASD: Position and aim Blastling
- Q/E: Select ordnance type
- Shift/Ctrl: Adjust power
- Space: Fire for impact!

**Physics:**
- Ballistic trajectories with gravity
- Wind effects on projectiles  
- Destructible terrain
- Safety timer to prevent self-damage

**Win Condition:**
Eliminate enemy Blastlings through perfect precision shots in the ongoing Trials of Impact.

## Implementation Notes

- Built with TypeScript + Phaser 3
- 1200x800 game resolution for tactical gameplay
- Pixel-perfect rendering with nearest-neighbor scaling
- Desert color palette throughout all game elements
- Military terminology and serious tone maintained
- Post-apocalyptic atmosphere while keeping gameplay fun

**The world is complex — the interface is clean.**

---

*"Even though the characters are tiny, the world is harsh and the competition is real. Every shot matters. Every degree of angle counts."*