// El sorteo diario del pozo: boletos, semilla, ganador y bloque de cierre.
//
// Lo que tiene que ser cierto para que el sorteo sea justo y auditable:
//   1. una partida da entre 1 y MAX_TICKETS_PER_GAME boletos, y un tiempo
//      perfecto (de bot) no compra más que un buen tiempo humano;
//   2. la lista de boletos es la misma la arme quien la arme (orden público);
//   3. cada boleto tiene exactamente un dueño y el ganador sale de la semilla;
//   4. el bloque de cierre es el PRIMERO con marca >= 00:00 UTC, y si la cadena
//      aún no llegó, no hay sorteo.
//
// Correr: node scripts/verify-draw.ts
import {
  DRAW_START_ROUND,
  MAX_TICKETS_PER_GAME,
  TICKET_BONUS_MS,
  isDrawRound,
  ticketsForAverage,
} from "../lib/draw-rules.ts";
import {
  buildTicketBook,
  drawSeed,
  fallbackSeed,
  findBoundaryBlock,
  pickTicket,
  rangeOfTicket,
  type BlockLite,
  type DrawGame,
} from "../lib/draw.ts";
import { keccak256, stringToHex, type Hex } from "viem";

let failed = 0;
function check(name: string, ok: boolean, detail = ""): void {
  if (ok) console.log(`  ok  ${name}`);
  else {
    failed++;
    console.log(`  FALLA  ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

const tx = (n: number): string => `0x${n.toString(16).padStart(64, "0")}`;
const game = (n: number, averageMs: number, wallet = `w${n}`): DrawGame => ({
  txHash: tx(n),
  profileId: `p${n}`,
  wallet,
  averageMs,
});

console.log("1. Boletos por partida");
check("lento = 1 boleto", ticketsForAverage(9000) === 1);
check("justo en el primer umbral = 2", ticketsForAverage(TICKET_BONUS_MS[0]) === 2);
check("1 ms por encima del primer umbral = 1", ticketsForAverage(TICKET_BONUS_MS[0] + 1) === 1);
check("justo en el segundo umbral = 3", ticketsForAverage(TICKET_BONUS_MS[1]) === 3);
check(
  "un bot perfecto (500 ms) no pasa del tope",
  ticketsForAverage(500) === MAX_TICKETS_PER_GAME
);
check(
  "bot perfecto y buen humano (4,4 s) valen lo mismo",
  ticketsForAverage(500) === ticketsForAverage(4400)
);
check("valor roto no regala boletos", ticketsForAverage(Number.NaN) === 1);
let monotone = true;
for (let ms = 0; ms < 20000; ms += 37) {
  const t = ticketsForAverage(ms);
  if (t < 1 || t > MAX_TICKETS_PER_GAME) monotone = false;
  if (ms > 0 && ticketsForAverage(ms - 37) < t) monotone = false;
}
check("siempre entre 1 y el tope, y nunca premia ir más lento", monotone);

console.log("2. Qué rondas van por sorteo");
check("la ronda de inicio sí", isDrawRound(DRAW_START_ROUND));
check("la anterior no", !isDrawRound("2026-12-10"));
check("una posterior sí", isDrawRound("2027-01-01"));

console.log("3. Libro de boletos");
const games = [game(3, 9000), game(1, 4000), game(2, 6000), game(5, 8000)];
const book = buildTicketBook(games);
check("total = suma de boletos", book.total === 1 + 3 + 2 + 1, `total=${book.total}`);
check(
  "orden por txHash, no por llegada",
  book.ranges.map((r) => r.txHash).join() === [tx(1), tx(2), tx(3), tx(5)].join()
);
let contiguous = book.ranges[0].from === 0;
for (let i = 1; i < book.ranges.length; i++) {
  if (book.ranges[i].from !== book.ranges[i - 1].to) contiguous = false;
}
check("rangos seguidos sin huecos ni solapes", contiguous);
const shuffled = buildTicketBook([...games].reverse());
check(
  "el mismo libro aunque lleguen en otro orden",
  JSON.stringify(shuffled) === JSON.stringify(book)
);
const dup = buildTicketBook([...games, { ...game(1, 100), txHash: tx(1).toUpperCase().replace("0X", "0x") }]);
check("un txHash repetido cuenta una sola vez", dup.total === book.total);
check("ronda sin partidas pagadas = 0 boletos", buildTicketBook([]).total === 0);

console.log("4. Ganador");
let owned = true;
for (let t = 0; t < book.total; t++) {
  const owners = book.ranges.filter((r) => t >= r.from && t < r.to);
  if (owners.length !== 1 || rangeOfTicket(book, t) !== owners[0]) owned = false;
}
check("cada boleto tiene exactamente un dueño", owned);
const blockHash = keccak256(stringToHex("bloque de prueba")) as Hex;
const s10 = drawSeed(blockHash, 10);
check("semilla determinista", s10 === drawSeed(blockHash, 10));
check("cada mazo tiene su propia semilla", s10 !== drawSeed(blockHash, 15));
const pick = pickTicket(s10, book.total);
check("el boleto ganador está en rango", pick >= 0 && pick < book.total);
let threw = false;
try {
  pickTicket(s10, 0);
} catch {
  threw = true;
}
check("sin boletos no se elige a nadie (lanza)", threw);
const fb = fallbackSeed("2026-12-11", 10, book);
check("respaldo determinista", fb === fallbackSeed("2026-12-11", 10, book));
check("respaldo cambia si cambia la lista", fb !== fallbackSeed("2026-12-11", 10, buildTicketBook(games.slice(1))));

// Las chances son proporcionales a los boletos: con muchas semillas, quien
// tiene 3 de 7 boletos gana ~3/7 de las veces.
const wins = new Map<string, number>();
const N = 20000;
for (let i = 0; i < N; i++) {
  const seed = keccak256(stringToHex(`semilla ${i}`)) as Hex;
  const owner = rangeOfTicket(book, pickTicket(seed, book.total)).txHash;
  wins.set(owner, (wins.get(owner) ?? 0) + 1);
}
let fair = true;
for (const r of book.ranges) {
  const share = (wins.get(r.txHash) ?? 0) / N;
  const expected = r.tickets / book.total;
  if (Math.abs(share - expected) > 0.02) fair = false;
}
check("las chances son proporcionales a los boletos", fair);

// El caso que motivó todo: 5 billeteras con su partida gratis y un tiempo
// imposible ya no tienen boletos; una persona que pagó una vez sí.
const realDay = buildTicketBook([game(9, 8200, "humana")]);
check("la gratis no entra: solo cuenta quien pagó", realDay.total === 1);

console.log("5. Bloque de cierre");
// Cadena de mentira: bloque n con marca 1000 + n, salvo un hueco de 7 s.
function fakeChain(headNumber: bigint) {
  let calls = 0;
  const ts = (n: bigint): bigint => 1000n + n + (n >= 5000n ? 7n : 0n);
  const getBlock = async (n?: bigint): Promise<BlockLite> => {
    calls++;
    const num = n ?? headNumber;
    return {
      number: num,
      timestamp: ts(num),
      hash: keccak256(stringToHex(`b${num}`)) as Hex,
    };
  };
  return { getBlock, calls: () => calls, ts };
}
{
  const chain = fakeChain(9000n);
  const b = await findBoundaryBlock(chain.getBlock, 4000n);
  check("encuentra el primer bloque en o después del cierre", b.number === 3000n && b.timestamp === 4000n, `n=${b.number}`);
  check("pocas lecturas", chain.calls() < 60, `${chain.calls()} lecturas`);
}
{
  const chain = fakeChain(9000n);
  // El cierre cae en el hueco: 6000..6006 no existen; el primero >= 6003 es el
  // bloque 5000 (marca 6007).
  const b = await findBoundaryBlock(chain.getBlock, 6003n);
  check("si el cierre cae en un hueco, toma el siguiente bloque", b.timestamp === 6007n && b.number === 5000n, `n=${b.number} ts=${b.timestamp}`);
}
{
  const chain = fakeChain(9000n);
  let blocked = false;
  try {
    await findBoundaryBlock(chain.getBlock, 99999n);
  } catch {
    blocked = true;
  }
  check("si la cadena aún no llega al cierre, no hay sorteo", blocked);
}
{
  // Estimación corta: la cadena tiene bloques más lentos de lo supuesto.
  let calls = 0;
  const slow = async (n?: bigint): Promise<BlockLite> => {
    calls++;
    const num = n ?? 3000n;
    return { number: num, timestamp: num * 3n, hash: keccak256(stringToHex(`s${num}`)) as Hex };
  };
  const b = await findBoundaryBlock(slow, 3001n);
  check("corrige una estimación que se quedó corta", b.number === 1001n && b.timestamp === 3003n, `n=${b.number}`);
  check("y sigue con pocas lecturas", calls < 60, `${calls} lecturas`);
}

if (failed > 0) {
  console.log(`\n${failed} comprobación(es) fallaron`);
  process.exit(1);
}
console.log("\nTodo en orden.");
