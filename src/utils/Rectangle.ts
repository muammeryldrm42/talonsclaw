import { Vector2 } from './Vector2';

/** Axis-Aligned Bounding Box */
export class Rectangle {
  constructor(
    public x: number,
    public y: number,
    public width: number,
    public height: number,
  ) {}

  get left(): number   { return this.x; }
  get right(): number  { return this.x + this.width; }
  get top(): number    { return this.y; }
  get bottom(): number { return this.y + this.height; }
  get centerX(): number { return this.x + this.width / 2; }
  get centerY(): number { return this.y + this.height / 2; }
  get center(): Vector2 { return new Vector2(this.centerX, this.centerY); }

  intersects(other: Rectangle): boolean {
    return (
      this.left < other.right &&
      this.right > other.left &&
      this.top < other.bottom &&
      this.bottom > other.top
    );
  }

  contains(x: number, y: number): boolean {
    return x >= this.left && x <= this.right && y >= this.top && y <= this.bottom;
  }

  containsRect(other: Rectangle): boolean {
    return (
      other.left >= this.left &&
      other.right <= this.right &&
      other.top >= this.top &&
      other.bottom <= this.bottom
    );
  }

  /**
   * Returns the overlap (penetration vector) of two intersecting rectangles.
   * Used for collision resolution.
   */
  getOverlap(other: Rectangle): Vector2 | null {
    if (!this.intersects(other)) return null;

    const overlapX = Math.min(this.right, other.right) - Math.max(this.left, other.left);
    const overlapY = Math.min(this.bottom, other.bottom) - Math.max(this.top, other.top);

    return new Vector2(overlapX, overlapY);
  }

  expand(amount: number): Rectangle {
    return new Rectangle(
      this.x - amount,
      this.y - amount,
      this.width + amount * 2,
      this.height + amount * 2,
    );
  }

  translate(x: number, y: number): Rectangle {
    return new Rectangle(this.x + x, this.y + y, this.width, this.height);
  }

  clone(): Rectangle {
    return new Rectangle(this.x, this.y, this.width, this.height);
  }

  toString(): string {
    return `Rect(${this.x}, ${this.y}, ${this.width}x${this.height})`;
  }
}
