/**
 * Todos los textos visibles de Avíspate, en inglés y español.
 *
 * El inglés es la base: `en` define las claves y `es` está obligado por el tipo
 * a traducirlas todas, así que una clave nueva sin traducir no compila. El
 * idioma por defecto es el inglés porque la base de usuarios de MiniPay lo es;
 * el español entra solo cuando el dispositivo lo pide.
 *
 * Los textos con negrita o enlaces en medio se parten en varias claves
 * (`.a`, `.strong`, `.b`) en lugar de meter HTML aquí.
 *
 * Interpolación: `{nombre}` se reemplaza con lo que pase el llamador.
 */

export const en = {
  /* ------------------------------- Comunes ------------------------------- */
  "common.close": "Close",
  "common.cancel": "Cancel",
  "common.retry": "Try again",
  "common.loading": "Loading…",
  "common.continue": "Continue",
  "common.next": "Next",
  "common.done": "Done",
  "common.free": "free",
  "common.back": "Back",
  // El botón está apagado porque la app todavía está arrancando, no porque
  // falte algo por hacer. Decirlo evita el toque repetido.
  "common.warming": "One moment…",
  "common.back_to_profile": "← Back to profile",
  "common.view_ranking": "View ranking",
  "common.live_stats": "Live stats",

  /* ------------------------------- Metadata ------------------------------ */
  "meta.home.title": "Avíspate",
  "meta.home.description":
    "Avíspate! Find the symbol two cards have in common and burn through your deck at full speed.",
  "meta.stats.title": "Live stats · Avíspate",
  "meta.stats.description":
    "How many people play Avíspate, how fast, how much is paid out in prizes and what happens on-chain. Public data, no sign-in.",
  "meta.history.title": "Winners history · Avíspate",
  "meta.history.description":
    "Who won each Avíspate round, how much they took home and how the payout went.",
  "meta.arena.title": "Multiplayer arena · Avíspate",
  "meta.arena.description":
    "Play Avíspate live against other people and win the pot. Entries of 0.10, 0.50 and 1 USDT. Coming soon.",
  "meta.arena.create.title": "New room · Avíspate",
  "meta.arena.join.title": "Join with a code · Avíspate",
  "meta.arena.room.title": "Room {code} · Avíspate",
  "meta.arena.match.title": "Match {code} · Avíspate",
  "meta.terms.title": "Terms · Avíspate",
  "meta.privacy.title": "Privacy · Avíspate",
  "meta.about.title": "About · Avíspate",

  /* ------------------------------ Navegación ----------------------------- */
  "nav.aria": "Main navigation",
  "nav.play": "Play",
  "nav.history": "History",
  "nav.profile": "Profile",

  /* -------------------------------- Sonido ------------------------------- */
  "sound.unmute": "Unmute",
  "sound.mute": "Mute",

  /* -------------------------------- Idioma ------------------------------- */
  "lang.aria": "Language",
  "lang.en": "English",
  "lang.es": "Español",

  /* -------------------------------- Partida ------------------------------ */
  "game.slot.base": "Base",
  "game.slot.mine": "Your card",
  "game.stat.time": "time",
  "game.stat.cards": "cards",
  "game.stat.errors": "misses",
  "game.hud.round": "Round {current} of {total}",

  /* ------------------------- Errores del flujo de pago ------------------- */
  "pay.error.rejected": "You cancelled the signature for this game.",
  // Sin "gas": MiniPay prohíbe la palabra en texto de cara al jugador. Se dice
  // "network fee" / "tarifa de red", que además se entiende mejor.
  //
  // La ENTRADA y la TARIFA DE RED se avisan por separado, y no por gusto: a un
  // jugador con USDT de sobra le decíamos "no tienes USDT" cuando lo que le
  // faltaba era CELO. Mandarlo a recargar el token equivocado es peor que no
  // decirle nada.
  "pay.error.insufficient": "Not enough USDT for the entry ({fee} USDT).",
  "pay.error.fee_usdt":
    "You don't have enough USDT left to cover the network fee. Top up a little and try again.",
  "pay.error.fee_celo":
    "The network charges its fee in CELO and your wallet has none. Top up a little CELO and try again.",
  "pay.error.not_configured":
    "The game isn't available yet (contract not configured).",
  "pay.error.no_wallet": "Connect a wallet or sign in with your email.",
  /* Situaciones que PARAN el cobro. Todas dicen si hubo cobro o no, porque es
     lo primero que quiere saber quien las lee. */
  "pay.block.reconnect":
    "We need to reconnect your wallet. It may be locked or disconnected. Nothing was charged.",
  "pay.block.account_changed":
    "Your wallet switched to a different account ({address}). We'll check your name again before charging anything. Nothing was charged.",
  /* Distinto de `account_changed`: aquello es "cambiaste a mitad", esto es
     "esta cuenta no es la tuya". Se nombra la que manda —la que cobra los
     premios— porque la respuesta es conectar ESA, no una cualquiera. */
  "pay.block.wrong_wallet":
    "This account's wallet is {canonical}, and you have {connected} connected. Connect yours to play — it's the one that collects your prizes. Nothing was charged.",
  // No es un rechazo: es que aún no sabemos de quién es la cuenta, y cobrar sin
  // saberlo es exactamente lo que no se puede hacer.
  "pay.block.checking":
    "One moment — we're checking your account before charging anything. Try again in a second.",
  "pay.block.needs_name":
    "Pick a name for this wallet before you play, so your score can be saved. Nothing was charged.",
  "pay.block.name_taken_unknown":
    "That name is already linked to another wallet. If it's yours, connect it; otherwise pick a different name. Nothing was charged.",
  "pay.block.resume":
    "Your game is already paid for — we just couldn't register it. Do not pay again: finish registering it.",
  // Las dos de abajo son las mismas sin dirección, para MiniPay: allí está
  // prohibido mostrarla, ni recortada.
  "pay.block.wrong_wallet_plain":
    "This account belongs to a different wallet than the one open here. Use your account's wallet to play — it's the one that collects your prizes. Nothing was charged.",
  "pay.block.payer_mismatch_plain":
    "The payment came from a different wallet than the one we had. Open that one to finish. You have not been charged twice.",
  /* ---- Arena con entrada: pagar la silla ---- */
  "arena.pay.title": "Pay your entry to take your seat",
  "arena.pay.support":
    "{entry} USDT goes into the pot. The winner takes it minus the {commission}% house cut. Nobody sits without paying — not even the host.",
  "arena.pay.button": "Pay {entry} USDT and sit",
  "arena.pay.finish": "Finish taking my seat",
  "arena.pay.already_paid":
    "Your entry is already paid — only the registration is missing. Do not pay again.",
  "arena.pay.stage.checking": "Checking your wallet…",
  "arena.pay.stage.approving": "Authorizing USDT for your next games…",
  "arena.pay.stage.confirm": "Confirm in your wallet…",
  "arena.pay.stage.confirming": "Confirming on Celo…",
  "arena.pay.stage.registering": "Registering your seat…",
  "arena.pay.stage.claiming": "Claiming your seat…",
  "arena.pay.seated": "You're in. Your seat is paid.",
  // Estos dos dicen SIEMPRE que no se vuelve a pagar: el dinero ya salió y lo
  // único que falta es contarlo.
  "arena.pay.registered_failed":
    "You paid, but we couldn't register your seat yet. Do not pay again — try again in a moment.",
  "arena.pay.seat_failed":
    "You paid, but we couldn't hand you your seat yet. Do not pay again — try again in a moment.",
  "arena.pay.no_storage":
    "We can't save your seat key on this device, so we won't take your money. Turn off private browsing or free up storage and try again.",
  "arena.pay.approve_pending":
    "Your USDT approval is still confirming on Celo. You have not been charged — wait a moment and try again.",
  "pay.action.connect": "Change or connect wallet",
  "pay.action.retry": "Try again",
  "pay.action.another_name": "Use a different name",
  "pay.action.resume": "Finish registering my game",
  "pay.action.discard": "Discard it and play again",
  "pay.block.pending_waiting":
    "Your game is paid for and the network hasn't confirmed it yet. We keep checking — don't pay again.",
  "pay.block.pending_unknown":
    "We can't find that transaction on the network: several Celo nodes say it never arrived, so most likely you were not charged. You can discard it and play again.",
  "pay.error.reverted":
    "That transaction failed on the network, so you were not charged. You can play again.",
  "pay.error.generic": "We couldn't register the game. Try again.",
  "pay.error.unavailable":
    "The game isn't available yet (contract not configured, or no wallet connected).",
  "pay.register.retry":
    "Your payment went through, but we couldn't tell the server. It's saved on this device and will be sent on its own: check your connection and open the app again. Do not pay again.",
  "pay.register.rejected":
    "The server didn't accept this game. Write to hi@casgostudio.com with the time and your wallet and we'll look into it.",

  /* ----------------------- Pasos del botón de jugar ---------------------- */
  "stage.checking": "Checking your name…",
  "stage.switching": "Switching to Celo…",
  "stage.confirm": "Confirm in your wallet…",
  "stage.approving": "Authorizing USDT for your next plays…",
  "stage.confirming": "Confirming on Celo…",
  "stage.registering": "Registering game…",
  "stage.starting": "Setting up…",

  /* --------------------------------- Lobby ------------------------------- */
  "lobby.aria": "Daily challenge",
  "lobby.prize.preparing": "Prize on the way",
  "lobby.addcash": "Top up USDT",
  "lobby.addfunds": "Add funds",
  "lobby.howto": "See how to play",
  "deck.label": "Cards in the deck",

  "cta.checking.support": "Checking your entry…",
  "cta.checking.label": "Getting ready…",
  // El perfil no cargó. No se le pide alias a quien ya tiene uno: se reintenta.
  "cta.profile_failed.support":
    "We couldn't load your account. Your name and your wallet are safe.",
  "cta.profile_failed.label": "Try again",
  "cta.free.support": "Your free game on this deck is ready today.",
  "cta.free.label": "Play free",
  "cta.paid.support": "Entry {fee} USDT · 80% goes to the prize.",
  "cta.paid.label": "Play for {fee} USDT",
  "cta.alias.support": "Pick your alias to save your score.",
  "cta.alias.label": "Continue",
  "cta.login.support": "Sign in to check your free game.",
  "cta.login.label": "Start",
  // Wallet conectada pero sin sesión: falta la firma, que es gratis y no mueve
  // fondos. Se dice para que nadie crea que le van a cobrar por entrar.
  "cta.sign.support": "Confirm it's you to finish signing in. It's free.",
  "cta.sign.label": "Sign in with your wallet",
  "cta.resume.support": "Your game is paid. It only needs registering.",
  "cta.resume.label": "Finish registering",
  "cta.paying.free": "This game is free. Just confirm in your wallet.",
  "cta.paying.paid": "Confirm the {fee} USDT payment in your wallet.",
  // La wallet embebida tarda unos segundos en existir. Contarlo es la
  // diferencia entre esperar tranquilo y recargar la página a ver si arranca.
  "cta.wallet.creating.support":
    "We're setting up your wallet. It only takes a few seconds.",
  "cta.wallet.creating.label": "Setting up your wallet…",
  "cta.wallet.connecting.support": "Connecting your wallet…",
  "cta.wallet.stuck.support":
    "Your wallet is taking longer than usual. No need to reload the page.",
  "cta.wallet.stuck.label": "Try again",
  "cta.wallet.external.support":
    "You signed in with your own wallet and it isn't connected right now.",
  "cta.wallet.external.label": "Connect your wallet",

  /* --------------------------- Arena multijugador ------------------------ */
  "arena.aria": "Multiplayer arena",
  "arena.title": "Multiplayer arena",
  "arena.support": "Play live and win the pot",
  "arena.cta": "Enter Arena",
  "arena.lead": "Compete, empty your deck and take the pot",
  "arena.choose.aria": "How you want to play",
  "arena.way.create.title": "Create a room",
  "arena.way.create.text":
    "You set the room up and share a 6-character code with your friends.",
  "arena.way.join.title": "Join with a code",
  "arena.way.join.text": "You already have a friend's code.",
  "arena.setup.aria": "Room setup",
  "arena.entry.label": "Entry per player",
  "arena.players.label": "Players",
  "arena.players.unit": "players",
  "arena.prize.pot": "Total pot",
  "arena.prize.fee": "Fee (20%)",
  "arena.prize.winner": "The winner takes",
  "arena.howto.open": "How it's played",
  "arena.howto.title": "How the Arena is played",
  "arena.howto.s1.title": "Everyone starts at the same time",
  "arena.howto.s1.text":
    "The room starts when everyone's ready, and all of you get the same number of cards.",
  "arena.howto.s2.title": "Find the symbol that repeats",
  "arena.howto.s2.text":
    "Your card and the one in the middle always share exactly one symbol. Tap it and you drop a card.",
  "arena.howto.s3.title": "First one with no cards wins",
  "arena.howto.s3.text":
    "Whoever empties their deck first takes the pot, minus the 20% fee. It lands in their wallet.",
  "arena.howto.note":
    "It's the same game as the daily challenge — here you're racing other people instead of the clock.",

  /* -------------------- Cartas por jugador (duración) -------------------- */
  "cards.label": "Cards per player",
  "cards.each": "{n} each",
  "cards.less": "One card less",
  "cards.more": "One card more",
  "cards.presets.aria": "Length shortcuts",
  "cards.preset.short": "Quick",
  "cards.preset.mid": "Medium",
  "cards.preset.long": "Long",
  "cards.summary.in_play": "In play",
  "cards.summary.time": "Runs about",
  "cards.summary.minutes": "{n} min",

  /* --------------------------- Crear sala (P2) --------------------------- */
  "create.title": "Set up the room",
  "create.lead": "You're the host: what you pick here is what everyone plays.",
  "create.note": "Nothing is charged yet: the pot is an estimate.",

  /* ----------------------- Entrar con código (P3) ------------------------ */
  "join.title": "Join with a code",
  "join.lead": "The host sets the entry, the players and the cards.",
  "join.hint": "6 characters: letters and numbers.",
  "join.cta": "Find room",
  "join.error.not_found": "We couldn't find that room. Check the 6 characters.",
  "join.error.full": "That room is already full.",
  "join.error.started": "That match already started. Ask the host to open another one.",
  "join.error.cancelled": "The host closed that room.",
  "join.exit.create": "Create a room instead",
  "join.exit.arena": "Back to the Arena",

  /* ---------------------------- Salas privadas --------------------------- */
  "room.create.cta": "Create room",
  "room.create.creating": "Creating room…",
  "room.join.label": "Room code",
  "room.join.looking": "Looking for it…",
  "room.join.joining": "Taking your seat…",
  "room.resume.title": "You still have a room open",
  "room.resume.text": "You're sitting in room {code}.",
  "room.resume.cta": "Back to my room",
  // Una partida ya empezada no es una sala esperando: hay alguien al otro lado
  // esperando tu carta, y se entra derecho a ella.
  "room.resume.match.title": "You have a match in progress",
  "room.resume.match.text": "Room {code} is already playing.",
  "room.resume.match.cta": "Back to the match",
  "room.login.title": "Get in to open a room",
  "room.login.text":
    "With your wallet or with email — either works. A private room needs to know who's who: your friends see your alias, and the room remembers your seat if you reload.",

  /* --------------------------- La sala (P4) ------------------------------ */
  "room.title": "Your room",
  "room.subtitle.host": "Share the code and start when everyone's ready.",
  "room.subtitle.guest": "This is the host's room. Say you're ready when you are.",
  "room.loading": "Opening the room…",
  "room.going_to_match": "Taking you to the match…",
  "room.code.label": "Room code",
  "room.code.copy": "Copy code",
  "room.code.copied": "Copied ✓",
  "room.code.share": "Share",
  "room.code.link_copied": "Link copied ✓",
  "room.code.hint": "Anyone with this code can take a seat.",
  "room.recap.aria": "How this room is set up",
  "room.recap.title": "The room",
  "room.no_charge":
    "Nothing is charged. No USDT moves and no funds are locked — the pot is an estimate.",
  "room.players.aria": "Players in the room",
  "room.players.title": "Players",
  "room.players.host": "Host",
  "room.players.ready": "Ready",
  "room.players.waiting": "Not ready",
  "room.players.offline": "Disconnected",
  "room.players.empty": "Waiting for a player…",
  "room.players.you": "you",
  "room.players.anon": "Player",
  "room.ready.on": "I'm ready",
  // Deshacer la confirmación. Deliberadamente neutro y no "I'm not ready":
  // es una acción secundaria y discreta, no el reverso de un botón principal.
  "room.ready.undo": "Change my status",
  "room.ready.saving": "Saving…",
  "room.error.seat_token":
    "We couldn't confirm your seat on this table. Reload the room; if it persists, your entry is paid and safe.",
  "room.error.seat_not_paid":
    "The chain doesn't show this wallet paying this table. Check you're on the wallet you paid with.",
  // Pagó, y el registro de la silla se quedó a medias. Lo único que importa
  // decirle es que su dinero está donde debe y que NO tiene que pagar de nuevo.
  "room.error.seat_not_registered":
    "Your entry is paid, but the seat wasn't registered yet. Reload the room to finish — you won't be charged again.",
  "room.error.slow_down": "Too many attempts. Wait a moment and try again.",
  "room.error.room_is_paid":
    "This table charges an entry. Pay it to take your seat — there's no other way in.",
  // La wallet conectada no es la del perfil. Se nombra la que manda —la que
  // cobra los premios— para que no haya duda de cuál conectar.
  "profile.wallet.mismatch":
    "You have {connected} connected, but this account's wallet is {canonical}. Connect that one to play, pay or send.",
  "profile.wallet.disconnected":
    "Your wallet {canonical} isn't connected. Connect it to play, pay or send.",
  "room.guest.waiting_host": "Everyone is ready. Waiting for the host to deal…",
  "room.start.cta": "Start the match",
  // Qué falta, con cifras: "Waiting for 1 player…" se entiende sin contar
  // sillas, y "Waiting for the room to fill up" no.
  "room.start.waiting_one": "Waiting for 1 player…",
  "room.start.waiting_many": "Waiting for {n} players…",
  "room.start.need_you": "You still have to confirm.",
  "room.start.need_confirm_one": "1 player still has to confirm.",
  "room.start.need_confirm_many": "{n} players still have to confirm.",
  "room.start.ready": "Everyone's in. You can start.",
  "room.start.dealing": "Dealing…",
  "room.join_this.cta": "Join this room",
  "room.join_this.login": "Sign in to take a seat in this room.",
  "room.leave.host": "Close the room",
  "room.leave.guest": "Leave the room",
  "room.error.title": "This room isn't available",
  "room.error.invalid_code": "That code doesn't look right. They're 6 characters, like MY37GV.",
  "room.error.not_found": "No room with that code. Check the 6 characters.",
  "room.error.closed": "This room is closed. The host left or it timed out.",
  "room.error.full": "This room is already full.",
  // Repartir con la mesa a medias es lo único que podía costarle la entrada a
  // quien esperaba solo, así que el mensaje lo dice: el dinero sigue ahí.
  "room.error.not_full":
    "The table isn't full yet, so nobody can deal. Your entry is safe — waiting never costs it.",
  "room.error.players_not_ready": "Someone still has to confirm they're ready.",
  "room.error.seats_not_paid":
    "There's a seat the chain doesn't list as paid. Nothing starts until it does.",
  "room.error.not_in_room": "You don't have a seat in this room anymore.",
  "room.error.not_host": "Only the host can do that.",
  "room.error.unauthorized": "Sign in again to keep your seat.",
  "room.error.invalid_setup": "That room setup doesn't exist. Pick one of the options.",
  "room.error.table_too_big":
    "For now only 2-player rooms can actually be played. Rooms of 3 and 4 deal correctly but the match screen isn't ready for them yet.",
  "room.error.generic": "That didn't go through. Try again.",
  "room.error.you_offline":
    "We lost the connection. What you see may be out of date — reconnecting…",
  "room.error.cta": "Back to the Arena",
  "room.share.title": "Avíspate · Private room",
  "room.share.text": "Get in my Avíspate room with the code {code}",

  /* ------------------------- La partida de la Arena ---------------------- */
  "match.loading": "Sitting down at the table…",
  "match.go": "GO!",
  "match.countdown.hint": "Same base for both. First one out of cards wins.",
  "match.you": "you",
  "match.cards": "cards",
  "match.penalty": "+1 card",
  "match.late": "They beat you to it",
  "match.stat.taken": "taken",
  "match.stat.penalties": "penalties",
  "match.state.playing": "Playing",
  "match.state.finished": "Out of cards",
  "match.state.offline": "Disconnected",
  "match.state.left": "Left",
  "match.state.waiting": "Waiting…",
  "match.quit": "Quit the match",
  "match.quit.failed": "Couldn't leave — try again",
  "match.quit.confirm.title": "Leave the match?",
  "match.quit.confirm.text": "You won't be able to come back to this match.",
  "match.quit.confirm.stay": "Keep playing",
  "match.quit.confirm.go": "Yes, leave",
  "match.left.title": "You left",
  "match.left.text": "The match keeps going without you.",
  "match.you_offline":
    "We lost the connection. What you see may be out of date — reconnecting…",
  "match.gone.title": "This match isn't here",
  "match.gone.text": "It may have finished, or the code isn't right.",
  "match.gone.not_yours": "You're not one of the two players in this match.",
  "match.over.won": "You won!",
  "match.over.lost": "You lost",
  "match.over.won_text": "You ran out of cards first. That's the whole game.",
  "match.over.lost_text": "Your rival ran out of cards first. Rematch?",
  // Con tres o cuatro en la mesa "tu rival" ya no señala a nadie: hay que decir
  // quién fue, y en qué puesto quedaste, que es la pregunta de verdad.
  "match.over.lost_many": "{name} ran out of cards first. Rematch?",
  "match.over.rank": "You came {place} of {total}",
  "match.ord.1": "1st",
  "match.ord.2": "2nd",
  "match.ord.3": "3rd",
  "match.ord.4": "4th",
  "match.over.rival_left": "Your rival left the match, so it's yours.",
  "match.over.everyone_left": "Everyone else left the match, so it's yours.",
  "match.over.you_left": "You left the match.",
  "match.over.time": "Match time",
  // Carreras ganadas: veces que dos fueron a por la misma carta casi a la vez y
  // el servidor resolvió a favor de alguien. NO es cuántas cartas se tomaron —
  // eso subía igual en una partida sin competencia, y era justo la confusión
  // que tenía la cifra anterior ("Manos tomadas").
  "match.over.duels": "Duels won",
  "match.over.no_prize":
    "Nothing was charged and nothing was paid out: this match was for testing the game, not the pot.",
  /* --- La plata, en cifras --- */
  "match.over.prize.won": "You won",
  "match.over.prize.sending": "The payout is on its way to your wallet.",
  "match.over.prize.sent": "Paid into your wallet.",
  "match.over.prize.tx": "View the transaction",
  "match.over.prize.lost": "You lost your {amount} USDT entry.",
  "match.over.prize.to_winner": "{name} takes {amount} USDT.",
  "match.over.again": "Another room",
  "match.table.player": "Player",
  // Cabecera estrecha en un teléfono de cinco columnas: "Duels won" no cabe.
  "match.table.duels": "Duels",
  "match.table.left": "Cards left",
  "match.table.errors": "Errors",
  // Cabecera de una tabla de cinco columnas en un teléfono: "Penalty cards" no
  // cabe sin partirse en dos líneas y empujar a las demás.
  "match.table.penalties": "Penalties",
  "match.table.winner": "Winner",

  /* ------------------------------ Top 3 lobby ---------------------------- */
  "top3.title": "Today's sharpest",
  "top3.error": "We couldn't load today's top.",
  "top3.empty": "No scores yet. Be the first!",
  "top3.you": "YOU",
  "top3.err": "err",
  "top3.total": "total",
  "top3.avg": "average per card",
  "top3.you_label": "· You",
  "top3.full": "See full ranking",

  /* ----------------------------- Modal de acceso ------------------------- */
  "access.title": "Save your score and compete",
  "access.text":
    "You need to sign in with email or a wallet to save your time, show up in the ranking and receive prizes.",
  "access.email": "Continue with email",
  "access.wallet": "I already have a wallet",
  "access.wallet_connect": "Connect wallet",
  "access.wallet_continue": "Continue with this wallet",
  "access.wallet_signing": "Sign in your wallet…",
  "access.wallet_verifying": "Checking the signature…",
  "access.wallet_will_sign":
    "You'll sign a message with {address}. It's free and moves nothing.",
  "access.wallet_other": "Use a different wallet",
  "access.error.rejected": "You cancelled the signature. Nothing happened.",
  "access.error.not_enabled":
    "Wallet sign-in isn't enabled for this app yet. Use email for now.",
  "access.error.failed": "We couldn't sign you in with that wallet. Try again.",
  "access.wallet_title": "View or change wallet",
  // MiniPay: no sign-in screen. The wallet is already there and message signing
  // is not available, so the first play — free — is what opens the session.
  "access.minipay_hint":
    "Play today's challenge to join in. It's free, and your wallet is already connected.",
  "access.minipay_cta": "Play today's challenge",
  "access.or": "or",
  "access.alias_title": "Pick your alias",
  "access.checking": "Checking your profile…",

  /* --------------------------------- Alias ------------------------------- */
  "alias.create": "Create your alias",
  "alias.placeholder": "e.g. Vale",
  "alias.saving": "Saving…",
  "alias.save": "Save and continue",
  "alias.hint":
    "This is how you'll show up in the ranking. It's unique and you pick it once; you can change it later from your profile. 🐝",
  "alias.your": "Your alias",
  "alias.field": "Alias",
  "alias.checking": "Checking…",
  "alias.wallet_hint.a": "Wallet connected:",
  "alias.wallet_hint.b":
    ". Pick your ranking alias. You get one free game per deck per day; extra ones cost 0.10 USDT.",
  "alias.error.invalid": "Invalid alias.",
  "alias.error.too_short": "That alias is too short (minimum {min}).",
  "alias.error.too_long": "That alias is too long (maximum {max}).",
  "alias.error.charset":
    "Only letters, numbers, spaces, hyphens and underscores.",
  // Casi siempre el dueño del alias es quien lo está escribiendo: lo eligió en
  // otra sesión —con su correo o con su wallet— y volvió por la otra puerta.
  // Decirle solo "está tomado" lo deja pensando que se lo robaron.
  "alias.error.taken_try":
    "That alias is taken. If it's yours, sign in with the account you used before; otherwise pick another one.",
  "alias.error.taken_pick":
    "That alias is taken. If it's yours, sign in with the account you used before; otherwise pick another one.",
  "alias.error.save_failed": "We couldn't save your alias.",
  "alias.error.save_failed_short": "We couldn't save it.",

  /* ------------------------------- Resultados ---------------------------- */
  "results.total_time": "Total time",
  "results.errors": "Misses",
  // El precio va en el botón: la partida gratis se gasta al jugarla y la
  // revancha se cobra, así que hay que decirlo ANTES de que firme.

  /* ------------------------------ Cómo se juega -------------------------- */
  "howto.aria": "How to play",
  "howto.skip": "Skip",
  "howto.progress": "Step {n} of 4",
  "howto.kicker": "STEP {n} OF 4",
  "howto.s1.title": "Two cards. One matching symbol.",
  "howto.s1.text":
    "The Base and Your card always share exactly one symbol. Find it before your eyes wander.",
  "howto.s1.aria": "Two example cards that share the apple",
  "howto.s2.title": "Find the matching symbol",
  "howto.s2.text": "Look at the Base and tap it on Your card.",
  "howto.s2.base_aria": "Base card: it's the reference and can't be tapped",
  "howto.s2.mine_aria": "Your card: tap the symbol that's also on the Base",
  "howto.s2.hint": "Look for the apple from up top down here too.",
  "howto.s2.right": "That's it! The apple.",
  "howto.s2.wrong": "Not that one. Find the one that's also on the Base.",
  "howto.s3.title": "Your card becomes the Base",
  "howto.s3.text":
    "The old one leaves, yours moves up and another arrives from the deck. Now you're after a new symbol.",
  "howto.s3.aria":
    "The Base leaves, Your card becomes the new Base and a card comes in from the deck",
  "howto.s4.title": "Now go on — avíspate!",
  "howto.s4.text":
    "Burn the whole deck in the least time. Every miss adds 1 second and the ranking compares your average time per card.",
  "howto.s4.chip1": "🃏 10, 15 or 20 cards",
  "howto.s4.chip2": "👆 Don't tap the Base",
  "howto.s4.chip3": "⏱️ +1 s per miss",
  "howto.s4.note":
    "The terms for the free game and the prize are on the home screen.",
  "howto.show": "Show me",
  "howto.again": "Watch again",
  "howto.play": "Let's play!",

  /* --------------------------------- Perfil ------------------------------ */
  "profile.eyebrow": "Your profile",
  "profile.title": "Your profile",
  "profile.no_alias": "No alias",
  "profile.edit_alias": "Edit alias",
  "profile.new_alias": "New alias",
  "profile.save_alias": "Save alias",
  "profile.guard.text":
    "Sign in with your email or connect your wallet to see your profile.",
  "profile.guard.cta": "Go to the home screen",
  "profile.creating_wallet": "Creating your wallet…",
  "profile.link.howto": "How to play",
  "profile.link.about": "About Avíspate",
  "profile.link.support": "Help and support",
  "profile.link.logout": "Log out",
  "profile.links.hint": "Log out to switch accounts.",
  "profile.legal.terms": "Terms",
  "profile.legal.privacy": "Privacy",
  "profile.stats.aria": "Statistics",
  "profile.stats.games": "Games",
  "profile.stats.wins": "Wins",
  "profile.stats.total_won": "Total won",

  /* --------------------------------- Premios ----------------------------- */
  "prizes.title": "Your prizes",
  "prizes.note":
    "Prizes are sent automatically to your wallet: the daily challenge when the round closes ({time}), the Arena as soon as the match ends.",
  "prizes.empty": "No wins yet. Keep playing to take the pot!",
  "prizes.deck": "Deck {deck}",
  "prizes.arena": "Arena",
  "prizes.view_aria": "View the prize transaction",
  "prizes.paid": "Paid",
  "prizes.more": "See full history",

  /* -------------------------------- Cartera ------------------------------ */
  "wallet.title": "Wallet",
  "wallet.note":
    "Your wallet on the Celo network. This address works as your account number for receiving CELO and USDT.",
  "wallet.hide": "Hide",
  "wallet.show": "Show full",
  "wallet.hide_aria": "Hide the full address",
  "wallet.show_aria": "Show the full address",
  "wallet.copy": "Copy address",
  "wallet.copied": "Address copied ✓",
  "wallet.copy_aria": "Copy wallet address",

  /* --------------------------------- Tokens ------------------------------ */
  "tokens.aria": "Balances",
  "tokens.add": "Add",
  "tokens.send": "Send",
  "tokens.soon": "Coming soon",
  "tokens.loading_aria": "Loading balance",
  "tokens.error": "— error",
  "token.celo.desc": "Used to pay the network fees.",
  "token.usdt.desc": "For paid games and receiving prizes.",
  "token.copm.desc":
    "Colombian digital peso on Celo. Not used for games yet: entries are charged in USDT.",

  /* ----------------------------- Agregar dinero -------------------------- */
  "fund.title": "Add {symbol}",
  "fund.minipay.text":
    "MiniPay tops up your wallet with its own screen, without leaving the app.",
  "fund.minipay.cta": "Add money in MiniPay",
  "fund.intro":
    "Three ways to get {symbol} on the Celo network. Pick whichever suits you.",
  "fund.opt1.title": "Receive at your address",
  "fund.opt1.hint.a": "If you already have {symbol} somewhere else, send it here.",
  "fund.opt1.hint.strong": "Celo network only",
  "fund.opt1.hint.b": ": sending it over another network loses the money.",
  "fund.copy": "Copy my address",
  "fund.opt2.title": "Bring it from Ethereum",
  "fund.opt2.hint": "If your {symbol} is on Ethereum, a bridge moves it to Celo.",
  "fund.opt2.link": "Open the bridge (Squid) ↗",
  "fund.opt3.title": "Swap inside Celo",
  "fund.opt3.hint":
    "If you already have another token on Celo, swap it for {symbol}.",
  "fund.opt3.link": "Open the swap (Uniswap) ↗",
  "fund.foot":
    "The bridge and the swap are third-party services: Avíspate doesn't touch that money and charges nothing there.",

  /* -------------------------------- Enviar ------------------------------- */
  "send.title": "Send {symbol}",
  "send.done": "Sent ✓",
  "send.done_text": "Your {symbol} is on its way to {to}.",
  "send.tx_link": "View the transaction on Celoscan ↗",
  "send.available": "Available",
  "send.to_label": "Destination address",
  "send.invalid_addr": "That address isn't valid.",
  "send.self": "That's your own address.",
  "send.network_note.strong": "Celo network only.",
  "send.network_note.rest":
    "If that address belongs to another network, the money is lost and nobody can return it.",
  "send.amount": "Amount",
  "send.max": "Max",
  "send.over": "That's more than you have.",
  "send.gas_note":
    "The network fee is being paid in USDT, so “Max” leaves a little balance to cover it.",
  "send.cta": "Send {symbol}",
  "send.sending": "Sending…",
  "send.confirm_note": "Confirm in your wallet. Don't close this window.",
  "send.error.rejected": "You cancelled the signature in your wallet.",
  "send.error.insufficient":
    "Not enough balance for that amount plus the network fee.",
  "send.error.chain":
    "Your wallet isn't on the Celo network. Switch it and try again.",
  "send.error.generic": "We couldn't send it. Check the amount and try again.",

  /* -------------------------------- Ranking ------------------------------ */
  "ranking.title": "Ranking",
  "lb.tabs_aria": "Deck size",
  "lb.cards": "{n} cards",
  "lb.pot_label": "🏆 Today's prize · #1 takes it all",
  "lb.title": "Today's ranking · deck {deck}",
  "lb.loading": "Loading ranking…",
  "lb.error": "We couldn't load the ranking.",
  "lb.empty": "No scores today yet. Be the first!",
  "lb.no_wallet": "no wallet",
  "lb.err": "err",
  "lb.total": "total",

  /* ------------------------------ Reloj de ronda ------------------------- */
  "round.error": "We couldn't refresh the round",
  "round.loading": "Closes in …",
  "round.closes_in": "Closes in {time}",

  /* -------------------------------- Historial ---------------------------- */
  "history.title": "Winners history",
  "history.lead":
    "Each round closes at 00:00 UTC. Since the round of {date}, each deck's pot is drawn among the tickets from paid games; before that, the #1 took it.",
  "history.link.ranking": "See today's ranking",
  "hist.error": "We couldn't load the winners.",
  "hist.empty": "No winners yet. The first one shows up when a round closes.",
  "hist.deck": "Deck {deck}",
  "hist.payout.paid": "Prize paid",
  "hist.payout.pending": "Payment processing",
  "hist.payout.rollover": "Prize rolled over",
  "hist.winner": "WINNER",
  "hist.unnamed": "Unnamed player",
  "hist.no_winner": "NO WINNER",
  "hist.nobody": "Nobody played this round",
  "hist.time": "Time: {time} per card",
  "hist.err": "err",
  "hist.tx": "View the payout on Celoscan ↗",
  "hist.more": "Load more",
  "hist.loading": "Loading…",

  /* ------------------------------ Estadísticas --------------------------- */
  "stats.title": "Live stats",
  "stats.lead":
    "Everything happening in Avíspate, in public numbers that update on their own.",
  "stats.error": "We couldn't load the stats.",
  "stats.today": "Today's round",
  "stats.updating": "Updating…",
  "stats.live": "Live",
  "stats.today.players": "Players",
  "stats.today.players_hint": "distinct, in this round",
  "stats.today.plays": "Games",
  "stats.today.plays_hint": "{paid} paid · {free} free",
  "stats.today.new": "New players",
  "stats.today.new_hint": "signed up today",
  "stats.today.pot": "Pot in play",
  "stats.today.pot_hint": "the three decks together, in the contract",
  "stats.trend.title": "Games per day · last 30 days",
  "stats.trend.empty": "No games in the last 30 days yet.",
  "stats.trend.aria":
    "Games per day over the last 30 days: {total} in total, peaking at {max} in one day.",
  "stats.trend.bar":
    "{date} · {plays} games ({paid} paid) · {players} players",
  "stats.trend.today": "{date} (today)",
  "stats.trend.paid": "Paid",
  "stats.trend.free": "Free",
  "stats.players": "Players",
  "stats.players.total": "Total",
  "stats.players.total_hint": "{email} with email · {wallet} wallet only",
  "stats.players.active7": "Active (7 days)",
  "stats.players.active30": "Active (30 days)",
  "stats.players.paid": "Have paid at least once",
  "stats.players.paid_hint": "{paid} of {total} who played",
  "stats.players.distribution": "How many games each one plays",
  "stats.bucket.1": "1 game",
  "stats.bucket.2_5": "2 to 5",
  "stats.bucket.6_20": "6 to 20",
  "stats.bucket.21": "21 or more",
  "stats.retention": "Retention",
  "stats.retention.d1": "Came back the next day",
  "stats.retention.d7": "Came back within 7 days",
  "stats.retention.d30": "Came back within 30 days",
  "stats.retention.note":
    "Of those who already had time to come back, how many played again inside that window.",
  "stats.retention.window": "Window",
  "stats.retention.returned": "Came back",
  "stats.retention.of": "of {total}",
  "stats.plays": "Games",
  "stats.plays.total": "Total played",
  "stats.plays.total_hint": "{paid} paid · {free} free",
  "stats.plays.best": "Best score",
  "stats.plays.best_hint": "per card, all-time record",
  "stats.plays.average": "Average per card",
  "stats.plays.average_hint": "mean across every game",
  "stats.plays.accuracy": "Average accuracy",
  "stats.decks": "By deck",
  "stats.decks.deck": "Deck",
  "stats.decks.plays": "Games",
  "stats.decks.players": "Players",
  "stats.decks.best": "Best score",
  "stats.decks.pot": "Pot",
  "stats.decks.paid": "Paid out",
  "stats.decks.cards": "{n} cards",
  "stats.decks.note":
    "Pot and paid out in USDT. “Paid out” is what already left the contract towards the winners of that deck.",
  "stats.economy": "Economy",
  "stats.economy.paid_out": "Prizes paid",
  "stats.economy.paid_out_hint": "across {rounds} rounds with a winner",
  "stats.economy.biggest": "Biggest prize",
  "stats.economy.revenue": "Collected",
  "stats.economy.revenue_hint": "{paid} paid × {fee}",
  "stats.economy.commission": "Commission",
  "stats.economy.commission_hint": "{pct}% of every paid game",
  "stats.economy.settled": "Rounds settled",
  "stats.economy.settled_hint": "{n} with no winner (pot rolled over)",
  "stats.economy.pending": "Payout pending",
  "stats.economy.pending_hint": "winner decided, transaction not confirmed yet",
  "stats.economy.note1":
    "“Collected” is estimated with the fee the contract charges today ({fee} USDT per paid game). If the fee changed, older games would be recalculated with the new one.",
  "stats.economy.note2":
    "Prizes paid can exceed what was collected: the pots were seeded with money put in by Avíspate, not only with player entries.",
  "stats.chain": "On-chain (Celo)",
  "stats.chain.plays": "On-chain games",
  "stats.chain.plays_hint": "every game signs its transaction",
  "stats.chain.prizes": "Prize payouts",
  "stats.chain.wallets": "Wallets",
  "stats.chain.gas": "Network fees gifted",
  "stats.chain.gas_hint": "to {n} new wallets",
  "stats.chain.contract": "View the contract on Celoscan ↗",
  "stats.how": "How to read this",
  "stats.how.1a": "The day on this panel is the",
  "stats.how.1strong": "round",
  "stats.how.1b":
    ": from 00:00 to 00:00 UTC, same as the prizes. The amounts come from the contract and from rounds already settled, so they line up with the",
  "stats.how.1link": "winners history",
  "stats.how.2a": "Visits, country, device and failed transactions are",
  "stats.how.2strong": "not",
  "stats.how.2b":
    "measured yet: the game has no analytics installed, and we'd rather leave the gap than invent the number.",
  "stats.truncated":
    "There are so many games that the panel is only reading the most recent window.",
  "stats.updated": "Data as of {when}. Updates on its own every minute.",

  /* -------------------------------- Turnstile ---------------------------- */
  "turnstile.aria": "Security check",
  "turnstile.text":
    "One second: confirm you're human to unlock your free game.",

  /* ------------------------------ Legales --------------------------------
     Solo los títulos. El cuerpo de ambos documentos vive como componentes de
     servidor en `app/terminos/content.tsx` y `app/privacidad/content.tsx`:
     este módulo exporta `en` y `es` juntos y lo importan decenas de
     componentes cliente, así que el texto legal viajaría en el JS de todas
     las rutas del juego. */
  "terms.title": "Terms",
  "privacy.title": "Privacy",
  "about.title": "About Avíspate",

  /* ------------------------ Formulario suelto (legacy) ------------------- */
  "form.pay_and_play": "Pay 0.10 USDT and play",
  "form.hint.free":
    "Your first game of the day on this deck is free.",
  "form.hint.paid":
    "You already used today's free game on this deck. 80% of your payment goes to the pot.",
  "form.hint.tail": "Every miss adds 1 second, so keep your eyes sharp! 🐝",
  /* ----------------------------- Modo navidad ---------------------------- */
  "splash.greeting": "Happy holidays!",
  "season.aria": "Christmas mode",
  "season.on": "🎄 Christmas on",
  "season.off": "Christmas off",
  /* ------------------- ¿Cómo funciona el sorteo? (3 pasos) --------------- */
  "draw.how.open": "How does the draw work?",
  "draw.how.aria": "How the prize draw works",
  "draw.how.progress": "Step {n} of 3",
  "draw.how.kicker": "STEP {n} OF 3",
  "draw.how.close": "Close",
  "draw.how.done": "Got it!",
  "draw.how.one_ticket": "1 ticket",
  "draw.how.n_tickets": "{n} tickets",
  "draw.how.s1.title": "Pay a game, earn tickets",
  "draw.how.s1.text":
    "Every paid game gives you tickets for today's prize draw. The faster you play, the more tickets you get.",
  "draw.how.s1.t1": "Any paid game",
  "draw.how.s1.t2": "{s} s per card or less",
  "draw.how.s1.t3": "{s} s per card or less",
  "draw.how.s1.note": "Up to {max} tickets per game, and you can play as many games as you like.",
  "draw.how.s2.title": "The free game is for the ranking",
  "draw.how.s2.text":
    "Your free game of the day puts you in the ranking, but it doesn't give tickets. Only paid games enter the draw.",
  "draw.how.s2.free": "Free game",
  "draw.how.s2.free_gets": "🏆 Ranking",
  "draw.how.s2.paid": "Paid game · {fee} USDT",
  "draw.how.s2.paid_gets": "🏆 Ranking + 🎟️ Prize draw",
  "draw.how.s3.title": "One ticket takes the whole pot",
  "draw.how.s3.text":
    "When the round closes ({time}), one ticket is drawn at random. Its owner takes that deck's whole pot, straight to their wallet.",
  "draw.how.s3.example":
    "If there are {total} tickets and {mine} are yours, you have a {pct}% chance.",
  "draw.how.s3.note": "It's public: in History you can see how every pot was drawn.",

  /* ---------------------------- Sorteo del pozo -------------------------- */
  // Desde DRAW_START_ROUND el pozo se sortea entre boletos de partidas pagadas
  // (lib/draw-rules.ts). La gratis cuenta para el ranking, no para el pozo.
  "cta.free.support.draw":
    "Your free game is ready. It counts for the ranking, not the prize draw.",
  "cta.paid.support.draw":
    "Entry {fee} USDT · 1 to {max} draw tickets · 80% goes to the prize.",
  "lb.pot_label.draw": "🎟️ Today's prize · drawn at {time}",
  "lb.draw.total": "🎟️ {total} tickets in play",
  "lb.tickets_aria": "{n} tickets in today's draw",
  "lb.draw.title": "In today's draw",
  "lb.draw.rule":
    "Each paid game earns 1 ticket, +1 at {a} s per card or less, +1 more at {b} s or less (max {max} per game). Free games don't enter. One ticket wins the whole pot.",
  "lb.draw.empty": "Nobody has tickets yet. A paid game gets you in.",
  "lb.draw.chance": "{pct}% chance",
  "hist.draw.ticket": "🎟️ Ticket {n} of {total}",
  "hist.nobody_draw": "No paid games: the prize rolls over",
  "hist.draw.show": "How was it drawn?",
  "hist.draw.hide": "Hide the draw",
  "hist.draw.error": "We couldn't load this draw.",
  "hist.draw.how_block":
    "Seed = keccak256(hash of the first Celo block at or after 00:00 UTC ‖ deck). Winning ticket = seed mod total. Tickets are numbered from 0, ordered by game transaction.",
  "hist.draw.how_fallback":
    "The network didn't let us read the closing block, so the backup seed was used: keccak256 of the round, the deck and the exact ticket list.",
  "hist.draw.how_none": "No paid games, so there was no draw and the prize rolled over.",
  "hist.draw.block": "Block",
  "hist.draw.seed": "Seed",
  "hist.draw.tickets": "Tickets",
  "hist.draw.winning": "Winner",
  "hist.draw.winning_value": "ticket {n} of {total}",
  "hist.draw.range_one": "ticket {from}",
  "hist.draw.range": "tickets {from}–{to}",
  /* ------------------- La boleta: inicio y resultado ------------------- */
  // Diseño "B · Panal" (2026-12-19). components/lobby/PrizeTicket.tsx y
  // compañía; la misma boleta en el inicio y en el resultado.
  "modes.aria": "Game modes",
  "modes.daily": "Daily challenge",
  "modes.daily.sub": "Everyone vs. the clock",
  "modes.arena": "Arena",
  "modes.arena.sub": "Live, against others",
  "ticket.aria": "Today's prize for the {deck}-card deck",
  "ticket.label": "Today's prize, {deck}-card deck",
  "ticket.clock.caption": "until it closes",
  "ticket.tickets.caption": "tickets in play",
  "ticket.tickets.caption_mine": "in play, {mine} yours",
  "ticket.ladder.aria":
    "Each paid game earns 1 ticket, 2 at {a} s per card or less and {max} at {b} s or less.",
  "ticket.ladder.paid": "paid",
  "ticket.ladder.a": "≤ {a} s per card",
  "ticket.ladder.b": "≤ {b} s",
  "ticket.free_note": "Free games count for the ranking, not the draw.",
  "cta.play": "Play",
  "deck.option": "{n} cards, {price}",
  "result.title": "Deck cleared!",
  "result.title.record": "New personal best!",
  "result.per_card": "per card",
  "result.medal.aria": "{avg} per card",
  "result.best": "Your best",
  "result.earn.free": "If you'd paid, your {avg} per card would earn {n} tickets.",
  "result.earn.free_one": "If you'd paid, your {avg} per card would earn 1 ticket.",
  "result.earn.paid": "You earned {n} tickets!",
  "result.earn.paid_one": "You earned 1 ticket!",
  "result.earn.next": "At {s} s per card or less you get {n}.",
  "result.again": "Play again",
  "result.again_free": "Play again free",
  "result.pot_share": "80% of every entry goes to the prize.",
  "result.links.aria": "More options",
  "result.change_deck": "Change deck",
  "result.ranking": "See ranking",
  "pay.block.account_changed_plain":
    "Your wallet switched to a different account. We'll check your name again before charging anything. Nothing was charged.",
} as const;

export type MessageKey = keyof typeof en;

export const es: Record<MessageKey, string> = {
  /* ------------------------------- Comunes ------------------------------- */
  "common.close": "Cerrar",
  "common.cancel": "Cancelar",
  "common.retry": "Reintentar",
  "common.loading": "Cargando…",
  "common.continue": "Continuar",
  "common.next": "Siguiente",
  "common.done": "Listo",
  "common.free": "gratis",
  "common.back": "Volver",
  "common.warming": "Un momento…",
  "common.back_to_profile": "← Volver al perfil",
  "common.view_ranking": "Ver ranking",
  "common.live_stats": "Estadísticas en vivo",

  /* ------------------------------- Metadata ------------------------------ */
  "meta.home.title": "Avíspate",
  "meta.home.description":
    "¡Avíspate! Encuentra el símbolo común entre dos cartas y gasta tu mazo a toda velocidad.",
  "meta.stats.title": "Estadísticas en vivo · Avíspate",
  "meta.stats.description":
    "Cuánta gente juega Avíspate, qué tan rápido, cuánto se reparte en premios y qué pasa en la cadena. Datos públicos, sin sesión.",
  "meta.history.title": "Historial de ganadores · Avíspate",
  "meta.history.description":
    "Quién ganó cada ronda de Avíspate, cuánto se llevó y cómo quedó el pago.",
  "meta.arena.title": "Arena multijugador · Avíspate",
  "meta.arena.description":
    "Juega Avíspate en tiempo real contra otras personas y gana el pozo. Entradas de 0.10, 0.50 y 1 USDT. Muy pronto.",
  "meta.arena.create.title": "Nueva sala · Avíspate",
  "meta.arena.join.title": "Entrar con código · Avíspate",
  "meta.arena.room.title": "Sala {code} · Avíspate",
  "meta.arena.match.title": "Partida {code} · Avíspate",
  "meta.terms.title": "Términos · Avíspate",
  "meta.privacy.title": "Privacidad · Avíspate",
  "meta.about.title": "Acerca de · Avíspate",

  /* ------------------------------ Navegación ----------------------------- */
  "nav.aria": "Navegación principal",
  "nav.play": "Jugar",
  "nav.history": "Historial",
  "nav.profile": "Perfil",

  /* -------------------------------- Sonido ------------------------------- */
  "sound.unmute": "Activar sonido",
  "sound.mute": "Silenciar",

  /* -------------------------------- Idioma ------------------------------- */
  "lang.aria": "Idioma",
  "lang.en": "English",
  "lang.es": "Español",

  /* -------------------------------- Partida ------------------------------ */
  "game.slot.base": "Base",
  "game.slot.mine": "Tu carta",
  "game.stat.time": "tiempo",
  "game.stat.cards": "cartas",
  "game.stat.errors": "errores",
  "game.hud.round": "Ronda {current} de {total}",

  /* ------------------------- Errores del flujo de pago ------------------- */
  "pay.error.rejected": "Cancelaste la firma de la jugada.",
  "pay.error.insufficient": "Te falta USDT para la entrada ({fee} USDT).",
  "pay.error.fee_usdt":
    "No te queda USDT para la tarifa de red. Recarga un poco y vuelve a intentar.",
  "pay.error.fee_celo":
    "La red cobra su tarifa en CELO y tu billetera no tiene. Recarga un poco de CELO y vuelve a intentar.",
  "pay.error.not_configured":
    "El juego aún no está disponible (contrato no configurado).",
  "pay.error.no_wallet": "Conecta una wallet o entra con tu correo.",
  "pay.block.reconnect":
    "Necesitamos volver a conectar tu billetera. Puede estar bloqueada o haberse desconectado. No te hemos cobrado nada.",
  "pay.block.account_changed":
    "Tu billetera cambió a otra cuenta ({address}). Vamos a revisar tu nombre otra vez antes de cobrar nada. No te hemos cobrado nada.",
  "pay.block.wrong_wallet":
    "La billetera de esta cuenta es {canonical}, y tienes conectada {connected}. Conecta la tuya para jugar — es la que cobra tus premios. No te hemos cobrado nada.",
  "pay.block.checking":
    "Un momento — estamos comprobando tu cuenta antes de cobrar nada. Vuelve a intentarlo en un segundo.",
  "pay.block.needs_name":
    "Elige un nombre para esta billetera antes de jugar, para que tu puntaje se pueda guardar. No te hemos cobrado nada.",
  "pay.block.name_taken_unknown":
    "Ese nombre ya está vinculado a otra billetera. Si es tuya, conéctala; si no, elige otro nombre. No te hemos cobrado nada.",
  "pay.block.resume":
    "Tu jugada ya está pagada, solo faltó registrarla. No vuelvas a pagar: termina de registrarla.",
  "pay.block.wrong_wallet_plain":
    "Esta cuenta está ligada a otra billetera, no a la que tienes abierta aquí. Usa la billetera de tu cuenta para jugar — es la que cobra tus premios. No te hemos cobrado nada.",
  "pay.block.payer_mismatch_plain":
    "El pago salió de otra billetera, no de la que teníamos. Ábrela para terminar. No se te ha cobrado dos veces.",
  /* ---- Arena con entrada: pagar la silla ---- */
  "arena.pay.title": "Paga tu entrada para tomar tu silla",
  "arena.pay.support":
    "{entry} USDT van al pozo. Quien gane se lo lleva menos el {commission}% de la casa. Nadie se sienta sin pagar, tampoco quien creó la sala.",
  "arena.pay.button": "Pagar {entry} USDT y sentarme",
  "arena.pay.finish": "Terminar de tomar mi silla",
  "arena.pay.already_paid":
    "Tu entrada ya está pagada, solo falta registrarla. No vuelvas a pagar.",
  "arena.pay.stage.checking": "Comprobando tu billetera…",
  "arena.pay.stage.approving": "Autorizando USDT para tus próximas partidas…",
  "arena.pay.stage.confirm": "Confirma en tu billetera…",
  "arena.pay.stage.confirming": "Confirmando en Celo…",
  "arena.pay.stage.registering": "Registrando tu silla…",
  "arena.pay.stage.claiming": "Reclamando tu silla…",
  "arena.pay.seated": "Estás dentro. Tu silla está pagada.",
  "arena.pay.registered_failed":
    "Pagaste, pero todavía no pudimos registrar tu silla. No vuelvas a pagar: inténtalo de nuevo en un momento.",
  "arena.pay.seat_failed":
    "Pagaste, pero todavía no pudimos entregarte tu silla. No vuelvas a pagar: inténtalo de nuevo en un momento.",
  "arena.pay.no_storage":
    "No podemos guardar la llave de tu silla en este dispositivo, así que no te cobramos. Desactiva la navegación privada o libera espacio e inténtalo otra vez.",
  "arena.pay.approve_pending":
    "Tu autorización de USDT sigue confirmándose en Celo. No te hemos cobrado — espera un momento e inténtalo de nuevo.",
  "pay.action.connect": "Cambiar o conectar billetera",
  "pay.action.retry": "Reintentar",
  "pay.action.another_name": "Usar otro nombre",
  "pay.action.resume": "Terminar de registrar mi jugada",
  "pay.action.discard": "Descartarla y volver a jugar",
  "pay.block.pending_waiting":
    "Tu jugada está pagada y la red todavía no la confirma. Seguimos comprobando — no vuelvas a pagar.",
  "pay.block.pending_unknown":
    "No encontramos esa transacción en la red: varios nodos de Celo dicen que nunca llegó, así que lo más probable es que no se te haya cobrado. Puedes descartarla y volver a jugar.",
  "pay.error.reverted":
    "Esa transacción falló en la red, así que no se te cobró. Puedes volver a jugar.",
  "pay.error.generic": "No se pudo registrar la jugada. Inténtalo de nuevo.",
  "pay.error.unavailable":
    "El juego aún no está disponible (contrato no configurado o wallet sin conectar).",
  "pay.register.retry":
    "Tu pago quedó confirmado, pero no pudimos avisarle al servidor. Quedó guardado en este dispositivo y se enviará solo: revisa tu conexión y vuelve a abrir la app. No vuelvas a pagar.",
  "pay.register.rejected":
    "El servidor no aceptó esta jugada. Escríbenos a hi@casgostudio.com con la hora y tu wallet y lo revisamos.",

  /* ----------------------- Pasos del botón de jugar ---------------------- */
  "stage.checking": "Comprobando tu nombre…",
  "stage.switching": "Cambiando a Celo…",
  "stage.confirm": "Confirma en tu wallet…",
  "stage.approving": "Autorizando USDT para tus próximas jugadas…",
  "stage.confirming": "Confirmando en Celo…",
  "stage.registering": "Registrando jugada…",
  "stage.starting": "Preparando partida…",

  /* --------------------------------- Lobby ------------------------------- */
  "lobby.aria": "Reto diario",
  "lobby.prize.preparing": "Premio en preparación",
  "lobby.addcash": "Recargar USDT",
  "lobby.addfunds": "Agregar dinero",
  "lobby.howto": "Ver cómo se juega",
  "deck.label": "Cartas del mazo",

  "cta.checking.support": "Comprobando tu entrada…",
  "cta.checking.label": "Preparando…",
  "cta.profile_failed.support":
    "No pudimos cargar tu cuenta. Tu nombre y tu billetera están a salvo.",
  "cta.profile_failed.label": "Reintentar",
  "cta.free.support": "Tu partida gratis de hoy en este mazo está lista.",
  "cta.free.label": "Jugar gratis",
  "cta.paid.support": "Entrada {fee} USDT · 80% va al premio.",
  "cta.paid.label": "Jugar por {fee} USDT",
  "cta.alias.support": "Elige tu alias para guardar tu marca.",
  "cta.alias.label": "Continuar",
  "cta.login.support": "Inicia sesión para revisar tu jugada gratis.",
  "cta.login.label": "Empezar",
  "cta.sign.support": "Confirma que eres tú para terminar de entrar. Es gratis.",
  "cta.sign.label": "Entrar con tu wallet",
  "cta.resume.support": "Tu jugada está pagada. Solo falta registrarla.",
  "cta.resume.label": "Terminar de registrar",
  "cta.paying.free": "Esta jugada es gratis. Solo debes confirmar en tu wallet.",
  "cta.paying.paid": "Confirma el pago de {fee} USDT en tu wallet.",
  "cta.wallet.creating.support":
    "Estamos creando tu billetera. Son unos segundos.",
  "cta.wallet.creating.label": "Creando tu billetera…",
  "cta.wallet.connecting.support": "Conectando tu billetera…",
  "cta.wallet.stuck.support":
    "Tu billetera está tardando más de lo normal. No hace falta recargar la página.",
  "cta.wallet.stuck.label": "Reintentar",
  "cta.wallet.external.support":
    "Entraste con tu propia billetera y ahora no está conectada.",
  "cta.wallet.external.label": "Conectar mi billetera",

  /* --------------------------- Arena multijugador ------------------------ */
  "arena.aria": "Arena multijugador",
  "arena.title": "Arena multijugador",
  "arena.support": "Compite en tiempo real y gana el pozo",
  "arena.cta": "Entrar a Arena",
  "arena.lead": "Compite, vacía tu mazo y llévate el pozo",
  "arena.choose.aria": "Cómo quieres jugar",
  "arena.way.create.title": "Crear sala",
  "arena.way.create.text":
    "Tú defines la sala y compartes un código de 6 caracteres con tus amigos.",
  "arena.way.join.title": "Entrar con código",
  "arena.way.join.text": "Ya tienes el código de un amigo.",
  "arena.setup.aria": "Configuración de la sala",
  "arena.entry.label": "Entrada por jugador",
  "arena.players.label": "Jugadores",
  "arena.players.unit": "jugadores",
  "arena.prize.pot": "Pozo total",
  "arena.prize.fee": "Comisión (20%)",
  "arena.prize.winner": "Se lleva el ganador",
  "arena.howto.open": "Cómo se juega",
  "arena.howto.title": "Cómo se juega en la Arena",
  "arena.howto.s1.title": "Todos empiezan a la vez",
  "arena.howto.s1.text":
    "La sala arranca cuando todos están listos y cada uno recibe el mismo número de cartas.",
  "arena.howto.s2.title": "Encuentra el símbolo repetido",
  "arena.howto.s2.text":
    "Tu carta y la del centro siempre comparten un símbolo, uno solo. Tócalo y sueltas una carta.",
  "arena.howto.s3.title": "Gana quien se quede sin cartas",
  "arena.howto.s3.text":
    "El primero que vacía su mazo se lleva el pozo menos la comisión del 20%, directo a su wallet.",
  "arena.howto.note":
    "Es el mismo juego del reto diario: aquí compites contra otras personas en vez de contra el reloj.",

  /* -------------------- Cartas por jugador (duración) -------------------- */
  "cards.label": "Cartas por jugador",
  "cards.each": "{n} c/u",
  "cards.less": "Una carta menos",
  "cards.more": "Una carta más",
  "cards.presets.aria": "Atajos de duración",
  "cards.preset.short": "Rápida",
  "cards.preset.mid": "Media",
  "cards.preset.long": "Larga",
  "cards.summary.in_play": "En juego",
  "cards.summary.time": "Dura aprox.",
  "cards.summary.minutes": "{n} min",

  /* --------------------------- Crear sala (P2) --------------------------- */
  "create.title": "Configurar la sala",
  "create.lead": "Eres el anfitrión: lo que elijas aquí es lo que se juega.",
  "create.note": "Todavía no se cobra nada: el pozo es un estimado.",

  /* ----------------------- Entrar con código (P3) ------------------------ */
  "join.title": "Entrar con código",
  "join.lead": "El anfitrión define entrada, jugadores y cartas.",
  "join.hint": "6 caracteres: letras y números.",
  "join.cta": "Buscar sala",
  "join.error.not_found": "No encontramos esa sala. Revisa los 6 caracteres.",
  "join.error.full": "Esa sala ya está llena.",
  "join.error.started": "La partida ya arrancó. Pídele al anfitrión que abra otra.",
  "join.error.cancelled": "El anfitrión cerró esa sala.",
  "join.exit.create": "Crear una sala",
  "join.exit.arena": "Volver a la Arena",

  /* ---------------------------- Salas privadas --------------------------- */
  "room.create.cta": "Crear sala",
  "room.create.creating": "Creando la sala…",
  "room.join.label": "Código de la sala",
  "room.join.looking": "Buscándola…",
  "room.join.joining": "Tomando tu silla…",
  "room.resume.title": "Todavía tienes una sala abierta",
  "room.resume.text": "Estás en la sala {code}.",
  "room.resume.cta": "Volver a mi sala",
  "room.resume.match.title": "Tienes una partida en curso",
  "room.resume.match.text": "La sala {code} ya está jugando.",
  "room.resume.match.cta": "Volver a la partida",
  "room.login.title": "Entra para abrir una sala",
  "room.login.text":
    "Con tu wallet o con correo, como prefieras. Una sala privada necesita saber quién es quién: tus amigos ven tu alias, y la sala se acuerda de tu silla si recargas.",

  /* --------------------------- La sala (P4) ------------------------------ */
  "room.title": "Tu sala",
  "room.subtitle.host": "Comparte el código e inicia cuando todos estén listos.",
  "room.subtitle.guest": "Esta sala la puso el anfitrión. Avisa cuando estés listo.",
  "room.loading": "Abriendo la sala…",
  "room.going_to_match": "Te llevamos a la partida…",
  "room.code.label": "Código de la sala",
  "room.code.copy": "Copiar código",
  "room.code.copied": "Copiado ✓",
  "room.code.share": "Compartir",
  "room.code.link_copied": "Enlace copiado ✓",
  "room.code.hint": "Cualquiera con este código puede tomar una silla.",
  "room.recap.aria": "Cómo quedó esta sala",
  "room.recap.title": "La sala",
  "room.no_charge":
    "No se cobra nada. No se mueve USDT ni se bloquean fondos — el pozo es un estimado.",
  "room.players.aria": "Jugadores en la sala",
  "room.players.title": "Jugadores",
  "room.players.host": "Anfitrión",
  "room.players.ready": "Listo",
  "room.players.waiting": "Sin confirmar",
  "room.players.offline": "Desconectado",
  "room.players.empty": "Esperando jugador…",
  "room.players.you": "tú",
  "room.players.anon": "Jugador",
  "room.ready.on": "Estoy listo",
  "room.ready.undo": "Cambiar estado",
  "room.ready.saving": "Guardando…",
  "room.error.seat_token":
    "No pudimos confirmar tu silla en esta mesa. Recarga la sala; si sigue, tu entrada está pagada y a salvo.",
  "room.error.seat_not_paid":
    "La cadena no muestra que esta billetera haya pagado esta mesa. Revisa que estés con la que pagaste.",
  "room.error.seat_not_registered":
    "Tu entrada está pagada, pero la silla todavía no quedó registrada. Recarga la sala para terminar — no se te vuelve a cobrar.",
  "room.error.slow_down": "Demasiados intentos. Espera un momento y vuelve a probar.",
  "room.error.room_is_paid":
    "Esta mesa cobra entrada. Págala para tomar tu silla — no hay otra forma de entrar.",
  "profile.wallet.mismatch":
    "Tienes conectada {connected}, pero la cartera de esta cuenta es {canonical}. Conecta esa para jugar, pagar o enviar.",
  "profile.wallet.disconnected":
    "Tu cartera {canonical} no está conectada. Conéctala para jugar, pagar o enviar.",
  "room.guest.waiting_host":
    "Ya están todos listos. Esperando a que el anfitrión reparta…",
  "room.start.cta": "Iniciar partida",
  "room.start.waiting_one": "Esperando 1 jugador…",
  "room.start.waiting_many": "Esperando {n} jugadores…",
  "room.start.need_you": "Falta que confirmes tú.",
  "room.start.need_confirm_one": "Falta 1 jugador por confirmar.",
  "room.start.need_confirm_many": "Faltan {n} jugadores por confirmar.",
  "room.start.ready": "Están todos. Ya puedes iniciar.",
  "room.start.dealing": "Repartiendo…",
  "room.join_this.cta": "Unirme a esta sala",
  "room.join_this.login": "Inicia sesión para tomar una silla en esta sala.",
  "room.leave.host": "Cerrar la sala",
  "room.leave.guest": "Salir de la sala",
  "room.error.title": "Esta sala no está disponible",
  "room.error.invalid_code": "Ese código no tiene la forma correcta. Son 6 caracteres, como MY37GV.",
  "room.error.not_found": "No hay ninguna sala con ese código. Revisa los 6 caracteres.",
  "room.error.closed": "Esta sala está cerrada. El anfitrión se fue o se venció.",
  "room.error.full": "Esta sala ya está llena.",
  "room.error.not_full":
    "La mesa todavía no está llena, así que nadie puede repartir. Tu entrada está guardada: esperar nunca te la cuesta.",
  "room.error.players_not_ready": "Falta que alguien confirme que está listo.",
  "room.error.seats_not_paid":
    "Hay una silla que la cadena no da por pagada. No empieza nada hasta que lo esté.",
  "room.error.not_in_room": "Ya no tienes silla en esta sala.",
  "room.error.not_host": "Eso solo lo puede hacer el anfitrión.",
  "room.error.unauthorized": "Vuelve a iniciar sesión para conservar tu silla.",
  "room.error.invalid_setup": "Esa configuración de sala no existe. Elige una de las opciones.",
  "room.error.table_too_big":
    "Por ahora solo se pueden jugar salas de 2. Las de 3 y 4 reparten bien, pero la pantalla de partida todavía no está lista para ellas.",
  "room.error.generic": "No se pudo. Inténtalo otra vez.",
  "room.error.you_offline":
    "Se perdió la conexión. Lo que ves puede estar desactualizado; reconectando…",
  "room.error.cta": "Volver a la Arena",
  "room.share.title": "Avíspate · Sala privada",
  "room.share.text": "Entra a mi sala de Avíspate con el código {code}",

  /* ------------------------- La partida de la Arena ---------------------- */
  "match.loading": "Sentándote en la mesa…",
  "match.go": "¡YA!",
  "match.countdown.hint":
    "La misma base para los dos. Gana el primero que se quede sin cartas.",
  "match.you": "tú",
  "match.cards": "cartas",
  "match.penalty": "+1 carta",
  "match.late": "Te ganaron de mano",
  "match.stat.taken": "tomadas",
  "match.stat.penalties": "castigos",
  "match.state.playing": "Jugando",
  "match.state.finished": "Sin cartas",
  "match.state.offline": "Desconectado",
  "match.state.left": "Se fue",
  "match.state.waiting": "Esperando…",
  "match.quit": "Abandonar la partida",
  "match.quit.failed": "No se pudo salir — intenta de nuevo",
  "match.quit.confirm.title": "¿Abandonar la partida?",
  "match.quit.confirm.text": "No podrás volver a esta partida.",
  "match.quit.confirm.stay": "Seguir jugando",
  "match.quit.confirm.go": "Sí, abandonar",
  "match.left.title": "Abandonaste",
  "match.left.text": "La partida sigue sin ti.",
  "match.you_offline":
    "Se perdió la conexión. Lo que ves puede estar desactualizado; reconectando…",
  "match.gone.title": "Esta partida no está",
  "match.gone.text": "Puede que ya haya terminado, o que el código no sea ese.",
  "match.gone.not_yours": "No eres ninguno de los dos jugadores de esta partida.",
  "match.over.won": "¡Ganaste!",
  "match.over.lost": "Perdiste",
  "match.over.won_text": "Te quedaste sin cartas primero. De eso se trataba.",
  "match.over.lost_text": "Tu rival se quedó sin cartas primero. ¿Revancha?",
  "match.over.lost_many": "{name} se quedó sin cartas primero. ¿Revancha?",
  "match.over.rank": "Quedaste {place} de {total}",
  "match.ord.1": "1º",
  "match.ord.2": "2º",
  "match.ord.3": "3º",
  "match.ord.4": "4º",
  "match.over.rival_left": "Tu rival abandonó la partida, así que es tuya.",
  "match.over.everyone_left": "Los demás abandonaron la partida, así que es tuya.",
  "match.over.you_left": "Abandonaste la partida.",
  "match.over.time": "Tiempo de la partida",
  "match.over.duels": "Duelos ganados",
  "match.over.no_prize":
    "No se cobró ni se pagó nada: esta partida era para probar el juego, no el pozo.",
  "match.over.prize.won": "Ganaste",
  "match.over.prize.sending": "El pago va en camino a tu wallet.",
  "match.over.prize.sent": "Pagado a tu wallet.",
  "match.over.prize.tx": "Ver la transacción",
  "match.over.prize.lost": "Perdiste tu entrada de {amount} USDT.",
  "match.over.prize.to_winner": "{name} se lleva {amount} USDT.",
  "match.over.again": "Otra sala",
  "match.table.player": "Jugador",
  "match.table.duels": "Duelos",
  "match.table.left": "Cartas",
  "match.table.errors": "Errores",
  "match.table.penalties": "Castigos",
  "match.table.winner": "Ganador",

  /* ------------------------------ Top 3 lobby ---------------------------- */
  "top3.title": "Los más avispados de hoy",
  "top3.error": "No se pudo cargar el top de hoy.",
  "top3.empty": "Todavía no hay marcas. ¡Sé el primero!",
  "top3.you": "TÚ",
  "top3.err": "err",
  "top3.total": "total",
  "top3.avg": "promedio por carta",
  "top3.you_label": "· Tú",
  "top3.full": "Ver ranking completo",

  /* ----------------------------- Modal de acceso ------------------------- */
  "access.title": "Guarda tu marca y compite",
  "access.text":
    "Necesitas entrar con correo o wallet para guardar tu tiempo, aparecer en el ranking y recibir premios.",
  "access.email": "Continuar con correo",
  "access.wallet": "Ya tengo una wallet",
  "access.wallet_connect": "Conectar wallet",
  "access.wallet_continue": "Continuar con esta wallet",
  "access.wallet_signing": "Firma en tu wallet…",
  "access.wallet_verifying": "Comprobando la firma…",
  "access.wallet_will_sign":
    "Vas a firmar un mensaje con {address}. Es gratis y no mueve nada.",
  "access.wallet_other": "Usar otra wallet",
  "access.error.rejected": "Cancelaste la firma. No pasó nada.",
  "access.error.not_enabled":
    "El ingreso con wallet todavía no está habilitado en esta app. Usa el correo por ahora.",
  "access.error.failed": "No pudimos entrar con esa wallet. Inténtalo otra vez.",
  "access.wallet_title": "Ver o cambiar wallet",
  "access.minipay_hint":
    "Juega el reto de hoy para entrar. Es gratis y tu wallet ya está conectada.",
  "access.minipay_cta": "Jugar el reto de hoy",
  "access.or": "o",
  "access.alias_title": "Elige tu alias",
  "access.checking": "Comprobando tu perfil…",

  /* --------------------------------- Alias ------------------------------- */
  "alias.create": "Crea tu alias",
  "alias.placeholder": "Ej: Vale",
  "alias.saving": "Guardando…",
  "alias.save": "Guardar y continuar",
  "alias.hint":
    "Así te verán en el ranking. Es único y lo eliges una vez; luego puedes cambiarlo desde tu perfil. 🐝",
  "alias.your": "Tu alias",
  "alias.field": "Alias",
  "alias.checking": "Verificando…",
  "alias.wallet_hint.a": "Wallet conectada:",
  "alias.wallet_hint.b":
    ". Elige tu alias para el ranking. Tienes una jugada gratis al día por mazo; las extras cuestan 0.10 USDT.",
  "alias.error.invalid": "Alias inválido.",
  "alias.error.too_short": "El alias es muy corto (mínimo {min}).",
  "alias.error.too_long": "El alias es muy largo (máximo {max}).",
  "alias.error.charset":
    "Solo letras, números, espacio, guion y guion bajo.",
  "alias.error.taken_try":
    "Ese alias ya está tomado. Si es tuyo, entra con la cuenta que usaste antes; si no, elige otro.",
  "alias.error.taken_pick":
    "Ese alias ya está tomado. Si es tuyo, entra con la cuenta que usaste antes; si no, elige otro.",
  "alias.error.save_failed": "No se pudo guardar el alias.",
  "alias.error.save_failed_short": "No se pudo guardar.",

  /* ------------------------------- Resultados ---------------------------- */
  "results.total_time": "Tiempo total",
  "results.errors": "Errores",

  /* ------------------------------ Cómo se juega -------------------------- */
  "howto.aria": "Cómo se juega",
  "howto.skip": "Saltar",
  "howto.progress": "Paso {n} de 4",
  "howto.kicker": "PASO {n} DE 4",
  "howto.s1.title": "Dos cartas. Un símbolo igual.",
  "howto.s1.text":
    "La Base y Tu carta siempre comparten exactamente un símbolo. Encuéntralo antes de que tus ojos se distraigan.",
  "howto.s1.aria": "Dos cartas de ejemplo que comparten la manzana",
  "howto.s2.title": "Encuentra el símbolo común",
  "howto.s2.text": "Mira la Base y tócalo en Tu carta.",
  "howto.s2.base_aria": "Carta Base: es la referencia y no se toca",
  "howto.s2.mine_aria": "Tu carta: toca el símbolo que también está en la Base",
  "howto.s2.hint": "Busca la manzana de arriba también abajo.",
  "howto.s2.right": "¡Eso! La manzana.",
  "howto.s2.wrong": "Ese no. Busca el que también aparece en la Base.",
  "howto.s3.title": "Tu carta se vuelve la Base",
  "howto.s3.text":
    "La anterior sale, la tuya sube y llega otra del mazo. Ahora buscas un símbolo nuevo.",
  "howto.s3.aria":
    "La Base sale, Tu carta pasa a ser la nueva Base y entra una carta del mazo",
  "howto.s4.title": "Ahora sí, ¡avíspate!",
  "howto.s4.text":
    "Gasta todo el mazo en el menor tiempo. Cada error suma 1 segundo y el ranking compara tu tiempo promedio por carta.",
  "howto.s4.chip1": "🃏 10, 15 o 20 cartas",
  "howto.s4.chip2": "👆 La Base no se toca",
  "howto.s4.chip3": "⏱️ +1 s por error",
  "howto.s4.note":
    "Las condiciones de la jugada gratis y del premio están en el inicio.",
  "howto.show": "Muéstrame",
  "howto.again": "Ver otra vez",
  "howto.play": "¡A jugar!",

  /* --------------------------------- Perfil ------------------------------ */
  "profile.eyebrow": "Tu perfil",
  "profile.title": "Tu perfil",
  "profile.no_alias": "Sin alias",
  "profile.edit_alias": "Editar alias",
  "profile.new_alias": "Nuevo alias",
  "profile.save_alias": "Guardar alias",
  "profile.guard.text":
    "Inicia sesión con tu correo o conecta tu wallet para ver tu perfil.",
  "profile.guard.cta": "Ir al inicio",
  "profile.creating_wallet": "Creando tu wallet…",
  "profile.link.howto": "Cómo se juega",
  "profile.link.about": "Acerca de Avíspate",
  "profile.link.support": "Ayuda y soporte",
  "profile.link.logout": "Cerrar sesión",
  "profile.links.hint": "Cierra sesión para cambiar de cuenta.",
  "profile.legal.terms": "Términos",
  "profile.legal.privacy": "Privacidad",
  "profile.stats.aria": "Estadísticas",
  "profile.stats.games": "Partidas",
  "profile.stats.wins": "Victorias",
  "profile.stats.total_won": "Total ganado",

  /* --------------------------------- Premios ----------------------------- */
  "prizes.title": "Tus premios",
  "prizes.note":
    "Los premios se envían automáticamente a tu wallet: los del reto diario al cerrar la ronda ({time}), los de la Arena apenas termina la partida.",
  "prizes.empty": "Aún no has ganado. ¡Sigue jugando para ganar el pozo!",
  "prizes.deck": "Mazo {deck}",
  "prizes.arena": "Arena",
  "prizes.view_aria": "Ver transacción del premio",
  "prizes.paid": "Pagado",
  "prizes.more": "Ver historial completo",

  /* -------------------------------- Cartera ------------------------------ */
  "wallet.title": "Cartera",
  "wallet.note":
    "Tu cartera en la red Celo. Esta dirección funciona como tu número de cuenta para recibir CELO y USDT.",
  "wallet.hide": "Ocultar",
  "wallet.show": "Ver completa",
  "wallet.hide_aria": "Ocultar dirección completa",
  "wallet.show_aria": "Ver dirección completa",
  "wallet.copy": "Copiar dirección",
  "wallet.copied": "Dirección copiada ✓",
  "wallet.copy_aria": "Copiar dirección de la wallet",

  /* --------------------------------- Tokens ------------------------------ */
  "tokens.aria": "Saldos",
  "tokens.add": "Agregar",
  "tokens.send": "Enviar",
  "tokens.soon": "Próximamente",
  "tokens.loading_aria": "Cargando saldo",
  "tokens.error": "— error",
  "token.celo.desc": "Se usa para pagar las tarifas de la red.",
  "token.usdt.desc": "Para entrar a partidas pagadas y recibir premios.",
  "token.copm.desc":
    "Peso colombiano digital en Celo. Todavía no se juega con él: las entradas se cobran en USDT.",

  /* ----------------------------- Agregar dinero -------------------------- */
  "fund.title": "Agregar {symbol}",
  "fund.minipay.text":
    "MiniPay recarga tu cartera con su propia pantalla, sin salir de la aplicación.",
  "fund.minipay.cta": "Agregar dinero en MiniPay",
  "fund.intro":
    "Tres formas de conseguir {symbol} en la red Celo. Elige la que te quede más cómoda.",
  "fund.opt1.title": "Recibir en tu dirección",
  "fund.opt1.hint.a": "Si ya tienes {symbol} en otro lado, envíalo aquí.",
  "fund.opt1.hint.strong": "Solo por la red Celo",
  "fund.opt1.hint.b": ": mandarlo por otra red pierde el dinero.",
  "fund.copy": "Copiar mi dirección",
  "fund.opt2.title": "Traer desde Ethereum",
  "fund.opt2.hint": "Si tu {symbol} está en Ethereum, un puente lo pasa a Celo.",
  "fund.opt2.link": "Abrir el puente (Squid) ↗",
  "fund.opt3.title": "Cambiar dentro de Celo",
  "fund.opt3.hint":
    "Si ya tienes otro token en Celo, cámbialo por {symbol}.",
  "fund.opt3.link": "Abrir el cambio (Uniswap) ↗",
  "fund.foot":
    "El puente y el cambio son servicios de terceros: Avíspate no toca ese dinero ni cobra nada por ahí.",

  /* -------------------------------- Enviar ------------------------------- */
  "send.title": "Enviar {symbol}",
  "send.done": "Enviado ✓",
  "send.done_text": "Tu {symbol} ya va en camino a {to}.",
  "send.tx_link": "Ver la transacción en Celoscan ↗",
  "send.available": "Disponible",
  "send.to_label": "Dirección de destino",
  "send.invalid_addr": "Esa dirección no es válida.",
  "send.self": "Esa es tu propia dirección.",
  "send.network_note.strong": "Solo por la red Celo.",
  "send.network_note.rest":
    "Si esa dirección es de otra red, el dinero se pierde y nadie lo puede devolver.",
  "send.amount": "Monto",
  "send.max": "Máximo",
  "send.over": "Es más de lo que tienes.",
  "send.gas_note":
    "La tarifa de red se está pagando en USDT, así que “Máximo” deja un poco de saldo para cubrirla.",
  "send.cta": "Enviar {symbol}",
  "send.sending": "Enviando…",
  "send.confirm_note": "Confirma en tu wallet. No cierres esta ventana.",
  "send.error.rejected": "Cancelaste la firma en tu wallet.",
  "send.error.insufficient":
    "Saldo insuficiente para ese monto más la tarifa de red.",
  "send.error.chain":
    "Tu wallet no está en la red Celo. Cámbiala e inténtalo de nuevo.",
  "send.error.generic": "No se pudo enviar. Revisa el monto y vuelve a intentar.",

  /* -------------------------------- Ranking ------------------------------ */
  "ranking.title": "Ranking",
  "lb.tabs_aria": "Tamaño de mazo",
  "lb.cards": "{n} cartas",
  "lb.pot_label": "🏆 Premio de hoy · el #1 se lo lleva todo",
  "lb.title": "Ranking de hoy · mazo {deck}",
  "lb.loading": "Cargando ranking…",
  "lb.error": "No se pudo cargar el ranking.",
  "lb.empty": "Aún no hay marcas hoy. ¡Sé el primero!",
  "lb.no_wallet": "sin wallet",
  "lb.err": "err",
  "lb.total": "total",

  /* ------------------------------ Reloj de ronda ------------------------- */
  "round.error": "No pudimos actualizar la ronda",
  "round.loading": "Cierra en …",
  "round.closes_in": "Cierra en {time}",

  /* -------------------------------- Historial ---------------------------- */
  "history.title": "Historial de ganadores",
  "history.lead":
    "Cada ronda cierra a las 00:00 UTC. Desde la ronda del {date}, el pozo de cada mazo se sortea entre los boletos de las partidas pagadas; antes se lo llevaba el #1.",
  "history.link.ranking": "Ver el ranking de hoy",
  "hist.error": "No pudimos cargar los ganadores.",
  "hist.empty": "Aún no hay ganadores. El primero aparecerá al cerrar una ronda.",
  "hist.deck": "Mazo {deck}",
  "hist.payout.paid": "Premio pagado",
  "hist.payout.pending": "Pago procesándose",
  "hist.payout.rollover": "Premio acumulado",
  "hist.unnamed": "Jugador sin nombre",
  "hist.winner": "GANADOR",
  "hist.no_winner": "SIN GANADOR",
  "hist.nobody": "Nadie jugó esta ronda",
  "hist.time": "Tiempo: {time} por carta",
  "hist.err": "err",
  "hist.tx": "Ver el pago en Celoscan ↗",
  "hist.more": "Ver más",
  "hist.loading": "Cargando…",

  /* ------------------------------ Estadísticas --------------------------- */
  "stats.title": "Estadísticas en vivo",
  "stats.lead":
    "Todo lo que pasa en Avíspate, en números públicos y actualizados solos.",
  "stats.error": "No pudimos cargar las estadísticas.",
  "stats.today": "La ronda de hoy",
  "stats.updating": "Actualizando…",
  "stats.live": "En vivo",
  "stats.today.players": "Jugadores",
  "stats.today.players_hint": "distintos, en esta ronda",
  "stats.today.plays": "Partidas",
  "stats.today.plays_hint": "{paid} pagas · {free} gratis",
  "stats.today.new": "Jugadores nuevos",
  "stats.today.new_hint": "se registraron hoy",
  "stats.today.pot": "Pozo en juego",
  "stats.today.pot_hint": "suma de los tres mazos, en el contrato",
  "stats.trend.title": "Partidas por día · últimos 30 días",
  "stats.trend.empty": "Todavía no hay partidas en los últimos 30 días.",
  "stats.trend.aria":
    "Partidas por día en los últimos 30 días: {total} en total, con un máximo de {max} en un día.",
  "stats.trend.bar":
    "{date} · {plays} partidas ({paid} pagas) · {players} jugadores",
  "stats.trend.today": "{date} (hoy)",
  "stats.trend.paid": "Pagas",
  "stats.trend.free": "Gratis",
  "stats.players": "Jugadores",
  "stats.players.total": "Total",
  "stats.players.total_hint": "{email} con correo · {wallet} solo wallet",
  "stats.players.active7": "Activos (7 días)",
  "stats.players.active30": "Activos (30 días)",
  "stats.players.paid": "Han pagado alguna",
  "stats.players.paid_hint": "{paid} de {total} que jugaron",
  "stats.players.distribution": "Cuántas partidas juega cada uno",
  "stats.bucket.1": "1 partida",
  "stats.bucket.2_5": "2 a 5",
  "stats.bucket.6_20": "6 a 20",
  "stats.bucket.21": "21 o más",
  "stats.retention": "Retención",
  "stats.retention.d1": "Volvió al día siguiente",
  "stats.retention.d7": "Volvió en 7 días",
  "stats.retention.d30": "Volvió en 30 días",
  "stats.retention.note":
    "De quienes ya tuvieron tiempo de volver, cuántos volvieron a jugar dentro de esa ventana.",
  "stats.retention.window": "Ventana",
  "stats.retention.returned": "Volvieron",
  "stats.retention.of": "de {total}",
  "stats.plays": "Partidas",
  "stats.plays.total": "Total jugadas",
  "stats.plays.total_hint": "{paid} pagas · {free} gratis",
  "stats.plays.best": "Mejor marca",
  "stats.plays.best_hint": "por carta, récord absoluto",
  "stats.plays.average": "Promedio por carta",
  "stats.plays.average_hint": "media de todas las partidas",
  "stats.plays.accuracy": "Precisión media",
  "stats.decks": "Por mazo",
  "stats.decks.deck": "Mazo",
  "stats.decks.plays": "Partidas",
  "stats.decks.players": "Jugadores",
  "stats.decks.best": "Mejor marca",
  "stats.decks.pot": "Pozo",
  "stats.decks.paid": "Pagado",
  "stats.decks.cards": "{n} cartas",
  "stats.decks.note":
    "Pozo y pagado en USDT. “Pagado” es lo que ya salió del contrato hacia los ganadores de ese mazo.",
  "stats.economy": "Economía",
  "stats.economy.paid_out": "Premios pagados",
  "stats.economy.paid_out_hint": "en {rounds} rondas con ganador",
  "stats.economy.biggest": "Premio más grande",
  "stats.economy.revenue": "Recaudado",
  "stats.economy.revenue_hint": "{paid} pagas × {fee}",
  "stats.economy.commission": "Comisión",
  "stats.economy.commission_hint": "{pct}% de cada jugada paga",
  "stats.economy.settled": "Rondas liquidadas",
  "stats.economy.settled_hint": "{n} sin ganador (pozo acumulado)",
  "stats.economy.pending": "Pago pendiente",
  "stats.economy.pending_hint": "ganador definido, transacción aún sin confirmar",
  "stats.economy.note1":
    "“Recaudado” se estima con la tarifa que el contrato cobra hoy ({fee} USDT por jugada paga). Si la tarifa cambiara, las jugadas viejas se recalcularían con la nueva.",
  "stats.economy.note2":
    "Los premios pagados pueden superar lo recaudado: los pozos se arrancaron con dinero puesto por Avíspate, no solo con las entradas de los jugadores.",
  "stats.chain": "En la cadena (Celo)",
  "stats.chain.plays": "Jugadas on-chain",
  "stats.chain.plays_hint": "cada partida firma su transacción",
  "stats.chain.prizes": "Pagos de premio",
  "stats.chain.wallets": "Wallets",
  "stats.chain.gas": "Tarifas de red regaladas",
  "stats.chain.gas_hint": "a {n} wallets nuevas",
  "stats.chain.contract": "Ver el contrato en Celoscan ↗",
  "stats.how": "Cómo leer esto",
  "stats.how.1a": "El día de este panel es la",
  "stats.how.1strong": "ronda",
  "stats.how.1b":
    ": de 00:00 a 00:00 UTC, igual que los premios. Los montos salen del contrato y de las rondas ya liquidadas, así que cuadran con el",
  "stats.how.1link": "historial de ganadores",
  "stats.how.2a": "Todavía",
  "stats.how.2strong": "no",
  "stats.how.2b":
    "se miden visitas, país, dispositivo ni transacciones fallidas: el juego no tiene analítica instalada, y preferimos dejar el hueco a inventar el número.",
  "stats.truncated":
    "Hay tantas partidas que el panel está leyendo solo la ventana más reciente.",
  "stats.updated": "Datos al {when}. Se actualiza solo cada minuto.",

  /* -------------------------------- Turnstile ---------------------------- */
  "turnstile.aria": "Verificación de seguridad",
  "turnstile.text":
    "Un segundo: confirma que eres humano para activar tu jugada gratis.",

  /* ------------------------------ Legales -------------------------------- */
  "terms.title": "Términos",
  "privacy.title": "Privacidad",
  "about.title": "Acerca de Avíspate",

  /* ------------------------ Formulario suelto (legacy) ------------------- */
  "form.pay_and_play": "Pagar 0.10 USDT y jugar",
  "form.hint.free":
    "Tu primera jugada del día en este mazo es gratis.",
  "form.hint.paid":
    "Ya usaste tu jugada gratis de hoy en este mazo. El 80% de tu pago va al pozo.",
  "form.hint.tail": "Cada error suma 1 segundo, ¡así que ojo avispa! 🐝",
  /* ----------------------------- Modo navidad ---------------------------- */
  "splash.greeting": "¡Felices fiestas!",
  "season.aria": "Modo navidad",
  "season.on": "🎄 Navidad encendida",
  "season.off": "Navidad apagada",
  /* ------------------- ¿Cómo funciona el sorteo? (3 pasos) --------------- */
  "draw.how.open": "¿Cómo funciona el sorteo?",
  "draw.how.aria": "Cómo funciona el sorteo del premio",
  "draw.how.progress": "Paso {n} de 3",
  "draw.how.kicker": "PASO {n} DE 3",
  "draw.how.close": "Cerrar",
  "draw.how.done": "¡Entendido!",
  "draw.how.one_ticket": "1 boleto",
  "draw.how.n_tickets": "{n} boletos",
  "draw.how.s1.title": "Paga una partida, gana boletos",
  "draw.how.s1.text":
    "Cada partida pagada te da boletos para el sorteo del premio de hoy. Entre más rápido juegues, más boletos.",
  "draw.how.s1.t1": "Cualquier partida pagada",
  "draw.how.s1.t2": "{s} s por carta o menos",
  "draw.how.s1.t3": "{s} s por carta o menos",
  "draw.how.s1.note": "Hasta {max} boletos por partida, y puedes jugar todas las partidas que quieras.",
  "draw.how.s2.title": "La gratis es para el ranking",
  "draw.how.s2.text":
    "Tu partida gratis del día te pone en el ranking, pero no da boletos. Solo las partidas pagadas entran al sorteo.",
  "draw.how.s2.free": "Partida gratis",
  "draw.how.s2.free_gets": "🏆 Ranking",
  "draw.how.s2.paid": "Partida pagada · {fee} USDT",
  "draw.how.s2.paid_gets": "🏆 Ranking + 🎟️ Sorteo del premio",
  "draw.how.s3.title": "Un boleto se lleva todo el pozo",
  "draw.how.s3.text":
    "Al cerrar la ronda ({time}) sale un boleto al azar. Su dueño se lleva el pozo completo de ese mazo, directo a su billetera.",
  "draw.how.s3.example":
    "Si hay {total} boletos y {mine} son tuyos, tienes {pct}% de chance.",
  "draw.how.s3.note": "Es público: en Historial puedes ver cómo se sorteó cada pozo.",

  /* ---------------------------- Sorteo del pozo -------------------------- */
  "cta.free.support.draw":
    "Tu partida gratis está lista. Cuenta para el ranking, no para el sorteo del premio.",
  "cta.paid.support.draw":
    "Entrada {fee} USDT · de 1 a {max} boletos · 80% va al premio.",
  "lb.pot_label.draw": "🎟️ Premio de hoy · se sortea a las {time}",
  "lb.draw.total": "🎟️ {total} boletos en juego",
  "lb.tickets_aria": "{n} boletos en el sorteo de hoy",
  "lb.draw.title": "En el sorteo de hoy",
  "lb.draw.rule":
    "Cada partida pagada da 1 boleto, +1 con {a} s por carta o menos y +1 más con {b} s o menos (máximo {max} por partida). Las gratis no entran. Un boleto se lleva todo el pozo.",
  "lb.draw.empty": "Nadie tiene boletos todavía. Una partida pagada te mete.",
  "lb.draw.chance": "{pct}% de chance",
  "hist.draw.ticket": "🎟️ Boleto {n} de {total}",
  "hist.nobody_draw": "Sin partidas pagadas: el premio se acumula",
  "hist.draw.show": "¿Cómo se sorteó?",
  "hist.draw.hide": "Ocultar el sorteo",
  "hist.draw.error": "No pudimos cargar este sorteo.",
  "hist.draw.how_block":
    "Semilla = keccak256(hash del primer bloque de Celo en o después de las 00:00 UTC ‖ mazo). Boleto ganador = semilla mod total. Los boletos se numeran desde 0, ordenados por la transacción de cada partida.",
  "hist.draw.how_fallback":
    "La red no dejó leer el bloque de cierre, así que se usó la semilla de respaldo: keccak256 de la ronda, el mazo y la lista exacta de boletos.",
  "hist.draw.how_none": "No hubo partidas pagadas: no hubo sorteo y el premio se acumuló.",
  "hist.draw.block": "Bloque",
  "hist.draw.seed": "Semilla",
  "hist.draw.tickets": "Boletos",
  "hist.draw.winning": "Ganador",
  "hist.draw.winning_value": "boleto {n} de {total}",
  "hist.draw.range_one": "boleto {from}",
  "hist.draw.range": "boletos {from}–{to}",
  /* ------------------- La boleta: inicio y resultado ------------------- */
  "modes.aria": "Modos de juego",
  "modes.daily": "Reto diario",
  "modes.daily.sub": "Todos contra el reloj",
  "modes.arena": "Arena",
  "modes.arena.sub": "En vivo, contra otros",
  "ticket.aria": "Premio de hoy del mazo de {deck}",
  "ticket.label": "Premio de hoy, mazo de {deck}",
  "ticket.clock.caption": "para el cierre",
  "ticket.tickets.caption": "boletos en juego",
  "ticket.tickets.caption_mine": "en juego, {mine} tuyos",
  "ticket.ladder.aria":
    "Cada partida pagada da 1 boleto, 2 con {a} s por carta o menos y {max} con {b} s o menos.",
  "ticket.ladder.paid": "pagada",
  "ticket.ladder.a": "≤ {a} s por carta",
  "ticket.ladder.b": "≤ {b} s",
  "ticket.free_note": "La gratis cuenta para el ranking, no para el sorteo.",
  "cta.play": "Jugar",
  "deck.option": "{n} cartas, {price}",
  "result.title": "¡Mazo vaciado!",
  "result.title.record": "¡Nuevo récord!",
  "result.per_card": "por carta",
  "result.medal.aria": "{avg} por carta",
  "result.best": "Tu récord",
  "result.earn.free": "Pagando, tus {avg} por carta te darían {n} boletos.",
  "result.earn.free_one": "Pagando, tus {avg} por carta te darían 1 boleto.",
  "result.earn.paid": "¡Ganaste {n} boletos!",
  "result.earn.paid_one": "¡Ganaste 1 boleto!",
  "result.earn.next": "Con {s} s por carta o menos ganas {n}.",
  "result.again": "Jugar otra",
  "result.again_free": "Jugar otra gratis",
  "result.pot_share": "El 80 % de cada entrada va al premio.",
  "result.links.aria": "Más opciones",
  "result.change_deck": "Cambiar de mazo",
  "result.ranking": "Ver ranking",
  "pay.block.account_changed_plain":
    "Tu billetera cambió a otra cuenta. Vamos a revisar tu nombre otra vez antes de cobrar nada. No te hemos cobrado nada.",
};
