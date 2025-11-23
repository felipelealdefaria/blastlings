/**
 * Effects.ts - Visual Effects System
 * 
 * Handles explosions, screen shake, particles, and other juicy effects
 * that make the game feel satisfying and impactful.
 * 
 * Complexity: Medium
 */

import Phaser from 'phaser';
import { Vector } from '../types/Vector';

export class Effects {
  /**
   * Create explosion effect at a position
   * 
   * This creates a satisfying explosion with:
   * - Expanding circle animation
   * - Color transitions
   * - Screen shake
   * - Sound effect (placeholder)
   * 
   * @param scene - Phaser scene to create effect in
   * @param position - Where to create the explosion
   * @param radius - Maximum explosion radius
   * @param duration - How long the effect lasts (ms)
   */
  static createExplosion(
    scene: Phaser.Scene,
    position: Vector,
    radius: number = 60,
    duration: number = 800
  ): void {
    console.log(`💥 Creating explosion at ${position.toString()} with radius ${radius}`);
    
    // Create explosion graphics
    const explosionGraphics = scene.add.graphics();
    explosionGraphics.setPosition(position.x, position.y);
    
    // Animate the explosion expansion
    scene.tweens.add({
      targets: explosionGraphics,
      duration: duration,
      ease: 'Power2',
      
      // Custom animation function
      onUpdate: (tween: Phaser.Tweens.Tween) => {
        const progress = tween.progress;
        const currentRadius = radius * progress;
        const alpha = 1 - progress; // Fade out as it expands
        
        // Clear previous frame
        explosionGraphics.clear();
        
        // Draw explosion circle with color transition
        if (progress < 0.3) {
          // Early: Bright white flash
          explosionGraphics.fillStyle(0xffffff, alpha);
        } else if (progress < 0.6) {
          // Middle: Orange/yellow fire
          explosionGraphics.fillStyle(0xff8800, alpha);
        } else {
          // Late: Dark red smoke
          explosionGraphics.fillStyle(0x880000, alpha * 0.5);
        }
        
        explosionGraphics.fillCircle(0, 0, currentRadius);
        
        // Add some random sparks for extra effect
        if (progress < 0.4) {
          Effects.addExplosionSparks(explosionGraphics, currentRadius * 0.7, alpha);
        }
      },
      
      // Clean up when done
      onComplete: () => {
        explosionGraphics.destroy();
        console.log('💨 Explosion effect complete');
      }
    });
    
    // Trigger screen shake
    Effects.shakeScreen(scene, 200, 10);
    
    // TODO: Add explosion sound effect
    // scene.sound.play('explosion');
  }

  /**
   * Add spark effects around explosion
   * 
   * Small particles flying outward from the explosion center.
   */
  private static addExplosionSparks(
    graphics: Phaser.GameObjects.Graphics,
    radius: number,
    alpha: number
  ): void {
    graphics.lineStyle(2, 0xffaa00, alpha);
    
    // Create 8 random sparks
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + Math.random() * 0.5;
      const length = radius + Math.random() * 20;
      
      const startX = Math.cos(angle) * radius * 0.5;
      const startY = Math.sin(angle) * radius * 0.5;
      const endX = Math.cos(angle) * length;
      const endY = Math.sin(angle) * length;
      
      graphics.moveTo(startX, startY);
      graphics.lineTo(endX, endY);
    }
    
    graphics.strokePath();
  }

  /**
   * Shake the screen/camera
   * 
   * Creates impact feeling by slightly moving the camera randomly.
   * 
   * @param scene - Scene to shake
   * @param duration - How long to shake (ms)
   * @param intensity - How strong the shake is (pixels)
   */
  static shakeScreen(
    scene: Phaser.Scene,
    duration: number = 300,
    intensity: number = 10
  ): void {
    const camera = scene.cameras.main;
    
    // Store original position
    const originalX = camera.scrollX;
    const originalY = camera.scrollY;
    
    console.log(`📳 Screen shake: ${duration}ms at intensity ${intensity}`);
    
    // Create shake effect
    scene.tweens.add({
      targets: camera,
      duration: duration,
      ease: 'Power2',
      
      onUpdate: (tween: Phaser.Tweens.Tween) => {
        const progress = tween.progress;
        const currentIntensity = intensity * (1 - progress); // Fade out shake
        
        // Random shake offset
        const shakeX = (Math.random() - 0.5) * currentIntensity * 2;
        const shakeY = (Math.random() - 0.5) * currentIntensity * 2;
        
        camera.setScroll(originalX + shakeX, originalY + shakeY);
      },
      
      onComplete: () => {
        // Return to original position
        camera.setScroll(originalX, originalY);
        console.log('📳 Screen shake complete');
      }
    });
  }

  /**
   * Create damage numbers that float upward
   * 
   * Shows damage dealt or other numbers with floating text effect.
   * 
   * @param scene - Scene to create text in
   * @param position - Where to show the number
   * @param text - Text to display
   * @param color - Text color
   */
  static createFloatingText(
    scene: Phaser.Scene,
    position: Vector,
    text: string,
    color: string = '#ffaa00'
  ): void {
    const floatingText = scene.add.text(position.x, position.y, text, {
      fontSize: '20px',
      color: color,
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5);
    
    // Animate text floating upward and fading out
    scene.tweens.add({
      targets: floatingText,
      y: position.y - 50,
      alpha: 0,
      duration: 1000,
      ease: 'Power2',
      onComplete: () => {
        floatingText.destroy();
      }
    });
  }

  /**
   * Flash the screen white (for big explosions)
   * 
   * Creates a brief white flash effect for extra impact.
   */
  static flashScreen(scene: Phaser.Scene, duration: number = 100): void {
    const flash = scene.add.rectangle(
      scene.cameras.main.centerX,
      scene.cameras.main.centerY,
      scene.cameras.main.width,
      scene.cameras.main.height,
      0xffffff,
      0.8
    ).setScrollFactor(0); // Don't move with camera
    
    scene.tweens.add({
      targets: flash,
      alpha: 0,
      duration: duration,
      onComplete: () => {
        flash.destroy();
      }
    });
  }
}