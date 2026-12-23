const ID = 'anthropic.claude-code';
const CHECK_MS = 60 * 60 * 1000;
// The build this machine would be served: Open VSX holds one per platform, published minutes apart.
const LATEST = `https://open-vsx.org/api/anthropic/claude-code/${process.platform}-${process.arch}/latest`;

// The server updates extensions itself, up to a day after Open VSX has a version. This is that
// day: it says a newer one is out, and takes it on a click instead of on the server's clock.
export class ClaudeUpdate {
  #extensions;
  #mirror;
  #send;
  #fetch;
  #latest = null;
  #updating = false;
  #timer = null;

  constructor({ extensions, mirror, send, fetch = globalThis.fetch }) {
    this.#extensions = extensions;
    this.#mirror = mirror;
    this.#send = send;
    this.#fetch = fetch;
  }

  start() {
    this.check();
    this.#timer = setInterval(() => this.check(), CHECK_MS);
    this.#timer.unref?.();
  }

  stop() {
    clearInterval(this.#timer);
    this.#timer = null;
  }

  // The installed half is read off disk each time, so the server's own update clears the offer.
  get state() {
    const installed = this.#extensions.version(ID);
    const newer = installed && this.#latest
      && this.#latest.localeCompare(installed, undefined, { numeric: true }) > 0;
    return { installed, available: newer ? this.#latest : null, updating: this.#updating };
  }

  publish() {
    this.#send(this.state);
  }

  // Offline or refused, the last answer stands.
  async check() {
    try {
      const response = await this.#fetch(LATEST, { signal: AbortSignal.timeout(15_000) });
      if (!response.ok) throw new Error(`Open VSX answered ${response.status}`);
      const { version, preRelease } = await response.json();
      if (typeof version === 'string' && !preRelease) this.#latest = version;
    } catch (error) {
      console.error('[claude-update]', error.message);
    }
    this.publish();
  }

  // Null when there was nothing to do, else what was asked for and what is on disk now.
  async install() {
    const { available } = this.state;
    if (!available || this.#updating) return null;
    this.#updating = true;
    this.publish();
    try {
      const installed = await this.#extensions.update(ID, available);
      this.#mirror.writeExtensions();
      return { wanted: available, installed };
    } finally {
      this.#updating = false;
      this.publish();
    }
  }
}
