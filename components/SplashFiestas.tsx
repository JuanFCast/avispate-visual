/**
 * Entrada navideña: "¡Felices fiestas!".
 *
 * CONTINÚA la pantalla de carga de MiniPay (rediseñada el 2026-12-19 con la
 * receta de TypeRush): mismo fondo y el logo de Avíspate en el mismo sitio y
 * tamaño en que MiniPay lo deja al irse. Sobre él cae el gorro, el logo se
 * aplasta al recibirlo y el saludo sube debajo, pequeño. Unos 2 s.
 *
 * Medido en una grabación del iPhone de Juan dentro de MiniPay: fondo
 * #F1EFEE, logo centrado en la zona web (50 % / 50 %), que late entre 72 y 96
 * px y está en 72 px cuando MiniPay se va. La versión anterior (fondo amarillo
 * a pantalla completa y la abeja vectorial grande entrando volando) corría
 * escondida detrás de esa carga y aparecía ya terminada.
 *
 * El gorro es el del logo navideño de ChatGPT recortado sobre el MISMO lienzo
 * de 256 px (`public/navidad/gorro.webp`): puesto encima del logo normal cae
 * justo en la cabeza, con las antenas asomando.
 *
 * ⚠️ Lo que se mueve son CAJAS HTML (`<span>`), nunca un `<svg>` ni el `<img>`
 * suelto: en iPhone Safari un `<svg>` animado solo cambia de opacidad. Y nada
 * se pausa y se reanuda: las animaciones existen solo desde `data-splash="run"`
 * (lib/season.ts decide cuándo).
 *
 * Componente de SERVIDOR a propósito: HTML estático y CSS, cero JavaScript.
 * Siempre está en la página durante la temporada y el CSS solo lo muestra con
 * `<html data-splash>`.
 */
export default function SplashFiestas({ greeting }: { greeting: string }) {
  return (
    <div className="splash-fiestas" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <span
          key={i}
          className="sp-flake"
          style={{
            left: `${(i * 53 + 5) % 100}%`,
            width: `${4 + (i % 3) * 2}px`,
            height: `${4 + (i % 3) * 2}px`,
            animationDelay: `${((i * 7) % 12) / 10}s`,
          }}
        />
      ))}

      <span className="sp-icon">
        <span className="sp-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-avispate.webp" alt="" width={256} height={256} />
        </span>
        <span className="sp-hat">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/navidad/gorro.webp" alt="" width={256} height={256} />
        </span>
      </span>

      <p className="sp-greet">{greeting}</p>
    </div>
  );
}
