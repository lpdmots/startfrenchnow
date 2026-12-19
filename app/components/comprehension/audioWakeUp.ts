// Sur certains téléphones (surtout avec des écouteurs Bluetooth), la sortie son met un moment à se réveiller :
// ce qui est joué pendant ce temps est perdu, et l'élève manque le début de l'audio.
// On garde donc la sortie éveillée avec un son inaudible pendant l'épreuve, et on attend qu'elle soit prête
// avant de lancer le premier audio.

// Temps laissé à la sortie pour se réveiller, une fois le son inaudible lancé.
const LEAD_IN_MS = 1200;
// Au-delà, on lance l'audio quand même.
const MAX_WAIT_MS = 3000;

type WindowWithWebkitAudio = Window & { webkitAudioContext?: typeof AudioContext };

export function createAudioWakeUp() {
    let ctx: AudioContext | null = null;
    let keepAlive: OscillatorNode | null = null;

    const getContext = () => {
        if (ctx) return ctx;
        const Ctor = window.AudioContext ?? (window as WindowWithWebkitAudio).webkitAudioContext;
        if (!Ctor) return null;
        try {
            ctx = new Ctor();
        } catch {
            return null;
        }
        // Un son très grave et très faible (-70 dB) : inaudible, mais la sortie ne se met pas en veille
        // (un silence parfait peut être coupé par le téléphone pour économiser la batterie).
        const gain = ctx.createGain();
        gain.gain.value = 0.0003;
        keepAlive = ctx.createOscillator();
        keepAlive.frequency.value = 30;
        keepAlive.connect(gain).connect(ctx.destination);
        keepAlive.start();
        return ctx;
    };

    return {
        // À appeler dans le clic qui lance le son. Renvoie null si la sortie tourne déjà,
        // sinon une promesse tenue quand elle est réveillée.
        wake(): Promise<void> | null {
            const context = getContext();
            if (!context) return null;
            if (context.state === "running" && context.currentTime > LEAD_IN_MS / 1000) return null;
            const startedAt = Date.now();
            context.resume().catch(() => undefined);
            return new Promise((resolve) => {
                let readyAt: number | null = null;
                const check = () => {
                    const now = Date.now();
                    // La sortie produit du son quand son horloge avance.
                    if (readyAt == null && context.state === "running" && context.currentTime > 0) readyAt = now;
                    if ((readyAt != null && now - readyAt >= LEAD_IN_MS) || now - startedAt >= MAX_WAIT_MS) resolve();
                    else window.setTimeout(check, 100);
                };
                check();
            });
        },
        // Fin de l'épreuve : on libère la sortie son.
        sleep() {
            if (!ctx) return;
            keepAlive?.stop();
            ctx.close().catch(() => undefined);
            ctx = null;
            keepAlive = null;
        },
    };
}
