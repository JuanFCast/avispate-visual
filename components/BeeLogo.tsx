/**
 * La abejita de Avíspate. En el modo navidad (`<html data-season="navidad">`)
 * el CSS le cambia la imagen por la de la abejita con su gorro de Papá Noel
 * puesto (`/logo-avispate-navidad.webp`, hecha con ChatGPT a partir del logo).
 * El cambio es con `content: url(…)` sobre el mismo `<img>`: fuera de
 * temporada esa imagen ni se descarga, y no hay un segundo elemento que
 * esconder. Ver globals.css.
 *
 * Sin "use client": lo usan pantallas de servidor y de cliente por igual.
 */
export default function BeeLogo({ className }: { className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/logo-avispate.webp" alt="" className={`bee-logo ${className}`} />
  );
}
