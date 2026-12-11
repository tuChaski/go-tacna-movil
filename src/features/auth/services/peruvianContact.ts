/** Los identificadores se conservan como texto para no perder ceros iniciales. */
export const cleanDni = (value: string) => value.replace(/[^0-9]/g, "").slice(0, 8);
export const cleanMobile = (value: string) => value.replace(/^\+51[\s-]*/, "").replace(/[^0-9]/g, "").slice(0, 9);
export const validDni = (value: string) => /^[0-9]{8}$/.test(value);
export const validMobile = (value: string) => /^9[0-9]{8}$/.test(value);
