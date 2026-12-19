/**
 * Temporadas de la app. Hoy solo una: Navidad.
 *
 * Se enciende sola del 1 de diciembre al 10 de enero, con la fecha del
 * TELÉFONO del jugador, y se apaga sola el 11 de enero: no hace falta
 * desplegar nada para quitarla. Encima de las fechas:
 *   · el jugador puede apagarla (o encenderla) en el perfil — localStorage;
 *   · `?navidad=1` / `?navidad=0` en la URL la fuerza, para probar fuera de
 *     fecha, y queda guardado.
 *
 * Lo que cambia es todo CSS: `<html data-season="navidad">` enciende el gorro
 * de la abejita y la nieve (ver globals.css). El atributo lo pone
 * `SEASON_INIT_SCRIPT` en el `<head>` ANTES de pintar, así no hay destello.
 * Idea tomada del modo navidad de Frontle.
 *
 * Sin imports: el layout (componente de servidor) lee el script de aquí.
 */

export const SEASON_KEY = "avispate:navidad"; // "on" | "off" | ausente = por fecha
export const SEASON_EVENT = "avispate-season";
/** sessionStorage: la entrada "¡Felices fiestas!" ya se vio en esta sesión. */
export const SPLASH_KEY = "avispate:splash-fiestas";
/**
 * Lo que dura la entrada (components/SplashFiestas.tsx) desde que ARRANCA
 * (`data-splash="run"`), con sus 300 ms de salida.
 */
export const SPLASH_MS = 2500;
/** Nunca antes de este tiempo tras el evento `load`. */
export const SPLASH_START_AFTER_LOAD_MS = 250;
/**
 * Y nunca antes de este tiempo desde que se abrió la app (`performance.now()`
 * cuenta desde el inicio de la navegación).
 *
 * MEDIDO cuadro a cuadro en una grabación del iPhone de Juan dentro de MiniPay
 * (2026-12-19, 59,4 fps): la pantalla de carga de MiniPay empieza a irse a los
 * 1,92 s de abrir y ya no está a los 2,14 s. La intro anterior arrancaba al
 * pintar (~0,5 s): corría entera escondida y Juan solo veía el último segundo,
 * con la abeja ya aterrizada. TypeRush midió ~1,7 s en su caso; aquí se deja
 * margen sobre los 2,14 s porque el gorro empieza a caer 0,1 s después.
 */
export const SPLASH_START_MIN_MS = 2200;
/** Tope: si `load` no llega (algún recurso colgado), arranca igual a los 7 s. */
export const SPLASH_START_CAP_MS = 7000;

/** Del 1-dic al 10-ene, ambos incluidos (getMonth: 11 = diciembre). */
export function inChristmasWindow(d: Date = new Date()): boolean {
  return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 10);
}

/**
 * La misma regla que `isChristmas()`, en una línea para el `<head>`. Si cambias
 * una, cambia la otra (`scripts/verify-season.ts` las compara).
 *
 * Además enciende la entrada "¡Felices fiestas!" UNA vez por sesión, en tres
 * tiempos (receta de TypeRush, que ya pasó por el iPhone de Juan):
 *   · `data-splash="1"`: se ve QUIETA — el fondo y el icono de la pantalla de
 *     carga de MiniPay, en el mismo sitio y tamaño. El gorro y el saludo,
 *     ocultos y SIN animación: nada se pausa y se reanuda, porque al reanudar
 *     Safari de iPhone a veces se salta el movimiento.
 *   · `data-splash="run"`: cuando se cumplen LAS DOS: la página terminó de
 *     cargar (+SPLASH_START_AFTER_LOAD_MS) y pasaron SPLASH_START_MIN_MS desde
 *     que se abrió la app. Tope de SPLASH_START_CAP_MS por si `load` no llega.
 *   · `data-splash="out"`: a los SPLASH_MS de arrancar, o al primer toque; 300
 *     ms en los que la capa sigue tapando, para que ese toque no caiga en un
 *     botón de la app.
 */
export const SEASON_INIT_SCRIPT =
  `try{var r=document.documentElement,q=new URLSearchParams(location.search).get('navidad');` +
  `if(q==='1')localStorage.setItem('${SEASON_KEY}','on');` +
  `else if(q==='0')localStorage.setItem('${SEASON_KEY}','off');` +
  `var p=localStorage.getItem('${SEASON_KEY}'),d=new Date(),` +
  `w=d.getMonth()===11||(d.getMonth()===0&&d.getDate()<=10);` +
  `if(p==='on'||(p!=='off'&&w)){r.dataset.season='navidad';` +
  `if(!sessionStorage.getItem('${SPLASH_KEY}')){sessionStorage.setItem('${SPLASH_KEY}','1');r.dataset.splash='1';` +
  `var e=function(){var v=r.dataset.splash;if(v==='1'||v==='run'){r.dataset.splash='out';setTimeout(function(){delete r.dataset.splash},300)}};` +
  `var g=function(){if(r.dataset.splash==='1'){r.dataset.splash='run';setTimeout(e,${SPLASH_MS - 300})}};` +
  `var s=function(){var n=performance.now();setTimeout(g,Math.max(${SPLASH_START_AFTER_LOAD_MS},${SPLASH_START_MIN_MS}-n))};` +
  `document.readyState==='complete'?s():addEventListener('load',s);` +
  `setTimeout(g,${SPLASH_START_CAP_MS});` +
  `addEventListener('pointerdown',e,{capture:true,once:true})}}}catch(x){}`;

function readPref(): string | null {
  try {
    return window.localStorage.getItem(SEASON_KEY);
  } catch {
    return null;
  }
}

/** ¿Está encendida ahora? (preferencia del jugador, si no, la fecha). */
export function isChristmas(): boolean {
  const p = readPref();
  if (p === "on") return true;
  if (p === "off") return false;
  return inChristmasWindow();
}

/**
 * Encender o apagar desde el perfil. Volver a "encendido" dentro de la fecha
 * borra la preferencia, para que el 11 de enero se apague sola aunque la
 * hayan tocado.
 */
export function setChristmas(on: boolean): void {
  try {
    if (on && inChristmasWindow()) window.localStorage.removeItem(SEASON_KEY);
    else window.localStorage.setItem(SEASON_KEY, on ? "on" : "off");
  } catch {
    // Sin localStorage, el cambio dura lo que dure la página.
  }
  if (on) document.documentElement.dataset.season = "navidad";
  else delete document.documentElement.dataset.season;
  window.dispatchEvent(new Event(SEASON_EVENT));
}
