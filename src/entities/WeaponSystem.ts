/**
 * WeaponSystem.ts - Multiple Weapon Types
 * 
 * Different projectiles with unique properties, damage, and effects.
 * Adds strategic depth to the gameplay!
 * 
 * Complexity: Medium
 */

import Phaser from 'phaser';
import { Vector } from '../types/Vector';
import { Projectile } from './Projectile';

export enum WeaponType {
  GRENADE = 'grenade',
  ROCKET = 'rocket',
  CLUSTER_BOMB = 'cluster',
  SHOTGUN = 'shotgun'
}

export interface WeaponConfig {
  name: string;
  damage: number;
  explosionRadius: number;
  velocity: number;
  sprite: string;
  color: number;
  special?: string;
}

export class WeaponSystem {
  private scene: Phaser.Scene;
  private weapons: Map<WeaponType, WeaponConfig> = new Map();
  private currentWeapon: WeaponType = WeaponType.GRENADE;
  
  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.initializeWeapons();
    this.createWeaponSprites();
  }
  
  /**
   * Initialize all weapon types
   */
  private initializeWeapons(): void {
    this.weapons.set(WeaponType.GRENADE, {
      name: 'FRAG',
      damage: 60,
      explosionRadius: 60,
      velocity: 1.0,
      sprite: 'grenade',
      color: 0xCC6644,
      special: 'Standard impact ordnance'
    });
    
    this.weapons.set(WeaponType.ROCKET, {
      name: 'MISSILE',
      damage: 80,
      explosionRadius: 80,
      velocity: 1.5,
      sprite: 'rocket',
      color: 0xFF6644,
      special: 'Heavy impact warhead'
    });
    
    this.weapons.set(WeaponType.CLUSTER_BOMB, {
      name: 'CLUSTER',
      damage: 40,
      explosionRadius: 40,
      velocity: 0.8,
      sprite: 'cluster',
      color: 0xFFAA44,
      special: 'Area denial payload'
    });
    
    this.weapons.set(WeaponType.SHOTGUN, {
      name: 'SCATTER',
      damage: 30,
      explosionRadius: 20,
      velocity: 2.0,
      sprite: 'pellet',
      color: 0xAA7744,
      special: 'Multi-projectile burst'
    });
  }
  
  /**
   * Create weapon sprites
   */
  private createWeaponSprites(): void {
    // Grenade (green circle)
    const grenadeGraphics = this.scene.add.graphics();
    grenadeGraphics.fillStyle(0x00AA00);
    grenadeGraphics.fillCircle(4, 4, 4);
    grenadeGraphics.generateTexture('grenade', 8, 8);
    grenadeGraphics.destroy();
    
    // Rocket (red elongated shape)
    const rocketGraphics = this.scene.add.graphics();
    rocketGraphics.fillStyle(0xFF4444);
    rocketGraphics.fillRect(0, 2, 12, 4);
    rocketGraphics.fillTriangle(12, 0, 12, 8, 16, 4);
    rocketGraphics.generateTexture('rocket', 16, 8);
    rocketGraphics.destroy();
    
    // Cluster bomb (orange square)
    const clusterGraphics = this.scene.add.graphics();
    clusterGraphics.fillStyle(0xFFAA00);
    clusterGraphics.fillRect(0, 0, 8, 8);
    clusterGraphics.generateTexture('cluster', 8, 8);
    clusterGraphics.destroy();
    
    // Pellet (small gray circle)
    const pelletGraphics = this.scene.add.graphics();
    pelletGraphics.fillStyle(0x888888);
    pelletGraphics.fillCircle(2, 2, 2);
    pelletGraphics.generateTexture('pellet', 4, 4);
    pelletGraphics.destroy();
    
    console.log('🎨 Weapon sprites created!');
  }
  
  /**
   * Get current weapon configuration
   */
  public getCurrentWeapon(): WeaponConfig {
    return this.weapons.get(this.currentWeapon)!;
  }
  
  /**
   * Get current weapon type
   */
  public getCurrentWeaponType(): WeaponType {
    return this.currentWeapon;
  }
  
  /**
   * Switch to next weapon
   */
  public nextWeapon(): WeaponType {
    const weaponTypes = Array.from(this.weapons.keys());
    const currentIndex = weaponTypes.indexOf(this.currentWeapon);
    const nextIndex = (currentIndex + 1) % weaponTypes.length;
    
    this.currentWeapon = weaponTypes[nextIndex];
    
    console.log(`🔧 Switched to ${this.getCurrentWeapon().name}`);
    
    return this.currentWeapon;
  }
  
  /**
   * Switch to previous weapon
   */
  public previousWeapon(): WeaponType {
    const weaponTypes = Array.from(this.weapons.keys());
    const currentIndex = weaponTypes.indexOf(this.currentWeapon);
    const prevIndex = currentIndex === 0 ? weaponTypes.length - 1 : currentIndex - 1;
    
    this.currentWeapon = weaponTypes[prevIndex];
    
    console.log(`🔧 Switched to ${this.getCurrentWeapon().name}`);
    
    return this.currentWeapon;
  }
  
  /**
   * Set specific weapon
   */
  public setWeapon(weaponType: WeaponType): void {
    if (this.weapons.has(weaponType)) {
      this.currentWeapon = weaponType;
      console.log(`🔧 Equipped ${this.getCurrentWeapon().name}`);
    }
  }
  
  /**
   * Get all available weapons
   */
  public getAllWeapons(): Map<WeaponType, WeaponConfig> {
    return this.weapons;
  }
  
  /**
   * Create projectiles based on weapon type
   * 
   * @param scene - Game scene
   * @param startPos - Starting position
   * @param velocity - Base velocity
   * @param terrainManager - For terrain destruction
   * @param gameManager - For game state
   */
  public createProjectiles(
    scene: Phaser.Scene,
    startPos: Vector,
    velocity: Vector,
    terrainManager?: any,
    gameManager?: any
  ): Projectile[] {
    const weapon = this.getCurrentWeapon();
    const adjustedVelocity = velocity.multiply(weapon.velocity);
    
    switch (this.currentWeapon) {
      case WeaponType.SHOTGUN:
        return this.createShotgunPellets(scene, startPos, adjustedVelocity, terrainManager, gameManager);
      
      default:
        // Standard single projectile
        const projectile = new Projectile(
          scene,
          startPos.x,
          startPos.y,
          adjustedVelocity,
          terrainManager,
          gameManager
        );
        
        // Override explosion properties
        projectile.setExplosionProperties(weapon.explosionRadius, weapon.damage);
        
        return [projectile];
    }
  }
  
  /**
   * Create multiple pellets for shotgun
   */
  private createShotgunPellets(
    scene: Phaser.Scene,
    startPos: Vector,
    baseVelocity: Vector,
    terrainManager?: any,
    gameManager?: any
  ): Projectile[] {
    const pellets: Projectile[] = [];
    const pelletCount = 5;
    const spreadAngle = 30; // degrees
    
    for (let i = 0; i < pelletCount; i++) {
      // Calculate spread
      const angleOffset = (i - (pelletCount - 1) / 2) * (spreadAngle / (pelletCount - 1));
      const baseAngle = Math.atan2(baseVelocity.y, baseVelocity.x) * (180 / Math.PI);
      const pelletAngle = baseAngle + angleOffset;
      
      // Convert back to velocity
      const pelletVelocity = Vector.fromAngle(pelletAngle, baseVelocity.length());
      
      const pellet = new Projectile(
        scene,
        startPos.x + Math.random() * 4 - 2, // Small random offset
        startPos.y + Math.random() * 4 - 2,
        pelletVelocity,
        terrainManager,
        gameManager
      );
      
      // Set pellet properties
      pellet.setExplosionProperties(20, 30); // Small explosions
      
      pellets.push(pellet);
    }
    
    return pellets;
  }
  
  /**
   * Get weapon info for UI display
   */
  public getWeaponDisplayInfo(): string {
    const weapon = this.getCurrentWeapon();
    return `${weapon.name} (${weapon.damage} dmg)`;
  }
  
  /**
   * Clean up weapon system
   */
  public destroy(): void {
    this.weapons.clear();
  }
}