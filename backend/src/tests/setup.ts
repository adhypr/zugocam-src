import { afterEach, vi } from "vitest";

// Jangan biarkan environment buatan satu pengujian memengaruhi pengujian lain.
afterEach(() => {
  vi.unstubAllEnvs();
});
