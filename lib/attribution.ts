/**
 * Etiqueta de atribución de Celo (ERC-8021).
 *
 * Celo reparte crédito —y, según anuncian, recompensas futuras— contando las
 * transacciones que llevan el código de cada app al final del calldata. El
 * código de Avíspate lo emitió Celo el 2026-12-11 y vive en
 * `NEXT_PUBLIC_CELO_ATTRIBUTION_TAG`, no aquí: el repo es público y Celo pidió
 * no publicarlo (en la cadena y en el JS servido se ve igual, eso no se evita).
 * Sin la variable no se etiqueta nada y todo funciona como antes.
 *
 * Por qué el contrato no se entera: Solidity decodifica los argumentos que
 * espera y deja de leer. Ni `AvispatePot`, ni `ArenaEscrow`, ni el ERC-20 de
 * USDT usan `msg.data` ni tienen `fallback`. Y el servidor verifica las jugadas
 * y las sillas por los EVENTOS del recibo (`lib/onchain.ts`,
 * `lib/arena-escrow.ts`), nunca por el calldata, así que unos bytes de más al
 * final no cambian qué se acepta.
 *
 * Por qué no se usa `@celo/attribution-tags` aquí: para codificar 31 bytes, el
 * SDK mete en el bundle 74 kB minificados (21 kB gzip) —trae los decodificadores
 * de ERC-4337 y una copia propia de `ox`— y esta función va en la pantalla de
 * jugar, que es la que mide MiniPay. El SDK queda como devDependency:
 * `scripts/verify-attribution.ts` exige que este codificador produzca
 * exactamente los mismos bytes que el suyo, y con un hash comprueba en la
 * cadena que el código llegó.
 *
 * Formato (esquema 0): `[código][largo: 1 byte][esquema: 0x00][marcador: 16 bytes]`.
 */

/** Marcador ERC-8021: lo que un indexador busca al final del calldata. */
const ERC_8021_MARKER = "80218021802180218021802180218021";

/** Lo mismo que acepta el SDK de Celo: minúsculas, dígitos y `_`, 1–32. */
const CODE_RE = /^[a-z0-9_]{1,32}$/;

/**
 * El sufijo para un código, o `undefined` si no hay código o no es válido.
 * No lanza: un código mal escrito en el entorno no puede impedir jugar.
 */
export function attributionSuffix(
  code: string | undefined | null
): `0x${string}` | undefined {
  const clean = code?.trim();
  if (!clean || !CODE_RE.test(clean)) return undefined;
  // Solo ASCII por la regex: un carácter, un byte.
  let hex = "";
  for (const ch of clean) hex += ch.charCodeAt(0).toString(16).padStart(2, "0");
  const length = clean.length.toString(16).padStart(2, "0");
  return `0x${hex}${length}00${ERC_8021_MARKER}`;
}

/**
 * Para esparcir en cada `writeContractAsync` que firma el jugador:
 * `{ ...ATTRIBUTION }`. Vacío si no hay código, así que no cambia nada.
 *
 * `process.env.NEXT_PUBLIC_…` escrito así, entero, porque Next lo reemplaza por
 * su valor al compilar; leído de otra forma llegaría `undefined` al navegador.
 */
const SUFFIX = attributionSuffix(process.env.NEXT_PUBLIC_CELO_ATTRIBUTION_TAG);

export const ATTRIBUTION: { dataSuffix?: `0x${string}` } = SUFFIX
  ? { dataSuffix: SUFFIX }
  : {};
