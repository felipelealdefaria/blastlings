/**
 * GameScene.ts - Main Game Scene
 *
 * This is where our game actually happens. In Phaser, scenes are like
 * different screens or levels of your game.
 *
 * Now with: Ground terrain, player character, and basic world setup!
 *
 * Complexity: Medium
 */

import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Projectile } from '../entities/Projectile';
import { AimingIndicator } from '../entities/AimingIndicator';
import { Physics } from '../systems/Physics';
import { TerrainManager } from '../systems/TerrainManager';
import { GameManager, GameState } from '../systems/GameManager';
import { WeaponSystem } from '../entities/WeaponSystem';
import { Vector } from '../types/Vector';

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private ground!: Phaser.GameObjects.Rectangle;
  
  // Version 2 systems
  private terrainManager!: TerrainManager;
  private gameManager!: GameManager;
  private weaponSystem!: WeaponSystem;

  // Input handling
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private wasdKeys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };

  // UI Elements
  private angleText!: Phaser.GameObjects.Text;
  private powerText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;
  private controlsText!: Phaser.GameObjects.Text;
  private weaponText!: Phaser.GameObjects.Text;
  private currentPlayerText!: Phaser.GameObjects.Text;

  // Trajectory preview
  private trajectoryGraphics!: Phaser.GameObjects.Graphics;
  
  // Aiming system
  private aimingIndicator!: AimingIndicator;

  // Projectile management
  private activeProjectiles: Projectile[] = [];
  private isShootingEnabled: boolean = true;

  constructor() {
    super({ key: 'GameScene' });
  }

  /**
   * Preload Phase
   *
   * This runs before the scene starts. Here we load all the assets
   * (images, sounds, etc.) that we need for this scene.
   *
   * We create simple pixel-art sprites programmatically to avoid needing
   * external image files. This is perfect for prototyping!
   */
  preload(): void {
    console.log('🎯 GameScene: Loading assets...');

    this.createPixelArtSprites();
  }

  /**
   * Create Blastling soldier sprites using Phaser's graphics API
   *
   * Creating tiny cloned soldiers for the Trials of Impact.
   * Design: Large helmet, small body, serious appearance.
   */
  private createPixelArtSprites(): void {
    // Blastling soldier sprite (tiny soldier with large helmet)
    const playerGraphics = this.add.graphics();
    
    // Large helmet (top-heavy design)
    playerGraphics.fillStyle(0x8B6914); // Desert brown helmet
    playerGraphics.fillRect(2, 0, 12, 8); // Main helmet
    playerGraphics.fillStyle(0x5D4A0F); // Darker helmet shade
    playerGraphics.fillRect(3, 1, 10, 3); // Helmet visor area
    
    // Helmet visor/eyes (serious, focused)
    playerGraphics.fillStyle(0xFF4444); // Red visor glow
    playerGraphics.fillRect(4, 2, 2, 1); // Left eye
    playerGraphics.fillRect(10, 2, 2, 1); // Right eye
    
    // Small body (proportionally smaller than helmet)
    playerGraphics.fillStyle(0xAA7744); // Desert uniform brown
    playerGraphics.fillRect(5, 8, 6, 6); // Chest/torso
    
    // Arms (holding weapon stance)
    playerGraphics.fillStyle(0x8B6644); // Slightly darker for arms
    playerGraphics.fillRect(3, 9, 2, 3); // Left arm
    playerGraphics.fillRect(11, 9, 2, 3); // Right arm
    
    // Legs (short, sturdy)
    playerGraphics.fillStyle(0x6B4A24); // Dark brown legs
    playerGraphics.fillRect(6, 14, 2, 2); // Left leg
    playerGraphics.fillRect(8, 14, 2, 2); // Right leg
    
    playerGraphics.generateTexture('player', 16, 16);
    playerGraphics.destroy(); // Clean up the temporary graphics

    // Ordnance sprite (explosive projectile)
    const projectileGraphics = this.add.graphics();
    projectileGraphics.fillStyle(0xCC4422); // Rusty red explosive
    projectileGraphics.fillCircle(4, 4, 4); // 8x8 circle
    projectileGraphics.fillStyle(0xFF6644); // Bright highlight
    projectileGraphics.fillCircle(4, 3, 2); // Highlight
    projectileGraphics.generateTexture('projectile', 8, 8);
    projectileGraphics.destroy();

    console.log('⚡ Blastling soldier sprites created!');
  }

  /**
   * Create Phase
   *
   * This runs once when the scene starts. Here we set up all our
   * game objects, UI, and initial state.
   *
   * Now we create: ground terrain, player character, and game UI!
   */
  create(): void {
    console.log('🚀 GameScene: Setting up game world...');

    this.createWorld();
    this.createPlayer();
    this.createUI();
    this.setupInput();
    this.createTrajectoryGraphics();

    console.log('✅ GameScene: World setup complete!');
  }

  /**
   * Create the game world with destructible terrain
   */
  private createWorld(): void {
    // Create destructible terrain manager
    this.terrainManager = new TerrainManager(
      this,
      this.cameras.main.width,
      this.cameras.main.height
    );
    
    // Keep old ground as fallback (hidden)
    const groundHeight = 100;
    const groundY = this.cameras.main.height - groundHeight / 2;
    this.ground = this.add.rectangle(
      this.cameras.main.width / 2,
      groundY,
      this.cameras.main.width,
      groundHeight,
      0x8B4513,
      0 // Invisible - terrain manager handles visuals now
    );
    this.physics.add.existing(this.ground, true);
    
    console.log('🌍 Destructible terrain world created!');
  }

  /**
   * Create the player character
   *
   * Place the player on top of the ground, ready to start shooting!
   */
  private createPlayer(): void {
    // Create game manager
    this.gameManager = new GameManager(this, this.terrainManager);
    
    // Calculate proper positions on top of terrain surface
    const player1X = 200;
    const player2X = 1000;
    const player1Y = this.terrainManager.getGroundHeightAt(player1X) - 20; // 20px above ground
    const player2Y = this.terrainManager.getGroundHeightAt(player2X) - 20; // 20px above ground
    
    console.log(`Player 1 position: ${player1X}, ${player1Y}`);
    console.log(`Player 2 position: ${player2X}, ${player2Y}`);
    
    // Add multiple Blastlings for combat trial
    const player1 = this.gameManager.addPlayer('TROOPER-01', new Vector(player1X, player1Y), false);
    const player2 = this.gameManager.addPlayer('TROOPER-02', new Vector(player2X, player2Y), false);
    
    // Use first player as main player for controls (backward compatibility)
    this.player = player1.player;
    
    // Make both players collide with terrain
    this.physics.add.collider(player1.player.getSprite(), this.terrainManager.getPhysicsBody());
    this.physics.add.collider(player2.player.getSprite(), this.terrainManager.getPhysicsBody());
    
    // Create weapon system
    this.weaponSystem = new WeaponSystem(this);
    
    // Create aiming indicator
    this.aimingIndicator = new AimingIndicator(this, this.player);
    
    // Start the multiplayer game
    this.gameManager.startGame();

    console.log('🐛 Multiplayer game created with proper positioning!');
  }

  /**
   * Create game UI: Improved layout for bigger screen
   */
  private createUI(): void {
    // Game title - centered
    this.add.text(600, 15, 'BLASTLINGS', {
      fontSize: '32px',
      color: '#ffcc44', // Desert gold color
      stroke: '#332211',
      strokeThickness: 4,
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    // Tagline
    this.add.text(600, 50, 'Tiny heroes. Massive blasts.', {
      fontSize: '14px',
      color: '#ddaa66',
      stroke: '#221100',
      strokeThickness: 1
    }).setOrigin(0.5);

    // Left panel - Blastling Command Interface
    const leftPanel = this.add.graphics();
    leftPanel.fillStyle(0x2D1B0A, 0.9); // Dark desert brown
    leftPanel.lineStyle(2, 0xAA7744, 1); // Rusty metal border
    leftPanel.fillRoundedRect(10, 10, 280, 180, 8);
    leftPanel.strokeRoundedRect(10, 10, 280, 180, 8);

    this.add.text(20, 30, '⚡ ACTIVE BLASTLING', {
      fontSize: '16px',
      color: '#FFCC44', // Desert gold
      fontStyle: 'bold'
    });

    this.currentPlayerText = this.add.text(20, 55, 'TROOPER-01', {
      fontSize: '18px',
      color: '#FF8844', // Orange desert
      fontStyle: 'bold'
    });

    // Essential game stats - right panel
    const rightPanel = this.add.graphics();
    rightPanel.fillStyle(0x2D1B0A, 0.9); // Dark desert brown
    rightPanel.lineStyle(2, 0xAA7744, 1); // Rusty metal border
    rightPanel.fillRoundedRect(900, 10, 290, 180, 8);
    rightPanel.strokeRoundedRect(900, 10, 290, 180, 8);

    this.add.text(910, 30, '🎯 TACTICAL INTERFACE', {
      fontSize: '16px',
      color: '#FFCC44', // Desert gold
      fontStyle: 'bold'
    });

    this.angleText = this.add.text(20, 85, 'ANGLE: -45°', {
      fontSize: '16px',
      color: '#DDAA66', // Light desert
      fontStyle: 'bold'
    });

    this.powerText = this.add.text(20, 110, 'POWER: 300', {
      fontSize: '16px',
      color: '#FF8844', // Orange desert
      fontStyle: 'bold'
    });
    
    this.weaponText = this.add.text(20, 135, 'ORDNANCE: GRENADE', {
      fontSize: '16px',
      color: '#CC6644', // Rusty red
      fontStyle: 'bold'
    });

    // Controls in right panel
    this.controlsText = this.add.text(910, 60, 'WASD: POSITION/AIM\nQ/E: ORDNANCE SELECT\nSHIFT/CTRL: POWER\nSPACE: IMPACT!', {
      fontSize: '14px',
      color: '#DDAA66', // Light desert
      lineSpacing: 4,
      fontStyle: 'bold'
    });

    // Status - bottom center (Trials of Impact theme)
    this.statusText = this.add.text(600, 760, '⚡ TRIAL STATUS: AWAITING IMPACT', {
      fontSize: '16px',
      color: '#FFCC44', // Desert gold
      backgroundColor: '#2D1B0A', // Dark desert brown
      stroke: '#AA7744', // Rusty border
      strokeThickness: 2,
      padding: { x: 12, y: 6 }
    }).setOrigin(0.5);

    console.log('📋 Improved UI created for bigger screen!');
  }

  /**
   * Setup input handling
   *
   * Configure keyboard controls for movement, aiming, and shooting.
   */
  private setupInput(): void {
    // Create cursor keys (arrow keys) - kept for backward compatibility
    this.cursors = this.input.keyboard!.createCursorKeys();

    // Create WASD keys for better control scheme
    this.wasdKeys = this.input.keyboard!.addKeys('W,S,A,D') as any;

    // Create spacebar key
    this.spaceKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    console.log('🎮 Enhanced input system ready!');
  }

  /**
   * Create graphics object for trajectory preview
   *
   * This will draw a dotted line showing where the projectile will go.
   */
  private createTrajectoryGraphics(): void {
    this.trajectoryGraphics = this.add.graphics();
    console.log('📏 Trajectory graphics ready!');
  }

  /**
   * Handle player input (only during active turn)
   */
  private handleInput(deltaTime: number): void {
    // Only allow input during player turns
    if (this.gameManager.getGameState() !== GameState.PLAYER_TURN) {
      return;
    }
    
    // Get current active player
    const currentPlayer = this.gameManager.getCurrentPlayer();
    if (!currentPlayer) {
      return;
    }
    
    const activePlayer = currentPlayer.player;
    let inputChanged = false;
    
    // Movement (A/D keys)
    if (this.wasdKeys.A.isDown) {
      activePlayer.move(-1, deltaTime);
    } else if (this.wasdKeys.D.isDown) {
      activePlayer.move(1, deltaTime);
    } else {
      activePlayer.stopMovement();
    }

    // Aiming (W/S keys for 360° aiming)
    if (this.wasdKeys.W.isDown) {
      activePlayer.adjustAngle(-2); // Aim up (counter-clockwise)
      inputChanged = true;
    } else if (this.wasdKeys.S.isDown) {
      activePlayer.adjustAngle(2); // Aim down (clockwise)
      inputChanged = true;
    }

    // Power adjustment (Shift for increase, Ctrl for decrease)
    const shiftKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
    const ctrlKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.CTRL);
    
    if (shiftKey.isDown) {
      activePlayer.adjustPower(3); // Increase power
      inputChanged = true;
    } else if (ctrlKey.isDown) {
      activePlayer.adjustPower(-3); // Decrease power
      inputChanged = true;
    }
    
    // Legacy arrow key support (backup controls)
    if (this.cursors.up!.isDown) {
      activePlayer.adjustAngle(-1);
      inputChanged = true;
    } else if (this.cursors.down!.isDown) {
      activePlayer.adjustAngle(1);
      inputChanged = true;
    }
    
    if (this.cursors.left!.isDown) {
      activePlayer.adjustPower(-2);
      inputChanged = true;
    } else if (this.cursors.right!.isDown) {
      activePlayer.adjustPower(2);
      inputChanged = true;
    }
    
    // Weapon switching (Q/E keys)
    const qKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.Q);
    const eKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    
    if (Phaser.Input.Keyboard.JustDown(qKey)) {
      this.weaponSystem.previousWeapon();
      this.updateWeaponUI();
    } else if (Phaser.Input.Keyboard.JustDown(eKey)) {
      this.weaponSystem.nextWeapon();
      this.updateWeaponUI();
    }

    // Always update trajectory preview during player turn
    this.updateTrajectoryPreview();

    // Shooting (Spacebar)
    if (Phaser.Input.Keyboard.JustDown(this.spaceKey) && this.isShootingEnabled) {
      if (currentPlayer) {
        this.gameManager.handlePlayerShoot(currentPlayer);
        this.shoot();
      }
    }
  }

  /**
   * Update trajectory preview with wind effects
   */
  private updateTrajectoryPreview(): void {
    this.trajectoryGraphics.clear();

    const currentPlayer = this.gameManager.getCurrentPlayer();
    if (!currentPlayer) return;

    const activePlayer = currentPlayer.player;
    const playerPos = activePlayer.getPosition();
    const shootingVector = activePlayer.getShootingVector();
    const windForce = this.gameManager.getWindForce();

    // Calculate trajectory points with wind
    const points = Physics.calculateTrajectoryWithWind(
      new Vector(playerPos.x, playerPos.y - 10),
      shootingVector,
      300, // gravity
      windForce, // wind effect!
      0.05,
      30
    );

    // Draw trajectory with wind-affected curve
    this.trajectoryGraphics.lineStyle(2, 0xffffff, 0.7);

    for (let i = 0; i < points.length - 1; i += 2) {
      const p1 = points[i];
      const p2 = points[i + 1];

      if (p2) {
        this.trajectoryGraphics.moveTo(p1.x, p1.y);
        this.trajectoryGraphics.lineTo(p2.x, p2.y);
      }
    }

    this.trajectoryGraphics.strokePath();
  }

  /**
   * Update UI text with current values
   */
  private updateUI(): void {
    const currentPlayer = this.gameManager.getCurrentPlayer();
    if (currentPlayer) {
      this.currentPlayerText.setText(currentPlayer.name);
      this.angleText.setText(`ANGLE: ${currentPlayer.player.angle.toFixed(1)}°`);
      this.powerText.setText(`POWER: ${currentPlayer.player.power.toFixed(0)}`);
      
      // Change color based on player (different Blastling squad colors)
      const playerColor = currentPlayer.id === 'player_0' ? '#FF8844' : '#FFCC44';
      this.currentPlayerText.setColor(playerColor);
    }
  }
  
  /**
   * Update weapon display
   */
  private updateWeaponUI(): void {
    this.weaponText.setText(`ORDNANCE: ${this.weaponSystem.getWeaponDisplayInfo()}`);
  }

  /**
   * Shoot a projectile with enhanced features
   */
  private shoot(): void {
    const currentPlayer = this.gameManager.getCurrentPlayer();
    if (!currentPlayer) return;

    const activePlayer = currentPlayer.player;
    const startPos = activePlayer.getShootingStartPosition();
    const shootingVelocity = activePlayer.getShootingVector();

    // Create projectile(s) based on current weapon
    const projectiles = this.weaponSystem.createProjectiles(
      this,
      startPos,
      shootingVelocity,
      this.terrainManager,
      this.gameManager
    );
    
    // Add all projectiles (shotgun creates multiple)
    for (const projectile of projectiles) {
      this.activeProjectiles.push(projectile);
    }

    // Clear trajectory preview and aiming indicator
    this.trajectoryGraphics.clear();
    this.aimingIndicator.hide();

    // Disable shooting until projectile finishes
    this.isShootingEnabled = false;
    this.statusText.setText('Status: Projectile in flight...');
    this.statusText.setColor('#ffaa00');

    console.log(`🚀 FIRED! Projectile launched with velocity: ${shootingVelocity.toString()}`);

    // Add some screen shake when firing for extra impact
    this.cameras.main.shake(100, 0.005);

    // Re-enable shooting after 4 seconds (longer to enjoy explosion effects)
    this.time.delayedCall(4000, () => {
      this.resetShooting();
    });
  }

  /**
   * Reset shooting state after projectile completes
   */
  private resetShooting(): void {
    this.isShootingEnabled = true;
    this.statusText.setText('Status: Ready to fire!');
    this.statusText.setColor('#00ff00');
    
    // Re-enable aiming indicator
    this.aimingIndicator.update();

    // Clean up inactive projectiles
    this.activeProjectiles = this.activeProjectiles.filter(p => p.isAlive());
  }

  /**
   * Update all active projectiles
   *
   * Handle physics simulation for all projectiles in flight.
   */
  private updateProjectiles(deltaTime: number): void {
    for (const projectile of this.activeProjectiles) {
      projectile.update(deltaTime);
    }

    // Remove destroyed projectiles
    const aliveBefore = this.activeProjectiles.length;
    this.activeProjectiles = this.activeProjectiles.filter(p => p.isAlive());
    const aliveAfter = this.activeProjectiles.length;

    // If a projectile just finished, reset shooting
    if (aliveBefore > aliveAfter && this.activeProjectiles.length === 0) {
      this.resetShooting();
    }
  }

  /**
   * Update Phase
   *
   * This runs every frame (60 times per second). Here we handle
   * game logic, movement, input, etc.
   *
   * Now with real projectile physics simulation!
   */
  update(_time: number, delta: number): void {
    // Convert delta from milliseconds to seconds for physics
    const deltaTime = delta / 1000;

    // Update all players (position, animations, etc.)
    const allPlayers = this.gameManager.getAllPlayers();
    for (const gamePlayer of allPlayers) {
      gamePlayer.player.update();
    }
    
    // Update aiming indicator for current player
    if (this.aimingIndicator && this.isShootingEnabled) {
      const currentPlayer = this.gameManager.getCurrentPlayer();
      if (currentPlayer) {
        // Update the aiming indicator to follow the current player
        this.aimingIndicator.setPlayer(currentPlayer.player);
        this.aimingIndicator.update();
      }
    }

    // Handle input (movement, aiming, power adjustment, shooting)
    this.handleInput(deltaTime);

    // Update all projectiles with realistic physics
    this.updateProjectiles(deltaTime);
    
    // Update game manager (turns, timers, etc.)
    this.gameManager.update(deltaTime);

    // Update UI with current values
    this.updateUI();
  }
}
