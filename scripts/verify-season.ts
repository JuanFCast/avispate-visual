// Correr: node scripts/verify-season.ts
//
// Ejecuta el SEASON_INIT_SCRIPT real (el que va en el <head>) con un reloj
// falso y comprueba los tres tiempos de la entrada navideña:
//   "1" quieta desde el primer cuadro → "run" cuando la página cargó Y pasaron
//   SPLASH_START_MIN_MS desde que se abrió la app → "out" SPLASH_MS después.
//
// Por qué importa: en la grabación del iPhone de Juan (2026-12-19) la carga de
// MiniPay tapaba la app ~2,1 s y la intro anterior, que arrancaba al pintar,
// corría entera escondida. Si alguien vuelve a arrancarla antes, esto falla.
import vm from "node:vm";
import {
  SEASON_INIT_SCRIPT,
  SEASON_KEY,
  SPLASH_KEY,
  SPLASH_MS,
  SPLASH_START_AFTER_LOAD_MS,
  SPLASH_START_MIN_MS,
  SPLASH_START_CAP_MS,
  inChristmasWindow,
} from "../lib/season.ts";

let fails = 0;
function check(ok: boolean, msg: string) {
  if (!ok) fails++;
  console.log(`${ok ? "ok  " : "FALLA"} ${msg}`);
}

interface Opts {
  date: Date;
  search?: string;
  pref?: string | null;
  seen?: boolean;
  readyState?: "loading" | "interactive" | "complete";
}

/** Un navegador de mentira: reloj, eventos y almacenamiento en memoria. */
function boot(o: Opts) {
  let now = 0;
  const timers: { at: number; fn: () => void }[] = [];
  const listeners: Record<string, (() => void)[]> = {};
  const local = new Map<string, string>();
  const session = new Map<string, string>();
  if (o.pref) local.set(SEASON_KEY, o.pref);
  if (o.seen) session.set(SPLASH_KEY, "1");
  const dataset: Record<string, string> = {};
  const FixedDate = class extends Date {
    constructor() {
      super(o.date.getTime());
    }
  };
  const storage = (m: Map<string, string>) => ({
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  });
  const sandbox = {
    document: { documentElement: { dataset }, readyState: o.readyState ?? "loading" },
    location: { search: o.search ?? "" },
    URLSearchParams,
    localStorage: storage(local),
    sessionStorage: storage(session),
    performance: { now: () => now },
    Date: FixedDate,
    Math,
    setTimeout: (fn: () => void, ms: number) => {
      timers.push({ at: now + Math.max(0, ms || 0), fn });
      return timers.length;
    },
    addEventListener: (type: string, fn: () => void) => {
      (listeners[type] ??= []).push(fn);
    },
  };
  vm.runInNewContext(SEASON_INIT_SCRIPT, sandbox);

  /** Avanza el reloj disparando los temporizadores en orden. */
  function advanceTo(t: number) {
    for (;;) {
      timers.sort((a, b) => a.at - b.at);
      const next = timers[0];
      if (!next || next.at > t) break;
      timers.shift();
      now = next.at;
      next.fn();
    }
    now = t;
  }
  function fire(type: string) {
    const fns = listeners[type] ?? [];
    listeners[type] = [];
    fns.forEach((fn) => fn());
  }
  /** Momento exacto (ms) en que `splash` toma cada valor. */
  function timeline(until: number, events: Record<number, string> = {}) {
    const seen: { t: number; v: string | undefined }[] = [
      { t: now, v: dataset.splash },
    ];
    for (let t = now + 1; t <= until; t++) {
      advanceTo(t);
      if (events[t]) fire(events[t]);
      const last = seen[seen.length - 1];
      if (dataset.splash !== last.v) seen.push({ t, v: dataset.splash });
    }
    return seen;
  }
  return { dataset, session, advanceTo, fire, timeline };
}

const DIC = new Date(2026, 11, 19, 10);
const MAR = new Date(2026, 2, 10, 10);
const at = (tl: { t: number; v: string | undefined }[], v: string | undefined) =>
  tl.find((x) => x.v === v)?.t;

// 1. En temporada: quieta desde el primer cuadro.
{
  const b = boot({ date: DIC });
  check(b.dataset.season === "navidad", "en diciembre enciende la temporada");
  check(b.dataset.splash === "1", 'la entrada empieza QUIETA ("1") desde el primer cuadro');
  check(b.session.get(SPLASH_KEY) === "1", "marca la sesión: una sola vez");
}

// 2. Página que carga rápido (load a los 600 ms): espera al mínimo medido.
{
  const b = boot({ date: DIC });
  const tl = b.timeline(6000, { 600: "load" });
  const run = at(tl, "run");
  check(
    run === SPLASH_START_MIN_MS,
    `load a los 600 ms → arranca a los ${SPLASH_START_MIN_MS} ms (fue ${run})`
  );
  check(run !== undefined && run >= 2140, "nunca antes de que se vaya la carga de MiniPay (2,14 s medidos)");
  const out = at(tl, "out");
  check(out === (run ?? 0) + SPLASH_MS - 300, `sale SPLASH_MS - 300 ms después de arrancar (fue ${out})`);
  check(at(tl, undefined) === (out ?? 0) + 300 && tl[tl.length - 1].v === undefined, "y se quita del todo 300 ms después");
  check(tl[0].v === "1" && tl[1].v === "run" && tl[2].v === "out", 'orden "1" → "run" → "out"');
}

// 3. Página lenta (load a los 3 s): arranca tras el load, no antes.
{
  const b = boot({ date: DIC });
  const tl = b.timeline(8000, { 3000: "load" });
  const run = at(tl, "run");
  check(
    run === 3000 + SPLASH_START_AFTER_LOAD_MS,
    `load a los 3 s → arranca ${SPLASH_START_AFTER_LOAD_MS} ms después (fue ${run})`
  );
}

// 4. El load nunca llega: arranca igual en el tope.
{
  const b = boot({ date: DIC });
  const tl = b.timeline(SPLASH_START_CAP_MS + 100);
  check(at(tl, "run") === SPLASH_START_CAP_MS, `sin load, arranca en el tope de ${SPLASH_START_CAP_MS} ms`);
}

// 5. La página ya estaba cargada al correr el script.
{
  const b = boot({ date: DIC, readyState: "complete" });
  const tl = b.timeline(4000);
  check(at(tl, "run") === SPLASH_START_MIN_MS, "con la página ya cargada, igual espera el mínimo");
}

// 6. Un toque antes de arrancar la cierra y ya no arranca.
{
  const b = boot({ date: DIC });
  const tl = b.timeline(6000, { 500: "load", 1000: "pointerdown" });
  check(at(tl, "out") === 1000, "el primer toque la cierra al instante");
  check(at(tl, "run") === undefined, "y después de cerrada no vuelve a arrancar");
}

// 7. Segunda carga en la misma sesión, preferencia apagada y fuera de fecha.
{
  const b = boot({ date: DIC, seen: true });
  check(b.dataset.splash === undefined && b.dataset.season === "navidad", "segunda vez en la sesión: temporada sí, entrada no");
  const off = boot({ date: DIC, pref: "off" });
  check(off.dataset.season === undefined && off.dataset.splash === undefined, "apagada en el perfil: ni temporada ni entrada");
  const march = boot({ date: MAR });
  check(march.dataset.season === undefined, "en marzo no hay temporada");
  const forced = boot({ date: MAR, search: "?navidad=1" });
  check(forced.dataset.season === "navidad", "?navidad=1 la fuerza fuera de fecha");
}

// 8. La regla de fechas del <head> es la misma que inChristmasWindow().
{
  let same = true;
  for (let d = new Date(2026, 0, 1); d.getFullYear() === 2026; d.setDate(d.getDate() + 1)) {
    const b = boot({ date: new Date(d) });
    if ((b.dataset.season === "navidad") !== inChristmasWindow(new Date(d))) same = false;
  }
  check(same, "el script del <head> y inChristmasWindow() coinciden los 365 días");
}

console.log(fails ? `\n${fails} FALLAS` : "\ntodo bien");
process.exit(fails ? 1 : 0);
