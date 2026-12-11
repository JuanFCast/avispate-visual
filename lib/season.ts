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

/** Del 1-dic al 10-ene, ambos incluidos (getMonth: 11 = diciembre). */
export function inChristmasWindow(d: Date = new Date()): boolean {
  return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 10);
}

/**
 * La misma regla que `isChristmas()`, en una línea para el `<head>`. Si cambias
 * una, cambia la otra.
 */
export const SEASON_INIT_SCRIPT =
  `try{var q=new URLSearchParams(location.search).get('navidad');` +
  `if(q==='1')localStorage.setItem('${SEASON_KEY}','on');` +
  `else if(q==='0')localStorage.setItem('${SEASON_KEY}','off');` +
  `var p=localStorage.getItem('${SEASON_KEY}'),d=new Date(),` +
  `w=d.getMonth()===11||(d.getMonth()===0&&d.getDate()<=10);` +
  `if(p==='on'||(p!=='off'&&w))document.documentElement.dataset.season='navidad'}catch(e){}`;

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
