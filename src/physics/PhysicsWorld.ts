import { Vector2 } from '../utils/Vector2';
import { Rectangle } from '../utils/Rectangle';

export const GRAVITY = 1800; // px/s²

/**
 * Resolves AABB vs AABB collision and returns the correction vector.
 * Returns null if no intersection.
 */
export function resolveAABB(
  mover: Rectangle,
  obstacle: Rectangle,
): { correction: Vector2; normal: Vector2 } | null {
  const overlap = mover.getOverlap(obstacle);
  if (!overlap) return null;

  let correction: Vector2;
  let normal: Vector2;

  if (overlap.x < overlap.y) {
    // Horizontal collision
    const sign = mover.centerX < obstacle.centerX ? -1 : 1;
    correction = new Vector2(overlap.x * sign, 0);
    normal = new Vector2(sign, 0);
  } else {
    // Vertical collision
    const sign = mover.centerY < obstacle.centerY ? -1 : 1;
    correction = new Vector2(0, overlap.y * sign);
    normal = new Vector2(0, sign);
  }

  return { correction, normal };
}

/**
 * Sweeps a moving AABB against a static AABB.
 * Returns the time of impact (0–1) or 1 if no hit.
 * Used for precise collision to avoid tunneling.
 */
export function sweepAABB(
  mover: Rectangle,
  velocity: Vector2,
  obstacle: Rectangle,
): { toi: number; normal: Vector2 } {
  const dx = velocity.x;
  const dy = velocity.y;

  const invEntryX = dx === 0 ? -Infinity : 1 / dx;
  const invEntryY = dy === 0 ? -Infinity : 1 / dy;

  let entryX: number, exitX: number, entryY: number, exitY: number;

  if (dx > 0) {
    entryX = (obstacle.left - mover.right) * invEntryX;
    exitX  = (obstacle.right - mover.left) * invEntryX;
  } else {
    entryX = (obstacle.right - mover.left) * invEntryX;
    exitX  = (obstacle.left - mover.right) * invEntryX;
  }

  if (dy > 0) {
    entryY = (obstacle.top - mover.bottom) * invEntryY;
    exitY  = (obstacle.bottom - mover.top) * invEntryY;
  } else {
    entryY = (obstacle.bottom - mover.top) * invEntryY;
    exitY  = (obstacle.top - mover.bottom) * invEntryY;
  }

  const entryTime = Math.max(entryX, entryY);
  const exitTime  = Math.min(exitX, exitY);

  if (entryTime > exitTime || entryTime > 1 || exitTime < 0) {
    return { toi: 1, normal: Vector2.zero() };
  }

  const normal = entryX > entryY
    ? new Vector2(dx > 0 ? -1 : 1, 0)
    : new Vector2(0, dy > 0 ? -1 : 1);

  return { toi: entryTime, normal };
}
