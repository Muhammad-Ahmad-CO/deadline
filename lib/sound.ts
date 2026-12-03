type GhostAudio = typeof import("./ghost-audio");

let engine: Promise<GhostAudio> | null = null;
let loaded = false;

/** The engine is its own chunk, fetched only once sound is wanted. */
export function loadGhostAudio(): Promise<GhostAudio> {
  if (!engine) {
    engine = import("./ghost-audio").then((module) => {
      loaded = true;
      return module;
    });
  }
  return engine;
}

export function isGhostAudioLoaded(): boolean {
  return loaded;
}

export async function playExorcismSound(): Promise<void> {
  try {
    const audio = await loadGhostAudio();
    await audio.play("exorcism");
  } catch {
    // Sound is optional.
  }
}
