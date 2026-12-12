// La etiqueta de atribución de Celo (ERC-8021) — `lib/attribution.ts`.
//
// Tres cosas que esta prueba exige:
//
// 1. Que nuestro codificador produzca EXACTAMENTE los bytes del SDK oficial
//    (`@celo/attribution-tags`, devDependency). No se usa el SDK en la app por
//    su peso; a cambio, si algún día divergen, esto falla.
// 2. Que cada firma del jugador que mueve dinero lleve `...ATTRIBUTION`: la
//    jugada, su approve, la entrada a la Arena, su approve y el envío desde el
//    perfil. Una firma nueva sin etiqueta es actividad que Celo no nos cuenta.
// 3. Con un hash, que el código llegó de verdad a la cadena (`verifyTx`). Es la
//    comprobación que pide Celo tras la primera transacción etiquetada, y la
//    única que detecta una wallet que reescriba el calldata.
//
// Correr:  node scripts/verify-attribution.ts
//          node scripts/verify-attribution.ts 0x<hash>   (código en NEXT_PUBLIC_CELO_ATTRIBUTION_TAG)
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { toDataSuffix, fromDataSuffix, verifyTx } from "@celo/attribution-tags";
import { createPublicClient, http, concat, encodeFunctionData, parseAbi } from "viem";
import { celo } from "viem/chains";
import { attributionSuffix } from "../lib/attribution.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

let failed = 0;
function ok(name: string, condition: boolean, detail = "") {
  if (!condition) failed++;
  console.log(
    `${condition ? "  ok  " : " FALLA"} ${name}${condition ? "" : `\n         ${detail}`}`
  );
}

// 1. Mismos bytes que el SDK.
console.log("Codificador frente al SDK de Celo");
for (const code of ["celo_test1234", "celo_abcdefgh", "a", "x".repeat(32), "my_app_9"]) {
  const ours = attributionSuffix(code);
  const sdk = toDataSuffix(code);
  ok(`"${code}" da los mismos bytes`, ours === sdk, `nuestro ${ours}\n         SDK    ${sdk}`);
}
for (const bad of ["", "   ", "Celo_ABC", "con espacio", "a,b", "x".repeat(33), undefined, null]) {
  ok(`${JSON.stringify(bad)} no etiqueta (y no lanza)`, attributionSuffix(bad) === undefined);
}
ok("recorta espacios del entorno", attributionSuffix(" celo_test1234\n") === toDataSuffix("celo_test1234"));

// El sufijo pegado a un calldata real se lee de vuelta, y el calldata no cambia.
const playData = encodeFunctionData({
  abi: parseAbi(["function play(uint256 deck)"]),
  functionName: "play",
  args: [15n],
});
const tagged = concat([playData, attributionSuffix("celo_test1234")!]);
const decoded = fromDataSuffix(tagged);
ok("el SDK lee el código al final de `play(15)`", decoded?.codes?.[0] === "celo_test1234", JSON.stringify(decoded));
ok("el calldata original queda intacto al principio", tagged.startsWith(playData));
ok("el sufijo mide 31 bytes con un código de 13", (tagged.length - playData.length) / 2 === 31);

// 2. Cada firma del jugador lleva la etiqueta.
console.log("\nFirmas del jugador");
const SITES: Array<[string, number]> = [
  ["lib/pay.ts", 2], // approve + play
  ["lib/arena-join.ts", 2], // approve + join
  ["components/wallet/SendModal.tsx", 1], // transfer
];
for (const [file, expected] of SITES) {
  const src = readFileSync(join(ROOT, file), "utf8");
  const calls = src.split("writeContractAsync({").slice(1);
  ok(`${file}: ${expected} firma(s)`, calls.length === expected, `encontradas ${calls.length}`);
  calls.forEach((body, i) => {
    const args = body.slice(0, body.indexOf("})"));
    ok(`${file}: firma ${i + 1} lleva ...ATTRIBUTION`, args.includes("...ATTRIBUTION"));
  });
}

// 3. En la cadena.
const hash = process.argv[2];
if (hash) {
  console.log(`\nEn la cadena: ${hash}`);
  const expected = process.env.NEXT_PUBLIC_CELO_ATTRIBUTION_TAG?.trim();
  const client = createPublicClient({ chain: celo, transport: http() });
  const result = await verifyTx({ client, hash: hash as `0x${string}` });
  console.log("  verifyTx →", JSON.stringify(result));
  ok("la transacción lleva una etiqueta ERC-8021", result !== null);
  if (expected) {
    ok("y es la de Avíspate", Boolean(result?.codes?.includes(expected)), `esperaba ${expected}`);
  } else {
    console.log("  (sin NEXT_PUBLIC_CELO_ATTRIBUTION_TAG no se compara el código)");
  }
}

console.log(failed ? `\n${failed} fallo(s)` : "\nTodo en verde");
process.exit(failed ? 1 : 0);
