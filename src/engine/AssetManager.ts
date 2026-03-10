/**
 * AssetManager — loads and caches images, audio buffers, and JSON data.
 * All assets are loaded before the game starts via the preload manifest.
 */

export type AssetManifest = {
  images?: Record<string, string>;   // key → URL
  audio?: Record<string, string>;    // key → URL
  json?: Record<string, string>;     // key → URL
};

export class AssetManager {
  private images  = new Map<string, HTMLImageElement>();
  private audio   = new Map<string, AudioBuffer>();
  private jsonData= new Map<string, unknown>();
  private audioCtx: AudioContext | null = null;

  async load(manifest: AssetManifest, onProgress?: (pct: number) => void): Promise<void> {
    const tasks: Promise<void>[] = [];
    let loaded = 0;

    const total =
      Object.keys(manifest.images  ?? {}).length +
      Object.keys(manifest.audio   ?? {}).length +
      Object.keys(manifest.json    ?? {}).length;

    const tick = (): void => {
      loaded++;
      onProgress?.(total === 0 ? 1 : loaded / total);
    };

    for (const [key, url] of Object.entries(manifest.images ?? {})) {
      tasks.push(this.loadImage(key, url).then(tick));
    }
    for (const [key, url] of Object.entries(manifest.audio ?? {})) {
      tasks.push(this.loadAudio(key, url).then(tick).catch(() => tick())); // audio is optional
    }
    for (const [key, url] of Object.entries(manifest.json ?? {})) {
      tasks.push(this.loadJSON(key, url).then(tick));
    }

    await Promise.all(tasks);
  }

  private async loadImage(key: string, url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload  = () => { this.images.set(key, img); resolve(); };
      img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
      img.src = url;
    });
  }

  private async loadAudio(key: string, url: string): Promise<void> {
    if (!this.audioCtx) return;
    const res = await fetch(url);
    const buf = await res.arrayBuffer();
    const decoded = await this.audioCtx.decodeAudioData(buf);
    this.audio.set(key, decoded);
  }

  private async loadJSON(key: string, url: string): Promise<void> {
    const res = await fetch(url);
    const data = await res.json() as unknown;
    this.jsonData.set(key, data);
  }

  getImage(key: string): HTMLImageElement {
    const img = this.images.get(key);
    if (!img) throw new Error(`Image not loaded: ${key}`);
    return img;
  }

  tryGetImage(key: string): HTMLImageElement | undefined {
    return this.images.get(key);
  }

  getJSON<T>(key: string): T {
    const data = this.jsonData.get(key);
    if (data === undefined) throw new Error(`JSON not loaded: ${key}`);
    return data as T;
  }

  getAudioBuffer(key: string): AudioBuffer | undefined {
    return this.audio.get(key);
  }

  setAudioContext(ctx: AudioContext): void {
    this.audioCtx = ctx;
  }
}
