/** Identidad visual por código público, independiente del ID de la base de datos.
 * Las referencias son aproximadas: ninguna acredita aún la pintura vigente de
 * todas las unidades de una línea. El JSON original aporta el resto de tonos. */
export type ColorSource = "observacion" | "foto_2023" | "json_sin_verificar" | "desconocido";
export interface RouteIdentity {
  code: string;
  primary: string;
  secondary?: string;
  additional?: string;
  source: ColorSource;
  verified: boolean;
}

const observed: Record<string, Omit<RouteIdentity, "code" | "verified">> = {
  "1": { primary: "#D32F2F", secondary: "#FFFFFF", source: "observacion" },
  "16": { primary: "#218C45", secondary: "#FFFFFF", source: "observacion" },
  "10B": { primary: "#84CC16", secondary: "#FFFFFF", source: "observacion" },
  "7": { primary: "#38BDF8", secondary: "#FFFFFF", source: "observacion" },
  "2B": { primary: "#922B32", secondary: "#F5E8D0", source: "observacion" },
  "101": { primary: "#D32F2F", secondary: "#FACC15", additional: "#2563EB", source: "foto_2023" },
};

// `color` del JSON original; no se interpreta `textColor` como color de la unidad.
const jsonColors: Record<string, string> = {
  "102": "#256466", "11": "#E61E4D", "12": "#E61E4D", "13": "#F46E4D",
  "14": "#EABB1C", "15": "#E61E4D", "200": "#B0C2DC", "202": "#596BD3",
  "203": "#85222D", "22": "#19ABB4", "300": "#A3343D", "30A": "#B0C2DC",
  "30B": "#E61E4D", "32": "#B0C2DC", "33": "#B0C2DC", "35": "#EABB1C",
  "3A": "#E61E4D", "3B": "#924590", "4": "#85222D", "5": "#B0C2DC",
  "55": "#61AA35", "6": "#2B669A", "8": "#EABB1C", "90": "#19ABB4",
  "A": "#B0C2DC", "B": "#B0C2DC",
};

export function routeCode(name: string): string | undefined {
  // El prefijo «Ruta/Línea» es opcional: el backend también entrega nombres que son solo el código («13», «10-b»).
  return /^(?:(?:ruta|línea|linea)\s+)?([0-9]+[a-z]?|[a-z])\b/i.exec(name.trim())?.[1].toUpperCase();
}

/** Título corto para mostrar: «Ruta 13», o el nombre completo si no hay un código reconocible. */
export function routeTitle(name: string): string {
  const code = routeCode(name);
  return code ? `Ruta ${code}` : name.trim() || "Ruta";
}

export function routeIdentity(name: string): RouteIdentity {
  const code = routeCode(name) ?? "?";
  const reference = observed[code];
  if (reference) return { code, ...reference, verified: false };
  const fromJson = jsonColors[code];
  if (fromJson) return { code, primary: fromJson, source: "json_sin_verificar", verified: false };
  return { code, primary: "#64748B", source: "desconocido", verified: false };
}

/** Un borde oscuro mantiene legibles los colores claros del JSON sobre el mapa. */
export function routeHalo(color: string): "#0F294A" | "#FFFFFF" {
  const rgb = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const luminance = rgb.reduce((sum, channel, index) => {
    const linear = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    return sum + linear * [0.2126, 0.7152, 0.0722][index];
  }, 0);
  return luminance > 0.35 ? "#0F294A" : "#FFFFFF";
}
