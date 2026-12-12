export const GLASS_RADIUS = 19;
export const GLASS_DISPLACEMENT = 38;

export function fillGlassMap(image: ImageData): void {
  const { width, height, data } = image;
  const radius = Math.min(GLASS_RADIUS, width / 2, height / 2);
  const bevel = Math.min(14, radius);
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const x = column + 0.5 - width / 2;
      const y = row + 0.5 - height / 2;
      const edgeX = Math.abs(x) - (width / 2 - radius);
      const edgeY = Math.abs(y) - (height / 2 - radius);
      const cornerX = Math.max(edgeX, 0);
      const cornerY = Math.max(edgeY, 0);
      const length = Math.hypot(cornerX, cornerY);
      const depth = radius - length - Math.min(Math.max(edgeX, edgeY), 0);
      const strength = depth >= 0 && depth < bevel ? 110 * Math.cos(Math.PI * depth / (2 * bevel)) ** 2 : 0;
      const normalX = length ? cornerX / length : Number(edgeX > edgeY);
      const normalY = length ? cornerY / length : Number(edgeY >= edgeX);
      const index = (row * width + column) * 4;
      data[index] = 128 - Math.sign(x) * normalX * strength;
      data[index + 1] = 128 - Math.sign(y) * normalY * strength;
      data[index + 3] = 255;
    }
  }
}

export function glassSpring(progress: number): number {
  if (progress >= 1) return 0;
  const damping = 7.3;
  const frequency = 11.4;
  return Math.exp(-damping * progress) *
    (Math.cos(frequency * progress) + damping / frequency * Math.sin(frequency * progress));
}
