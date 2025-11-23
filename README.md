# 🐛 Mini Worms - Enhanced Edition

A comprehensive TypeScript + Phaser 3 game development course inspired by Worms and DDTank.

**🚀 NOW ENHANCED!** Complete game with 360° aiming, player movement, and advanced controls!

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 📚 Learning Progress

- [x] **Lesson 1** - Environment Setup ✅
- [x] **Lesson 2** - Game Scene + Map ✅
- [x] **Lesson 3** - Aiming System ✅
- [x] **Lesson 4** - Projectile Physics ✅
- [x] **Lesson 5** - Explosion Effect ✅
- [x] **Enhancement 1** - 360° Aiming System ✅
- [x] **Enhancement 2** - Player Movement ✅
- [x] **Enhancement 3** - Advanced Controls ✅
- [x] **Enhancement 4** - Visual Aiming Indicator ✅

## 🎯 Current Status: VERSION 2 - FULL FEATURED GAME!

You now have a complete Worms-style game with:
- **🕳️ Destructible Terrain** - Blow holes in the landscape!
- **👥 Multiplayer Turn-Based** - 2+ players take turns
- **💨 Wind System** - Environmental effects on projectiles
- **🚀 Multiple Weapons** - Grenade, Rocket, Cluster Bomb, Shotgun
- **❤️ Health System** - Damage, elimination, and health bars
- **🤖 AI Opponents** - Computer-controlled enemies
- **360° aiming system** - Aim in any direction
- **Player movement** - Strategic positioning
- **Advanced physics** - Realistic ballistics with wind
- **Spectacular effects** - Explosions, screen shake, particles

## 🎮 Complete Controls

**Movement & Aiming:**
- **A/D Keys**: Move player left/right during your turn
- **W/S Keys**: Aim up/down (360° rotation)

**Power & Weapons:**
- **Shift**: Increase shooting power
- **Ctrl**: Decrease shooting power  
- **Q/E Keys**: Switch weapons (Grenade/Rocket/Cluster/Shotgun)
- **Spacebar**: Fire projectile

**Game Features:**
- **Turn Timer**: 30 seconds per turn
- **Wind Indicator**: Shows wind direction and strength
- **Health Bars**: Above each player
- **Terrain Destruction**: Projectiles blow holes in landscape

**Visual Feedback:**
- **Yellow aiming line**: Shows exact aim direction and power
- **White trajectory preview**: Shows projectile path with wind effects
- **Real-time UI**: Turn info, angle, power, and weapon display

## 🛠️ Tech Stack

- **TypeScript** - Type-safe JavaScript
- **Phaser 3** - 2D game framework
- **Vite** - Fast build tool and dev server
- **HTML5 Canvas** - Rendering target

## 📁 Project Structure

```
mini-worms/
├── src/
│   ├── main.ts          # Game entry point
│   ├── scenes/          # Game scenes
│   ├── entities/        # Game objects (Player, Projectile)
│   ├── systems/         # Game systems (Physics)
│   └── types/          # TypeScript type definitions
├── public/assets/       # Game assets (images, sounds)
└── package.json        # Dependencies and scripts
```

## 🎮 Learning Goals Achieved

This project teaches:
- ✅ Game development fundamentals
- ✅ TypeScript in practice  
- ✅ Physics simulation (gravity, ballistic motion)
- ✅ Input handling (keyboard controls)
- ✅ Canvas rendering (Phaser 3)
- ✅ Project organization (clean architecture)
- ✅ Visual effects systems
- ✅ Real-time game loops

## 🚀 Future Lessons (Extensions)

Ready to take it further?

### Version 2 Features:
- **Destructible Terrain** - Blow holes in the landscape
- **Multiple Players** - Turn-based gameplay
- **Wind System** - Environmental effects on projectiles
- **Weapon Variety** - Different projectile types
- **Health System** - Player damage and elimination
- **AI Opponents** - Computer-controlled enemies

### Advanced Features:
- **Networked Multiplayer** - Online battles
- **Level Editor** - Create custom maps
- **Particle Systems** - Advanced visual effects
- **Sound Design** - Audio feedback and music
- **Mobile Support** - Touch controls for mobile devices

## 🎪 How to Extend

1. **Add More Weapons**: Create new projectile types in `src/entities/`
2. **Terrain Destruction**: Modify ground collision to remove terrain
3. **Multiple Players**: Add player management and turn system
4. **Power-ups**: Add collectible items that enhance abilities
5. **Campaign Mode**: Create a series of levels with objectives