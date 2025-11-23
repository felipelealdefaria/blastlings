/**
 * Vector.ts - 2D Vector Math
 * 
 * A simple 2D vector class for position, velocity, and other game math.
 * This is the foundation for all movement and physics in our game.
 * 
 * Complexity: Easy
 */

export interface IVector {
  x: number;
  y: number;
}

export class Vector implements IVector {
  public x: number;
  public y: number;

  constructor(x: number = 0, y: number = 0) {
    this.x = x;
    this.y = y;
  }

  /**
   * Create a new vector from an angle (in degrees) and magnitude
   * 
   * This is super useful for projectile movement:
   * - angle: direction the projectile is facing
   * - magnitude: how fast it's moving
   */
  static fromAngle(angleDegrees: number, magnitude: number = 1): Vector {
    const angleRadians = (angleDegrees * Math.PI) / 180;
    return new Vector(
      Math.cos(angleRadians) * magnitude,
      Math.sin(angleRadians) * magnitude
    );
  }

  /**
   * Add another vector to this one
   * Used for: position + velocity = new position
   */
  add(other: Vector): Vector {
    return new Vector(this.x + other.x, this.y + other.y);
  }

  /**
   * Multiply vector by a scalar (number)
   * Used for: velocity * deltaTime = movement this frame
   */
  multiply(scalar: number): Vector {
    return new Vector(this.x * scalar, this.y * scalar);
  }

  /**
   * Get the length (magnitude) of this vector
   * Used for: checking distance, normalizing vectors
   */
  length(): number {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  /**
   * Create a copy of this vector
   * Important: always copy vectors instead of sharing references!
   */
  copy(): Vector {
    return new Vector(this.x, this.y);
  }

  /**
   * Convert to string for debugging
   */
  toString(): string {
    return `Vector(${this.x.toFixed(2)}, ${this.y.toFixed(2)})`;
  }
}