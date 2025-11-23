/**
 * TerrainManager.ts - Destructible Terrain System
 * 
 * Manages a pixel-based terrain that can be destroyed by explosions.
 * This is the core of Worms-style gameplay - blowing holes in the landscape!
 * 
 * Complexity: Advanced
 */

import Phaser from 'phaser';
import { Vector } from '../types/Vector';

export class TerrainManager {
  private scene: Phaser.Scene;
  private terrainCanvas: HTMLCanvasElement;
  private terrainContext: CanvasRenderingContext2D;
  private terrainTexture: Phaser.Textures.CanvasTexture;
  private terrainSprite: Phaser.GameObjects.Image;
  private physicsBody: Phaser.Physics.Arcade.StaticGroup;
  
  // Terrain properties
  private width: number;
  private height: number;
  private groundHeight: number;
  
  constructor(scene: Phaser.Scene, width: number, height: number) {
    this.scene = scene;
    this.width = width;
    this.height = height;
    this.groundHeight = 150; // Height of the ground from bottom
    
    this.createTerrain();
    this.setupPhysics();
  }
  
  /**
   * Create the initial terrain
   */
  private createTerrain(): void {
    // Create canvas for terrain
    this.terrainCanvas = document.createElement('canvas');
    this.terrainCanvas.width = this.width;
    this.terrainCanvas.height = this.height;
    this.terrainContext = this.terrainCanvas.getContext('2d')!;
    
    // Generate initial terrain shape
    this.generateTerrain();
    
    // Create Phaser texture from canvas
    this.terrainTexture = this.scene.textures.addCanvas('terrain', this.terrainCanvas);
    
    // Create sprite to display terrain
    this.terrainSprite = this.scene.add.image(0, 0, 'terrain');
    this.terrainSprite.setOrigin(0, 0);
    this.terrainSprite.setDepth(-1); // Behind everything else
    
    console.log('🌍 Destructible terrain created!');
  }
  
  /**
   * Generate initial Pebblia desert terrain with cracked stone and dust
   */
  private generateTerrain(): void {
    // Clear canvas
    this.terrainContext.clearRect(0, 0, this.width, this.height);
    
    // Create desert gradient for terrain
    const gradient = this.terrainContext.createLinearGradient(0, this.height - this.groundHeight, 0, this.height);
    gradient.addColorStop(0, '#D4A574'); // Light desert stone
    gradient.addColorStop(0.3, '#B8935C'); // Medium desert
    gradient.addColorStop(0.7, '#8B6914'); // Dark desert brown
    gradient.addColorStop(1, '#5D4A0F'); // Deep desert
    
    this.terrainContext.fillStyle = gradient;
    
    // Generate wavy ground surface
    this.terrainContext.beginPath();
    this.terrainContext.moveTo(0, this.height);
    
    // Create ground line with some variation
    const groundY = this.height - this.groundHeight;
    for (let x = 0; x <= this.width; x += 10) {
      // Add some noise for natural terrain
      const noise = Math.sin(x * 0.01) * 20 + Math.sin(x * 0.003) * 40;
      const y = groundY + noise;
      this.terrainContext.lineTo(x, y);
    }
    
    // Complete the shape
    this.terrainContext.lineTo(this.width, this.height);
    this.terrainContext.lineTo(0, this.height);
    this.terrainContext.closePath();
    this.terrainContext.fill();
    
    // Add some surface details
    this.addTerrainDetails();
  }
  
  /**
   * Add desert details: crystal fragments and ancient ruins
   */
  private addTerrainDetails(): void {
    // Add crystal fragments scattered on surface
    this.terrainContext.fillStyle = '#88DDDD'; // Cyan crystal fragments
    for (let x = 0; x < this.width; x += Math.random() * 80 + 40) {
      const groundY = this.getGroundHeightAt(x);
      if (groundY < this.height - 10) {
        // Draw crystal shards
        const size = Math.random() * 3 + 1;
        this.terrainContext.fillRect(x, groundY - size, size, size * 2);
      }
    }
    
    // Add ancient metal debris and ruins
    this.terrainContext.fillStyle = '#AA7744'; // Rusty metal
    for (let i = 0; i < 15; i++) {
      const x = Math.random() * this.width;
      const y = this.getGroundHeightAt(x);
      const width = Math.random() * 6 + 3;
      const height = Math.random() * 4 + 2;
      this.terrainContext.fillRect(x, y - height, width, height);
    }
    
    // Add weathered stone formations
    this.terrainContext.fillStyle = '#D4A574'; // Light desert stone
    for (let i = 0; i < 8; i++) {
      const x = Math.random() * this.width;
      const y = this.getGroundHeightAt(x);
      const size = Math.random() * 10 + 5;
      this.terrainContext.fillRect(x, y - size, size, size);
    }
  }
  
  /**
   * Setup physics for terrain collision
   */
  private setupPhysics(): void {
    this.physicsBody = this.scene.physics.add.staticGroup();
    this.updatePhysicsBody();
  }
  
  /**
   * Update physics body to match current terrain
   */
  private updatePhysicsBody(): void {
    // Clear existing physics bodies
    this.physicsBody.clear(true, true);
    
    // Sample terrain at intervals to create physics rectangles
    const sampleWidth = 20;
    for (let x = 0; x < this.width; x += sampleWidth) {
      const groundY = this.getGroundHeightAt(x);
      const terrainHeight = this.height - groundY;
      
      if (terrainHeight > 0) {
        // Create invisible rectangle for collision
        const rect = this.scene.add.rectangle(
          x + sampleWidth / 2,
          groundY + terrainHeight / 2,
          sampleWidth,
          terrainHeight,
          0x000000,
          0 // Invisible
        );
        
        this.physicsBody.add(rect);
      }
    }
  }
  
  /**
   * Get ground height at specific X coordinate
   */
  public getGroundHeightAt(x: number): number {
    if (x < 0 || x >= this.width) return this.height;
    
    // Sample pixels from top to bottom to find ground
    const imageData = this.terrainContext.getImageData(x, 0, 1, this.height);
    const pixels = imageData.data;
    
    for (let y = 0; y < this.height; y++) {
      const index = y * 4; // RGBA
      const alpha = pixels[index + 3];
      
      if (alpha > 0) {
        return y;
      }
    }
    
    return this.height; // No ground found (shouldn't happen)
  }
  
  /**
   * Destroy terrain at a position with given radius
   * 
   * This is the money shot - blowing holes in the landscape!
   */
  public destroyTerrain(position: Vector, radius: number): void {
    console.log(`💥 Destroying terrain at ${position.toString()} with radius ${radius}`);
    
    // Use composite operation to "erase" terrain
    this.terrainContext.save();
    this.terrainContext.globalCompositeOperation = 'destination-out';
    this.terrainContext.fillStyle = 'black';
    this.terrainContext.beginPath();
    this.terrainContext.arc(position.x, position.y, radius, 0, Math.PI * 2);
    this.terrainContext.fill();
    this.terrainContext.restore();
    
    // Update the texture
    this.terrainTexture.refresh();
    
    // Update physics to match new terrain
    this.updatePhysicsBody();
    
    console.log('🕳️ Terrain hole created!');
  }
  
  /**
   * Check if a point is inside solid terrain
   */
  public isPointInTerrain(position: Vector): boolean {
    if (position.x < 0 || position.x >= this.width || 
        position.y < 0 || position.y >= this.height) {
      return false;
    }
    
    // Get the terrain surface height at this X position
    const surfaceY = this.getGroundHeightAt(position.x);
    
    // Projectile hits terrain if it's at or below the surface
    return position.y >= surfaceY;
  }
  
  /**
   * Get physics group for collision detection
   */
  public getPhysicsBody(): Phaser.Physics.Arcade.StaticGroup {
    return this.physicsBody;
  }
  
  /**
   * Clean up terrain resources
   */
  public destroy(): void {
    this.physicsBody.clear(true, true);
    this.terrainSprite.destroy();
    this.scene.textures.remove('terrain');
  }
}