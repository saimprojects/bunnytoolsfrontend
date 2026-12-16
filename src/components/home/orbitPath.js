// Sample the ellipse once per resize. Equal distances around the curve keep
// the cards evenly spaced even on a wide, shallow desktop hero.
export function makeOrbit(width, height, size, count) {
  const radius = width / 2;
  const samples = [{ x: width, y: height, distance: 0 }];
  const segments = 128;
  let length = 0;
  for (let i = 1; i <= segments; i++) {
    const angle = Math.PI * i / segments;
    const x = radius * (1 + Math.cos(angle));
    const y = height * (1 - Math.sin(angle));
    const previous = samples[i - 1];
    length += Math.hypot(x - previous.x, y - previous.y);
    samples.push({ x, y, distance: length });
  }

  const slots = Math.min(count, Math.max(1, Math.floor(length / (size * 1.35))));
  function point(progress) {
    const distance = progress * length;
    let low = 0;
    let high = segments;
    while (high > low + 1) {
      const middle = Math.floor((low + high) / 2);
      if (samples[middle].distance < distance) low = middle;
      else high = middle;
    }
    const from = samples[low];
    const to = samples[high];
    const blend = (distance - from.distance) / (to.distance - from.distance);
    return { x: from.x + (to.x - from.x) * blend, y: from.y + (to.y - from.y) * blend };
  }
  return { slots, point };
}

// Start at the right edge. The initial burst decelerates into a constant
// drift with no jump in speed when the last card reaches the arc.
export function orbitPosition(seconds, slots) {
  const arrival = 1.65;
  const speed = Math.min(0.24, slots / 15);
  const remaining = Math.max(0, 1 - seconds / arrival);
  return seconds * speed + (slots - 0.5 - speed * arrival) * (1 - remaining ** 3);
}
