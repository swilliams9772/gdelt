const MIN_INTERVAL_MS = 5200;

let lastRequestTime = 0;
let queue: (() => void)[] = [];
let processing = false;

function processQueue() {
  if (processing || queue.length === 0) return;
  processing = true;

  const now = Date.now();
  const elapsed = now - lastRequestTime;
  const waitMs = elapsed >= MIN_INTERVAL_MS ? 0 : MIN_INTERVAL_MS - elapsed;

  setTimeout(() => {
    const next = queue.shift();
    if (next) {
      lastRequestTime = Date.now();
      next();
    }
    processing = false;
    if (queue.length > 0) processQueue();
  }, waitMs);
}

export function waitForSlot(): Promise<void> {
  return new Promise((resolve) => {
    queue.push(resolve);
    processQueue();
  });
}
