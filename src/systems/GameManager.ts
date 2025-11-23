/**
 * GameManager.ts - Turn-based Game Management
 * 
 * Manages multiple players, turns, win conditions, and game state.
 * The brain of our turn-based Worms gameplay.
 * 
 * Complexity: Advanced
 */

import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { HealthSystem } from '../entities/HealthSystem';
import { TerrainManager } from './TerrainManager';
import { Vector } from '../types/Vector';

export interface GamePlayer {
  id: string;
  name: string;
  player: Player;
  isAI: boolean;
  team: number;
  color: number;
  isActive: boolean;
}

export enum GameState {
  WAITING_FOR_PLAYERS,
  PLAYER_TURN,
  PROJECTILE_FLYING,
  EXPLOSION,
  TURN_ENDING,
  GAME_OVER
}

export class GameManager {
  private scene: Phaser.Scene;
  private healthSystem: HealthSystem;
  private terrainManager: TerrainManager;
  
  // Game state
  private gameState: GameState = GameState.WAITING_FOR_PLAYERS;
  private players: GamePlayer[] = [];
  private currentPlayerIndex: number = 0;
  private turnNumber: number = 1;
  private maxTurns: number = 50; // Game ends after this many turns
  
  // Turn management
  private turnTimer: number = 30; // Seconds per turn
  private currentTurnTime: number = 0;
  private turnTimerText?: Phaser.GameObjects.Text;
  
  // Wind system
  private windForce: Vector = new Vector(0, 0);
  private windIndicator?: Phaser.GameObjects.Graphics;
  
  constructor(scene: Phaser.Scene, terrainManager: TerrainManager) {
    this.scene = scene;
    this.terrainManager = terrainManager;
    this.healthSystem = new HealthSystem(scene);
    
    this.setupUI();
    this.generateWind();
  }
  
  /**
   * Add a player to the game
   */
  public addPlayer(name: string, position: Vector, isAI: boolean = false, team: number = 0): GamePlayer {
    const playerId = `player_${this.players.length}`;
    const colors = [0x00ff00, 0xff0000, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff];
    const color = colors[this.players.length % colors.length];
    
    const player = new Player(this.scene, position.x, position.y);
    
    const gamePlayer: GamePlayer = {
      id: playerId,
      name: name,
      player: player,
      isAI: isAI,
      team: team,
      color: color,
      isActive: true
    };
    
    this.players.push(gamePlayer);
    this.healthSystem.initializePlayer(playerId, 100);
    this.healthSystem.createHealthBar(playerId, position);
    
    console.log(`👤 Player ${name} (${playerId}) added to game${isAI ? ' (AI)' : ''}`);
    
    return gamePlayer;
  }
  
  /**
   * Start the game with current players
   */
  public startGame(): void {
    if (this.players.length < 2) {
      console.log('❌ Need at least 2 players to start game');
      return;
    }
    
    this.gameState = GameState.PLAYER_TURN;
    this.currentPlayerIndex = 0;
    this.turnNumber = 1;
    
    this.startPlayerTurn();
    
    console.log('🎮 Game started!');
  }
  
  /**
   * Start a player's turn
   */
  private startPlayerTurn(): void {
    const currentPlayer = this.getCurrentPlayer();
    if (!currentPlayer) {
      this.endGame();
      return;
    }
    
    this.gameState = GameState.PLAYER_TURN;
    this.currentTurnTime = this.turnTimer;
    
    console.log(`🎯 ${currentPlayer.name}'s turn (Turn ${this.turnNumber})`);
    
    // Enable controls for current player
    this.setPlayerControlsEnabled(currentPlayer.id, true);
    
    // Update UI
    this.updateTurnUI();
    
    // If AI player, start AI logic
    if (currentPlayer.isAI) {
      this.handleAITurn(currentPlayer);
    }
  }
  
  /**
   * Handle AI player turn (basic AI)
   */
  private handleAITurn(aiPlayer: GamePlayer): void {
    // Simple AI: aim at nearest enemy and shoot
    this.scene.time.delayedCall(1000, () => {
      const target = this.findNearestEnemy(aiPlayer);
      if (target) {
        this.aiAimAndShoot(aiPlayer, target);
      }
    });
  }
  
  /**
   * Basic AI aiming and shooting
   */
  private aiAimAndShoot(aiPlayer: GamePlayer, target: GamePlayer): void {
    const aiPos = aiPlayer.player.getPosition();
    const targetPos = target.player.getPosition();
    
    // Calculate rough angle to target
    const deltaX = targetPos.x - aiPos.x;
    const deltaY = targetPos.y - aiPos.y;
    const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
    
    // Add some randomness for difficulty
    const randomOffset = (Math.random() - 0.5) * 30; // ±15 degrees
    const finalAngle = angle + randomOffset;
    
    // Set angle and power
    aiPlayer.player.angle = finalAngle;
    aiPlayer.player.power = Math.random() * 300 + 400; // Random power 400-700
    
    // Shoot after a delay
    this.scene.time.delayedCall(1500, () => {
      this.handlePlayerShoot(aiPlayer);
    });
  }
  
  /**
   * Find nearest enemy for AI targeting
   */
  private findNearestEnemy(player: GamePlayer): GamePlayer | null {
    let nearest: GamePlayer | null = null;
    let nearestDistance = Infinity;
    
    const playerPos = player.player.getPosition();
    
    for (const other of this.players) {
      if (other.id === player.id || !other.isActive || other.team === player.team) {
        continue;
      }
      
      const otherPos = other.player.getPosition();
      const distance = Math.sqrt(
        Math.pow(playerPos.x - otherPos.x, 2) + 
        Math.pow(playerPos.y - otherPos.y, 2)
      );
      
      if (distance < nearestDistance) {
        nearest = other;
        nearestDistance = distance;
      }
    }
    
    return nearest;
  }
  
  /**
   * Handle when a player shoots
   */
  public handlePlayerShoot(player: GamePlayer): void {
    if (this.gameState !== GameState.PLAYER_TURN || this.getCurrentPlayer()?.id !== player.id) {
      return;
    }
    
    this.gameState = GameState.PROJECTILE_FLYING;
    this.setPlayerControlsEnabled(player.id, false);
    
    console.log(`🚀 ${player.name} fired!`);
  }
  
  /**
   * Handle projectile explosion
   */
  public handleExplosion(position: Vector, radius: number, damage: number): void {
    this.gameState = GameState.EXPLOSION;
    
    // Destroy terrain
    this.terrainManager.destroyTerrain(position, radius);
    
    // Check damage to all players
    for (const player of this.players) {
      if (!player.isActive) continue;
      
      const playerPos = player.player.getPosition();
      const explosionDamage = this.healthSystem.calculateExplosionDamage(
        playerPos, position, radius, damage
      );
      
      if (explosionDamage > 0) {
        this.healthSystem.applyDamage(player.id, explosionDamage, playerPos);
        this.healthSystem.updateHealthBar(player.id, playerPos);
        
        // Check if player was eliminated
        if (!this.healthSystem.isPlayerAlive(player.id)) {
          player.isActive = false;
          console.log(`💀 ${player.name} was eliminated!`);
        }
      }
    }
    
    // End turn after explosion effects
    this.scene.time.delayedCall(2000, () => {
      this.endTurn();
    });
  }
  
  /**
   * End current player's turn
   */
  private endTurn(): void {
    this.gameState = GameState.TURN_ENDING;
    
    // Check win condition
    const alivePlayers = this.players.filter(p => p.isActive);
    if (alivePlayers.length <= 1) {
      this.endGame(alivePlayers[0]);
      return;
    }
    
    // Check turn limit
    if (this.turnNumber >= this.maxTurns) {
      this.endGame(); // Draw
      return;
    }
    
    // Move to next player
    this.nextPlayer();
    this.generateWind(); // New wind each turn
    
    // Start next turn
    this.scene.time.delayedCall(1000, () => {
      this.startPlayerTurn();
    });
  }
  
  /**
   * Move to next active player
   */
  private nextPlayer(): void {
    do {
      this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
      
      // If we've gone through all players, increment turn
      if (this.currentPlayerIndex === 0) {
        this.turnNumber++;
      }
    } while (!this.players[this.currentPlayerIndex]?.isActive);
  }
  
  /**
   * End the game
   */
  private endGame(winner?: GamePlayer): void {
    this.gameState = GameState.GAME_OVER;
    
    if (winner) {
      console.log(`🏆 ${winner.name} wins!`);
      // Show victory screen
    } else {
      console.log(`🤝 Game ended in a draw!`);
      // Show draw screen
    }
  }
  
  /**
   * Generate random wind
   */
  private generateWind(): void {
    // Wind between -50 and +50 pixels/second
    const windStrength = (Math.random() - 0.5) * 100;
    this.windForce = new Vector(windStrength, 0);
    
    console.log(`💨 Wind: ${windStrength > 0 ? 'Right' : 'Left'} ${Math.abs(windStrength).toFixed(1)}`);
    
    this.updateWindIndicator();
  }
  
  /**
   * Get current wind force
   */
  public getWindForce(): Vector {
    return this.windForce.copy();
  }
  
  /**
   * Setup game UI
   */
  private setupUI(): void {
    // Turn timer - positioned below title
    this.turnTimerText = this.scene.add.text(400, 35, '', {
      fontSize: '14px',
      color: '#ffffff',
      backgroundColor: '#222222',
      stroke: '#000000',
      strokeThickness: 2,
      padding: { x: 10, y: 4 }
    }).setOrigin(0.5);
    
    // Wind indicator
    this.windIndicator = this.scene.add.graphics();
    this.updateWindIndicator();
  }
  
  /**
   * Update turn UI
   */
  private updateTurnUI(): void {
    const currentPlayer = this.getCurrentPlayer();
    if (this.turnTimerText && currentPlayer) {
      this.turnTimerText.setText(
        `Turn ${this.turnNumber} - ${currentPlayer.name} (${Math.ceil(this.currentTurnTime)}s)`
      );
    }
  }
  
  /**
   * Update wind indicator
   */
  private updateWindIndicator(): void {
    if (!this.windIndicator) return;
    
    this.windIndicator.clear();
    
    // Position wind indicator in center-top area
    const x = 600; // Center of 1200px screen
    const y = 80;
    const windStrength = this.windForce.x;
    
    // Draw wind arrow with better contrast
    this.windIndicator.lineStyle(4, windStrength > 0 ? 0x00ff88 : 0xff4444);
    
    const arrowLength = Math.abs(windStrength) * 0.8;
    const arrowX = x + (windStrength > 0 ? arrowLength : -arrowLength);
    
    this.windIndicator.moveTo(x, y);
    this.windIndicator.lineTo(arrowX, y);
    
    // Arrowhead
    if (arrowLength > 5) {
      const headSize = 6;
      this.windIndicator.moveTo(arrowX, y);
      this.windIndicator.lineTo(
        arrowX - (windStrength > 0 ? headSize : -headSize),
        y - headSize
      );
      this.windIndicator.moveTo(arrowX, y);
      this.windIndicator.lineTo(
        arrowX - (windStrength > 0 ? headSize : -headSize),
        y + headSize
      );
    }
    
    // Add wind speed text below the arrow
    const windDirection = windStrength > 0 ? 'Right' : 'Left';
    const windText = `💨 Wind: ${windDirection} ${Math.abs(windStrength).toFixed(0)}`;
    if (!this.windIndicator.getData('windText')) {
      const text = this.scene.add.text(x, y + 20, windText, {
        fontSize: '14px',
        color: '#ffffff',
        backgroundColor: '#000000',
        stroke: '#444444',
        strokeThickness: 1,
        padding: { x: 6, y: 3 }
      }).setOrigin(0.5); // Center the text
      this.windIndicator.setData('windText', text);
    } else {
      this.windIndicator.getData('windText').setText(windText);
    }
    
    this.windIndicator.strokePath();
  }
  
  /**
   * Get current player
   */
  public getCurrentPlayer(): GamePlayer | null {
    return this.players[this.currentPlayerIndex] || null;
  }

  /**
   * Get all players
   */
  public getAllPlayers(): GamePlayer[] {
    return this.players;
  }
  
  /**
   * Get game state
   */
  public getGameState(): GameState {
    return this.gameState;
  }
  
  /**
   * Enable/disable controls for a player
   */
  private setPlayerControlsEnabled(playerId: string, enabled: boolean): void {
    // This would need to be implemented in the scene
    // For now, just log it
    console.log(`🎮 Controls ${enabled ? 'enabled' : 'disabled'} for ${playerId}`);
  }
  
  /**
   * Update game (called each frame)
   */
  public update(deltaTime: number): void {
    if (this.gameState === GameState.PLAYER_TURN) {
      this.currentTurnTime -= deltaTime;
      
      if (this.currentTurnTime <= 0) {
        // Turn timeout
        console.log('⏰ Turn timeout!');
        this.endTurn();
      } else {
        this.updateTurnUI();
      }
    }
    
    // Update health bars
    for (const player of this.players) {
      if (player.isActive) {
        const pos = player.player.getPosition();
        this.healthSystem.updateHealthBar(player.id, pos);
      }
    }
  }
  
  /**
   * Clean up game manager
   */
  public destroy(): void {
    this.healthSystem.destroy();
    if (this.turnTimerText) this.turnTimerText.destroy();
    if (this.windIndicator) this.windIndicator.destroy();
  }
}