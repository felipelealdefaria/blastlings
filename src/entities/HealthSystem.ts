/**
 * HealthSystem.ts - Player Health and Damage System
 * 
 * Manages player health, damage calculation, and elimination.
 * Essential for turn-based combat gameplay.
 * 
 * Complexity: Medium
 */

import Phaser from 'phaser';
import { Vector } from '../types/Vector';
import { Effects } from '../systems/Effects';

export interface HealthData {
  current: number;
  maximum: number;
  isAlive: boolean;
}

export class HealthSystem {
  private scene: Phaser.Scene;
  private healthBars: Map<string, Phaser.GameObjects.Graphics> = new Map();
  private playerHealth: Map<string, HealthData> = new Map();
  
  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }
  
  /**
   * Initialize health for a player
   */
  public initializePlayer(playerId: string, maxHealth: number = 100): void {
    this.playerHealth.set(playerId, {
      current: maxHealth,
      maximum: maxHealth,
      isAlive: true
    });
    
    console.log(`❤️ Player ${playerId} initialized with ${maxHealth} health`);
  }
  
  /**
   * Apply damage to a player
   * 
   * @param playerId - Player to damage
   * @param damage - Amount of damage
   * @param damagePosition - Position where damage occurred (for effects)
   */
  public applyDamage(playerId: string, damage: number, damagePosition?: Vector): number {
    const health = this.playerHealth.get(playerId);
    if (!health || !health.isAlive) return 0;
    
    const actualDamage = Math.min(damage, health.current);
    health.current = Math.max(0, health.current - actualDamage);
    
    // Check if player is eliminated
    if (health.current <= 0) {
      health.isAlive = false;
      this.eliminatePlayer(playerId);
    }
    
    // Show damage effects
    if (damagePosition && actualDamage > 0) {
      Effects.createFloatingText(
        this.scene, 
        damagePosition, 
        `-${Math.floor(actualDamage)}`, 
        '#ff4444'
      );
      
      // Screen shake based on damage
      if (actualDamage > 25) {
        Effects.shakeScreen(this.scene, 300, actualDamage * 0.3);
      }
    }
    
    console.log(`💔 Player ${playerId} took ${actualDamage} damage (${health.current}/${health.maximum} remaining)`);
    
    return actualDamage;
  }
  
  /**
   * Heal a player
   */
  public healPlayer(playerId: string, healAmount: number): number {
    const health = this.playerHealth.get(playerId);
    if (!health || !health.isAlive) return 0;
    
    const actualHeal = Math.min(healAmount, health.maximum - health.current);
    health.current += actualHeal;
    
    console.log(`💚 Player ${playerId} healed for ${actualHeal} (${health.current}/${health.maximum})`);
    
    return actualHeal;
  }
  
  /**
   * Calculate damage based on distance from explosion
   */
  public calculateExplosionDamage(
    playerPosition: Vector, 
    explosionPosition: Vector, 
    explosionRadius: number,
    maxDamage: number = 60
  ): number {
    const distance = Math.sqrt(
      Math.pow(playerPosition.x - explosionPosition.x, 2) + 
      Math.pow(playerPosition.y - explosionPosition.y, 2)
    );
    
    if (distance >= explosionRadius) return 0;
    
    // Damage falloff: full damage at center, zero at edge
    const damageFactor = 1 - (distance / explosionRadius);
    const damage = maxDamage * damageFactor * damageFactor; // Quadratic falloff
    
    return Math.max(0, damage);
  }
  
  /**
   * Create health bar above player
   */
  public createHealthBar(playerId: string, position: Vector): void {
    const graphics = this.scene.add.graphics();
    this.healthBars.set(playerId, graphics);
    this.updateHealthBar(playerId, position);
  }
  
  /**
   * Update health bar position and appearance
   */
  public updateHealthBar(playerId: string, position: Vector): void {
    const graphics = this.healthBars.get(playerId);
    const health = this.playerHealth.get(playerId);
    
    if (!graphics || !health) return;
    
    graphics.clear();
    
    if (!health.isAlive) return;
    
    const barWidth = 40;
    const barHeight = 6;
    const x = position.x - barWidth / 2;
    const y = position.y - 40;
    
    // Background
    graphics.fillStyle(0x000000, 0.8);
    graphics.fillRect(x - 1, y - 1, barWidth + 2, barHeight + 2);
    
    // Health bar background (red)
    graphics.fillStyle(0x660000);
    graphics.fillRect(x, y, barWidth, barHeight);
    
    // Current health (green to red gradient based on health percentage)
    const healthPercent = health.current / health.maximum;
    const currentWidth = barWidth * healthPercent;
    
    let healthColor = 0x00ff00; // Green
    if (healthPercent < 0.6) healthColor = 0xffaa00; // Orange
    if (healthPercent < 0.3) healthColor = 0xff4444; // Red
    
    graphics.fillStyle(healthColor);
    graphics.fillRect(x, y, currentWidth, barHeight);
    
    // Health text
    graphics.fillStyle(0xffffff);
    // Note: Phaser graphics doesn't support text, we'd need to use a separate text object
  }
  
  /**
   * Remove health bar
   */
  public removeHealthBar(playerId: string): void {
    const graphics = this.healthBars.get(playerId);
    if (graphics) {
      graphics.destroy();
      this.healthBars.delete(playerId);
    }
  }
  
  /**
   * Handle player elimination
   */
  private eliminatePlayer(playerId: string): void {
    console.log(`💀 Player ${playerId} eliminated!`);
    
    // Remove health bar
    this.removeHealthBar(playerId);
    
    // Could trigger elimination effects here
    // Effects.createEliminationEffect(position);
  }
  
  /**
   * Get player health data
   */
  public getPlayerHealth(playerId: string): HealthData | undefined {
    return this.playerHealth.get(playerId);
  }
  
  /**
   * Check if player is alive
   */
  public isPlayerAlive(playerId: string): boolean {
    const health = this.playerHealth.get(playerId);
    return health ? health.isAlive : false;
  }
  
  /**
   * Get all alive players
   */
  public getAlivePlayers(): string[] {
    const alivePlayers: string[] = [];
    
    for (const [playerId, health] of this.playerHealth) {
      if (health.isAlive) {
        alivePlayers.push(playerId);
      }
    }
    
    return alivePlayers;
  }
  
  /**
   * Reset all player health
   */
  public resetAllHealth(): void {
    for (const [playerId, health] of this.playerHealth) {
      health.current = health.maximum;
      health.isAlive = true;
    }
    
    console.log('🔄 All player health reset');
  }
  
  /**
   * Clean up health system
   */
  public destroy(): void {
    for (const graphics of this.healthBars.values()) {
      graphics.destroy();
    }
    this.healthBars.clear();
    this.playerHealth.clear();
  }
}