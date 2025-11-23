/**
 * Player.ts - Player Character Entity
 * 
 * The main character that the player controls. In Worms-style games,
 * this would be one of the worms. For now, it's a simple sprite that
 * can aim and shoot projectiles.
 * 
 * Complexity: Medium
 */

import Phaser from 'phaser';
import { Vector } from '../types/Vector';

export class Player {
  // Visual representation
  private sprite: Phaser.GameObjects.Sprite;
  
  // Position and properties
  private position: Vector;
  public angle: number = -45; // Shooting angle in degrees (-45° = diagonal up-right)
  public power: number = 300; // Shooting power (pixels per second)
  private facingDirection: number = 1; // 1 = right, -1 = left
  private movementSpeed: number = 100; // pixels per second
  
  // Game references
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    this.position = new Vector(x, y);
    
    // Create the player sprite
    this.sprite = scene.add.sprite(x, y, 'player');
    this.sprite.setScale(2); // Make it 32x32 instead of 16x16
    
    // Add physics body for collision detection
    scene.physics.add.existing(this.sprite);
    
    // Cast to physics sprite to access body properties
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setCollideWorldBounds(true); // Can't fall off the screen
    body.setGravityY(200); // Affected by gravity
  }

  /**
   * Update player state each frame
   * 
   * Syncs position and handles movement physics.
   */
  update(): void {
    // Keep our position vector in sync with the sprite
    this.position.x = this.sprite.x;
    this.position.y = this.sprite.y;
    
    // Update sprite flip based on facing direction
    this.sprite.setFlipX(this.facingDirection === -1);
  }

  /**
   * Change the shooting angle (now 360°!)
   * 
   * @param deltaAngle - How much to change the angle by (in degrees)
   */
  adjustAngle(deltaAngle: number): void {
    this.angle += deltaAngle;
    
    // Wrap angle between -180 and 180 degrees for full 360° rotation
    while (this.angle > 180) this.angle -= 360;
    while (this.angle <= -180) this.angle += 360;
    
    console.log(`🎯 Angle: ${this.angle.toFixed(1)}° (${this.getAngleDescription()})`);
  }

  /**
   * Change the shooting power
   * 
   * @param deltaPower - How much to change the power by
   */
  adjustPower(deltaPower: number): void {
    this.power += deltaPower;
    
    // Keep power between 100 and 800 pixels per second
    this.power = Math.max(100, Math.min(800, this.power));
    
    console.log(`💪 Power: ${this.power.toFixed(0)}`);
  }

  /**
   * Move player left or right
   * 
   * @param direction - Movement direction (-1 = left, 1 = right)
   * @param deltaTime - Time since last frame (seconds)
   */
  move(direction: number, deltaTime: number): void {
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    
    // Set horizontal velocity
    const velocity = direction * this.movementSpeed;
    body.setVelocityX(velocity);
    
    // Update facing direction
    if (direction !== 0) {
      this.facingDirection = Math.sign(direction);
    }
    
    console.log(`🚶 Moving ${direction > 0 ? 'right' : 'left'} at ${Math.abs(velocity)} px/s`);
  }
  
  /**
   * Stop player movement
   */
  stopMovement(): void {
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(0);
  }
  
  /**
   * Get the shooting direction as a vector
   * 
   * This converts our angle and power into a velocity vector
   * that a projectile can use for movement.
   */
  getShootingVector(): Vector {
    return Vector.fromAngle(this.angle, this.power);
  }
  
  /**
   * Get a human-readable description of the current angle
   */
  private getAngleDescription(): string {
    const absAngle = Math.abs(this.angle);
    
    if (absAngle < 15) return 'horizontal';
    if (absAngle < 45) return this.angle < 0 ? 'up-right' : 'down-right';
    if (absAngle < 90) return this.angle < 0 ? 'up' : 'down';
    if (absAngle < 135) return this.angle < 0 ? 'up-left' : 'down-left';
    return 'backward';
  }

  /**
   * Get current position
   */
  getPosition(): Vector {
    return this.position.copy();
  }

  /**
   * Get current sprite (useful for collision detection)
   */
  getSprite(): Phaser.GameObjects.Sprite {
    return this.sprite;
  }
  
  /**
   * Get facing direction
   */
  getFacingDirection(): number {
    return this.facingDirection;
  }
  
  /**
   * Get shooting start position (adjusted for facing direction and angle)
   */
  getShootingStartPosition(): Vector {
    const offset = 35; // Increased distance from player center
    const angleRad = (this.angle * Math.PI) / 180;
    
    return new Vector(
      this.position.x + Math.cos(angleRad) * offset,
      this.position.y + Math.sin(angleRad) * offset - 10 // Start slightly above player
    );
  }
}