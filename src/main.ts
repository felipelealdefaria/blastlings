/**
 * Main.ts - Game Entry Point
 * 
 * This file initializes our Phaser 3 game and sets up the basic configuration.
 * We'll keep it simple for learning purposes.
 * 
 * Complexity: Easy
 */

import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';

/**
 * Game Configuration
 * 
 * Key settings for our pixel-art game:
 * - 800x600 resolution (classic game size)
 * - WebGL renderer for better performance
 * - Pixel-perfect scaling
 * - Physics system for projectile movement
 */
const gameConfig: Phaser.Types.Core.GameConfig = {
  // Basic setup
  type: Phaser.AUTO, // Let Phaser choose the best renderer
  width: 1200,
  height: 800,
  parent: 'game', // HTML element ID where the canvas will be placed
  
  // Visual settings for pixel art
  pixelArt: true, // Ensures crisp pixel rendering
  antialias: false, // Keeps pixels sharp
  roundPixels: true, // Prevents sub-pixel positioning
  
  // Background color (Pebblia's tinted yellow sky)
  backgroundColor: '#D4B896', // Desert sky with dust atmosphere
  
  // Physics configuration
  physics: {
    default: 'arcade', // Simple physics system, perfect for learning
    arcade: {
      gravity: { x: 0, y: 300 }, // Gravity pulls down at 300 pixels/second²
      debug: false // Set to true to see collision boxes
    }
  },
  
  // Game scenes (we'll start with just one)
  scene: [GameScene]
};

/**
 * Initialize the game
 * 
 * This creates the Phaser game instance and starts everything.
 * The game will automatically load the first scene (GameScene).
 */
const game = new Phaser.Game(gameConfig);

/**
 * Development helpers
 * 
 * In learning mode, we expose the game instance globally
 * so we can inspect it from the browser console.
 */
if (import.meta.env.DEV) {
  // @ts-ignore - Global assignment for debugging
  window.game = game;
  console.log('🎮 Mini Worms loaded! Game instance available as window.game');
}