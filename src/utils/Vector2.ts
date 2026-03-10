/**
 * Immutable-style 2D vector with chainable operations.
 * Performance-sensitive: avoid allocations in hot paths — use mutating variants.
 */
export class Vector2 {
  constructor(
    public x: number = 0,
    public y: number = 0,
  ) {}

  static zero(): Vector2 { return new Vector2(0, 0); }
  static one(): Vector2  { return new Vector2(1, 1); }
  static up(): Vector2   { return new Vector2(0, -1); }
  static down(): Vector2 { return new Vector2(0, 1); }
  static left(): Vector2 { return new Vector2(-1, 0); }
  static right(): Vector2{ return new Vector2(1, 0); }

  static from(v: { x: number; y: number }): Vector2 {
    return new Vector2(v.x, v.y);
  }

  add(other: Vector2): Vector2 {
    return new Vector2(this.x + other.x, this.y + other.y);
  }

  sub(other: Vector2): Vector2 {
    return new Vector2(this.x - other.x, this.y - other.y);
  }

  scale(s: number): Vector2 {
    return new Vector2(this.x * s, this.y * s);
  }

  dot(other: Vector2): number {
    return this.x * other.x + this.y * other.y;
  }

  length(): number {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  lengthSq(): number {
    return this.x * this.x + this.y * this.y;
  }

  normalize(): Vector2 {
    const len = this.length();
    if (len === 0) return Vector2.zero();
    return this.scale(1 / len);
  }

  distanceTo(other: Vector2): number {
    return this.sub(other).length();
  }

  distanceSqTo(other: Vector2): number {
    return this.sub(other).lengthSq();
  }

  lerp(other: Vector2, t: number): Vector2 {
    return new Vector2(
      this.x + (other.x - this.x) * t,
      this.y + (other.y - this.y) * t,
    );
  }

  clone(): Vector2 {
    return new Vector2(this.x, this.y);
  }

  /** Mutating add — use in hot paths to avoid allocations */
  addMut(other: Vector2): this {
    this.x += other.x;
    this.y += other.y;
    return this;
  }

  /** Mutating scale */
  scaleMut(s: number): this {
    this.x *= s;
    this.y *= s;
    return this;
  }

  set(x: number, y: number): this {
    this.x = x;
    this.y = y;
    return this;
  }

  equals(other: Vector2, epsilon = 0.0001): boolean {
    return Math.abs(this.x - other.x) < epsilon && Math.abs(this.y - other.y) < epsilon;
  }

  toString(): string {
    return `Vector2(${this.x.toFixed(2)}, ${this.y.toFixed(2)})`;
  }
}
