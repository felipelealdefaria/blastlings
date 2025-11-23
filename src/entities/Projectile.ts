/**
 * Projectile.ts - Projectile Entity
 * 
 * A projectile (bullet, shell, grenade) that follows ballistic physics.
 * This is the core of Worms-style gameplay - realistic projectile movement!
 * 
 * Physics concepts implemented:
 * - Initial velocity (speed + direction)
 * - Gravity acceleration
 * - Position integration over time
 * - Ground collision detection
 * 
 * Complexity: Advanced
 */

import Phaser from 'phaser';
import { Vector } from '../types/Vector';
import { Physics } from '../systems/Physics';
import { Effects } from '../systems/Effects';
import { TerrainManager } from '../systems/TerrainManager';
import { GameManager } from '../systems/GameManager';

export class Projectile {
  // Visual representation
  private sprite: Phaser.GameObjects.Sprite;
  
  // Physics properties
  private position: Vector;
  private velocity: Vector;
  private gravity: number = 300; // pixels/second² (gravity acceleration)
  
  // Game state
  private isActive: boolean = true;
  private scene: Phaser.Scene;
  private terrainManager?: TerrainManager;
  private gameManager?: GameManager;
  
  // Projectile properties
  private explosionRadius: number = 60;
  private explosionDamage: number = 60;
  private safetyTimer: number = 0.5; // 0.5 seconds before collision detection starts

  constructor(
    scene: Phaser.Scene, 
    startX: number, 
    startY: number, 
    initialVelocity: Vector,
    terrainManager?: TerrainManager,
    gameManager?: GameManager
  ) {
    this.scene = scene;
    this.position = new Vector(startX, startY);
    this.velocity = initialVelocity.copy(); // Copy to avoid reference issues
    this.terrainManager = terrainManager;
    this.gameManager = gameManager;
    
    // Create visual sprite
    this.sprite = scene.add.sprite(startX, startY, 'projectile');
    this.sprite.setScale(1.5); // Make it a bit bigger
    
    console.log(`🚀 Projectile created at ${this.position.toString()} with velocity ${this.velocity.toString()}`);
  }

  /**
   * Update projectile physics each frame
   * 
   * Enhanced with wind effects and terrain collision!
   * 1. Apply gravity and wind to velocity
   * 2. Apply velocity to position
   * 3. Check for terrain and ground collisions
   * 
   * @param deltaTime - Time since last frame (in seconds)
   */
  update(deltaTime: number): void {
    if (!this.isActive) return;
    
    // 1. Update safety timer
    this.safetyTimer -= deltaTime;
    
    // 2. Apply gravity and wind to velocity
    const windForce = this.gameManager?.getWindForce() || new Vector(0, 0);
    this.velocity = Physics.applyForces(this.velocity, this.gravity, windForce, deltaTime);
    
    // 3. Apply velocity to position
    this.position = Physics.updatePosition(this.position, this.velocity, deltaTime);
    
    // 4. Update sprite position to match physics position
    this.sprite.setPosition(this.position.x, this.position.y);
    
    // 5. Check for collisions (only after safety timer expires)
    if (this.safetyTimer <= 0) {
      this.checkCollisions();
    }
    
    // 6. Check if projectile went off-screen
    this.checkBounds();
  }

  /**
   * Check for collisions with terrain, ground, and other objects
   * 
   * Enhanced collision detection with destructible terrain!
   */
  private checkCollisions(): void {
    // Check terrain collision first (more precise)
    if (this.terrainManager?.isPointInTerrain(this.position)) {
      console.log(`🎯 Projectile hit terrain at ${this.position.toString()}`);
      this.hitTerrain();
      return;
    }
    
    // Fallback: check simple ground collision (updated for 800px height)
    const groundLevel = 700; // Updated from 500 to 700 for bigger screen
    if (Physics.isHittingGround(this.position, groundLevel)) {
      console.log(`🎯 Projectile hit ground level at ${this.position.toString()}`);
      this.hitGround();
    }
  }

  /**
   * Handle projectile hitting terrain
   */
  private hitTerrain(): void {
    if (!this.isActive) return;
    
    console.log(`💥 Projectile hit terrain at ${this.position.toString()}!`);
    
    this.isActive = false;
    this.explode();
  }
  
  /**
   * Handle projectile hitting the ground (fallback)
   */
  private hitGround(): void {
    if (!this.isActive) return;
    
    console.log(`💥 Projectile hit ground at ${this.position.toString()}!`);
    
    this.isActive = false;
    this.sprite.setPosition(this.position.x, 500);
    this.explode();
  }

  /**
   * Check if projectile went off-screen
   * 
   * Clean up projectiles that flew too far away.
   */
  private checkBounds(): void {
    const maxX = 1300; // Updated for 1200px screen width
    const maxY = 850;  // Updated for 800px screen height
    
    if (this.position.x < -100 || this.position.x > maxX || this.position.y > maxY) {
      console.log(`🌌 Projectile went off-screen at ${this.position.toString()}`);
      this.destroy();
    }
  }

  /**
   * Create explosion effect with terrain destruction and damage
   */
  private explode(): void {
    console.log(`💥 BOOM! Explosion at ${this.position.toString()}`);
    
    // Destroy terrain if terrain manager is available
    if (this.terrainManager) {
      this.terrainManager.destroyTerrain(this.position, this.explosionRadius);
    }
    
    // Notify game manager of explosion for damage calculation
    if (this.gameManager) {
      this.gameManager.handleExplosion(this.position, this.explosionRadius, this.explosionDamage);
    }
    
    // Create awesome explosion effects
    Effects.createExplosion(this.scene, this.position, this.explosionRadius + 20, 1000);
    Effects.createFloatingText(this.scene, this.position, 'BOOM!', '#ff6600');
    Effects.flashScreen(this.scene, 150);
    
    // Wait for explosion animation, then clean up
    this.scene.time.delayedCall(1200, () => {
      this.destroy();
    });
  }

  /**
   * Remove projectile from the game
   * 
   * Clean up sprite and mark for garbage collection.
   */
  destroy(): void {
    if (this.sprite) {
      this.sprite.destroy();
    }
    this.isActive = false;
    
    console.log('🗑️ Projectile cleaned up');
  }

  /**
   * Check if projectile is still active
   */
  isAlive(): boolean {
    return this.isActive;
  }

  /**
   * Get current position (useful for camera tracking)
   */
  getPosition(): Vector {
    return this.position.copy();
  }

  /**
   * Get current velocity (useful for debugging)
   */
  getVelocity(): Vector {
    return this.velocity.copy();
  }
  
  /**
   * Set explosion properties for different weapon types
   */
  public setExplosionProperties(radius: number, damage: number): void {
    this.explosionRadius = radius;
    this.explosionDamage = damage;
  }
}