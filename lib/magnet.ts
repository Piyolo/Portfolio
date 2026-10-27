/**
 * Magnetic pull for the skill stickers.
 *
 * A sticker within MAGNET_RADIUS of the cursor is drawn toward it, with the
 * pull fading linearly to nothing at the edge of the radius. Coordinates are
 * in whatever space the caller uses — the board computes them relative to
 * its own top-left so the effect survives page scrolling.
 */

/** How close the cursor has to be, in pixels, for a sticker to react. */
export const MAGNET_RADIUS = 150;

/** Maximum displacement, in pixels, at zero distance. */
export const MAGNET_PULL = 26;

/** Maximum rotation, in degrees, at zero distance. */
export const MAGNET_ROTATION = 6;

export function magnetPull(
  center: { x: number; y: number },
  pointer: { x: number; y: number },
): { dx: number; dy: number; rotation: number } {
  const dx = pointer.x - center.x;
  const dy = pointer.y - center.y;
  const distance = Math.hypot(dx, dy);

  // Exactly on the sticker there is no direction to pull toward.
  if (distance === 0 || distance > MAGNET_RADIUS) {
    return { dx: 0, dy: 0, rotation: 0 };
  }

  const strength = 1 - distance / MAGNET_RADIUS;
  const pull = strength * MAGNET_PULL;
  const ux = dx / distance;
  const uy = dy / distance;

  return {
    dx: ux * pull,
    dy: uy * pull,
    rotation: ux * MAGNET_ROTATION * strength,
  };
}
