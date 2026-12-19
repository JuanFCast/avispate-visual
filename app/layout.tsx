import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";
import { Providers } from "@/lib/privy-provider";
import { getServerLang, getServerT } from "@/lib/i18n/server";
import { inChristmasWindow, SEASON_INIT_SCRIPT } from "@/lib/season";
import Snow from "@/components/Snow";
import SeasonSync from "@/components/SeasonSync";
import SplashFiestas from "@/components/SplashFiestas";

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--font-fredoka",
});

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT();
  const title = t("meta.home.title");
  const description = t("meta.home.description");

  return {
    metadataBase: new URL("https://avispate.fun"),
    title,
    description,
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#FFC20E",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // El idioma se resuelve en el servidor (cookie del jugador o el del
  // dispositivo), así que el HTML ya sale traducido y `lang` es el de verdad.
  const lang = await getServerLang();
  const t = await getServerT();
  // La entrada navideña solo viaja en el HTML cerca de la temporada (fecha del
  // servidor, con un día de margen por las zonas horarias). El resto del año
  // ni un byte; quien fuerce `?navidad=1` fuera de fecha ve el modo sin ella.
  const now = Date.now();
  const splashNear =
    inChristmasWindow(new Date(now - 86_400_000)) ||
    inChristmasWindow(new Date(now + 86_400_000));

  return (
    <html
      lang={lang}
      className={`${fredoka.variable} ${nunito.variable}`}
      // `data-season` lo pone el script de abajo antes de hidratar.
      suppressHydrationWarning
    >
      <head>
        {/* Modo navidad (lib/season.ts): decidido antes de pintar, sin destello. */}
        <script dangerouslySetInnerHTML={{ __html: SEASON_INIT_SCRIPT }} />
        {/*
          Resolver DNS y TLS en paralelo con el HTML, para que la descarga no
          pague después el saludo. La regla es la que importa: SOLO orígenes que
          se piden en la carga inicial. Precargar uno que espera a que alguien
          toque un botón gasta conexión y no ahorra nada.

          `auth.privy.io` es el que más pesa de todos —Lighthouse le atribuye
          ~936 KB— y sale en cuanto arranca la home, así que va con preconnect
          entero (DNS + TCP + TLS).

          Los RPC de Celo van con dns-prefetch y no con preconnect: la home lee
          la cadena al cargar (el pozo del día y las jugadas gratis), pero esa
          lectura llega un poco después, y ahí resolver el nombre por adelantado
          es casi todo el beneficio sin ocupar una conexión desde el principio.

          Deliberadamente NO están:
          · Supabase — la app nunca lo llama desde el navegador; va por `/api`,
            que es el mismo origen. Precargarlo sería una conexión a un host
            que el cliente jamás abre.
          · WalletConnect / Reown / Coinbase — perezosos: no se piden hasta que
            alguien abre el selector de billeteras. Misma regla.
        */}
        {/* La entrada navideña pinta el logo desde el primer cuadro (continúa
            la carga de MiniPay) y el gorro cae ~2 s después: los dos tienen
            que estar ya en memoria. Solo en temporada, como la entrada. */}
        {splashNear && (
          <>
            <link rel="preload" as="image" href="/logo-avispate.webp" />
            <link rel="preload" as="image" href="/navidad/gorro.webp" />
          </>
        )}
        <link rel="preconnect" href="https://auth.privy.io" crossOrigin="" />
        <link rel="dns-prefetch" href="https://forno.celo.org" />
        <link rel="dns-prefetch" href="https://celo.drpc.org" />
      </head>
      <body>
        <Snow />
        <SeasonSync />
        {splashNear && <SplashFiestas greeting={t("splash.greeting")} />}
        <Providers lang={lang}>{children}</Providers>
      </body>
    </html>
  );
}
