/**
 * Physics.ts - Game Physics System
 * 
 * Handles projectile physics, trajectory calculation, and collision detection.
 * This is where we implement the ballistic movement that makes Worms fun!
 * 
 * Complexity: Medium
 */

import { Vector } from '../types/Vector';

export class Physics {
  /**
   * Calculate trajectory points for preview with wind
   * 
   * This predicts where a projectile will go based on initial velocity and wind.
   * 
   * @param startPos - Starting position
   * @param initialVelocity - Initial velocity vector
   * @param gravity - Gravity force (pixels/second²)
   * @param wind - Wind force vector (pixels/second)
   * @param timeStep - How often to calculate points (seconds)
   * @param maxPoints - Maximum points to calculate
   */
  static calculateTrajectoryWithWind(
    startPos: Vector,
    initialVelocity: Vector,
    gravity: number = 300,
    wind: Vector = new Vector(0, 0),
    timeStep: number = 0.1,
    maxPoints: number = 20
  ): Vector[] {
    const points: Vector[] = [];
    let currentPos = startPos.copy();
    let currentVel = initialVelocity.copy();
    
    for (let i = 0; i < maxPoints; i++) {
      points.push(currentPos.copy());
      
      // Apply forces to velocity
      currentVel = Physics.applyForces(currentVel, gravity, wind, timeStep);
      
      // Update position
      currentPos = Physics.updatePosition(currentPos, currentVel, timeStep);
      
      // Stop if projectile goes too far down (hits ground level)
      if (currentPos.y > 700) {
        break;
      }
      
      // Stop if projectile goes off screen
      if (currentPos.x < -100 || currentPos.x > 1300) {
        break;
      }
    }
    
    return points;
  }
  
  /**
   * Calculate trajectory points for preview (legacy method)
   * 
   * @param startPos - Starting position
   * @param initialVelocity - Initial velocity vector
   * @param gravity - Gravity force (pixels/second²)
   * @param timeStep - How often to calculate points (seconds)
   * @param maxPoints - Maximum points to calculate
   */
  static calculateTrajectory(
    startPos: Vector,
    initialVelocity: Vector,
    gravity: number = 300,
    timeStep: number = 0.1,
    maxPoints: number = 20
  ): Vector[] {
    return Physics.calculateTrajectoryWithWind(
      startPos, initialVelocity, gravity, new Vector(0, 0), timeStep, maxPoints
    );
  }

  /**
   * Check if a point is hitting the ground
   * 
   * For now, just check if Y position is below ground level.
   * Later we can add complex terrain collision.
   */
  static isHittingGround(position: Vector, groundLevel: number = 500): boolean {
    return position.y >= groundLevel;
  }

  /**
   * Apply gravity and wind to a velocity vector
   * 
   * @param velocity - Current velocity
   * @param gravity - Gravity force (pixels/second²)
   * @param wind - Wind force vector (pixels/second)
   * @param deltaTime - Time since last frame (seconds)
   */
  static applyForces(velocity: Vector, gravity: number, wind: Vector, deltaTime: number): Vector {
    return new Vector(
      velocity.x + wind.x * deltaTime, // X velocity affected by wind
      velocity.y + gravity * deltaTime // Y velocity increases due to gravity
    );
  }
  
  /**
   * Apply gravity to a velocity vector (legacy method)
   * 
   * @param velocity - Current velocity
   * @param gravity - Gravity force (pixels/second²)
   * @param deltaTime - Time since last frame (seconds)
   */
  static applyGravity(velocity: Vector, gravity: number, deltaTime: number): Vector {
    return Physics.applyForces(velocity, gravity, new Vector(0, 0), deltaTime);
  }

  /**
   * Update position based on velocity
   * 
   * Basic movement: position = position + velocity * time
   */
  static updatePosition(position: Vector, velocity: Vector, deltaTime: number): Vector {
    return position.add(velocity.multiply(deltaTime));
  }
}