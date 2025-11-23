/**
 * AimingIndicator.ts - Visual Aiming System
 * 
 * Shows a line or arrow indicating where the player is aiming.
 * With 360° aiming, this becomes much more important for gameplay!
 * 
 * Complexity: Medium
 */

import Phaser from 'phaser';
import { Vector } from '../types/Vector';
import { Player } from './Player';

export class AimingIndicator {
  private graphics: Phaser.GameObjects.Graphics;
  private scene: Phaser.Scene;
  private player: Player;
  
  constructor(scene: Phaser.Scene, player: Player) {
    this.scene = scene;
    this.player = player;
    this.graphics = scene.add.graphics();
  }

  /**
   * Update and draw the aiming indicator
   * 
   * Shows a line from the player indicating aim direction and power.
   */
  update(): void {
    this.graphics.clear();
    
    const playerPos = this.player.getPosition();
    const angle = this.player.angle;
    const power = this.player.power;
    
    // Calculate indicator length based on power (20-60 pixels)
    const baseLength = 30;
    const powerLength = (power / 800) * 30; // Scale with max power
    const totalLength = baseLength + powerLength;
    
    // Calculate end position
    const angleRad = (angle * Math.PI) / 180;
    const endX = playerPos.x + Math.cos(angleRad) * totalLength;
    const endY = playerPos.y + Math.sin(angleRad) * totalLength;
    
    // Draw main aiming line
    this.graphics.lineStyle(3, 0xFFFF00, 0.8); // Bright yellow
    this.graphics.moveTo(playerPos.x, playerPos.y);
    this.graphics.lineTo(endX, endY);
    this.graphics.strokePath();
    
    // Draw power indicator (thicker line at the end)
    const powerStartX = playerPos.x + Math.cos(angleRad) * baseLength;
    const powerStartY = playerPos.y + Math.sin(angleRad) * baseLength;
    
    this.graphics.lineStyle(5, 0xFF4444, 0.9); // Red for power
    this.graphics.moveTo(powerStartX, powerStartY);
    this.graphics.lineTo(endX, endY);
    this.graphics.strokePath();
    
    // Draw arrowhead
    this.drawArrowhead(endX, endY, angleRad);
    
    // Draw small circle at player center
    this.graphics.fillStyle(0xFFFF00, 0.6);
    this.graphics.fillCircle(playerPos.x, playerPos.y, 4);
  }
  
  /**
   * Draw arrowhead at the end of the aiming line
   */
  private drawArrowhead(x: number, y: number, angleRad: number): void {
    const arrowSize = 8;
    const arrowAngle = Math.PI / 6; // 30 degrees
    
    // Calculate arrowhead points
    const leftX = x + Math.cos(angleRad + Math.PI - arrowAngle) * arrowSize;
    const leftY = y + Math.sin(angleRad + Math.PI - arrowAngle) * arrowSize;
    const rightX = x + Math.cos(angleRad + Math.PI + arrowAngle) * arrowSize;
    const rightY = y + Math.sin(angleRad + Math.PI + arrowAngle) * arrowSize;
    
    // Draw arrowhead
    this.graphics.fillStyle(0xFFFF00, 0.9);
    this.graphics.fillTriangle(x, y, leftX, leftY, rightX, rightY);
  }
  
  /**
   * Change which player this indicator follows
   */
  setPlayer(player: Player): void {
    this.player = player;
  }
  
  /**
   * Hide the aiming indicator
   */
  hide(): void {
    this.graphics.clear();
  }
  
  /**
   * Clean up the indicator
   */
  destroy(): void {
    this.graphics.destroy();
  }
}