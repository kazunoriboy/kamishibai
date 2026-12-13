import { CASPIAN, LAND } from "./land";

export const LON0 = -128;
export const LON1 = 180;
export const LATT = 76;
export const LATB = -56;
export const MAP_W = 1000;

export function mer(p: number): number {
  return Math.log(Math.tan(Math.PI / 4 + (p * Math.PI) / 360));
}

const merSpan = mer(LATT) - mer(LATB);
export const MAP_H = (MAP_W * merSpan) / (((LON1 - LON0) * Math.PI) / 180);

export function proj(lon: number, lat: number): [number, number] {
  return [((lon - LON0) / (LON1 - LON0)) * MAP_W, ((mer(LATT) - mer(lat)) / merSpan) * MAP_H];
}

export function toPath(source: string): string {
  const commands = source.split(" ").map((token, index) => {
    const [lon, lat] = token.split(",");
    const [x, y] = proj(Number(lon), Number(lat));
    return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return `${commands.join(" ")}Z`;
}

export const LAND_PATHS = Object.entries(LAND).map(([key, source]) => ({ key, d: toPath(source) }));
export const CASPIAN_PATH = toPath(CASPIAN);

function gridPaths(): string[] {
  const lines: string[] = [];
  for (const lon of [-120, -90, -60, -30, 0, 30, 60, 90, 120, 150]) {
    const top = proj(lon, LATT);
    const bottom = proj(lon, LATB);
    lines.push(`M${top[0].toFixed(1)} 0 L${bottom[0].toFixed(1)} ${MAP_H.toFixed(1)}`);
  }
  for (const lat of [60, 30, 0, -30]) {
    const row = proj(LON0, lat);
    lines.push(`M0 ${row[1].toFixed(1)} L${MAP_W} ${row[1].toFixed(1)}`);
  }
  return lines;
}

export const GRID_PATH = gridPaths().join(" ");

export function labelWidth(label: string): number {
  let width = 22;
  for (let index = 0; index < label.length; index += 1) {
    width += label.charCodeAt(index) > 255 ? 15 : 8.6;
  }
  return width;
}
