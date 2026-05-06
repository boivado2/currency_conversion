function write(level: 'log' | 'error', message: string, meta?: unknown): void {
  const payload = meta ? ` ${JSON.stringify(meta, Object.getOwnPropertyNames(meta))}` : '';
  console[level](`[${new Date().toISOString()}] ${message}${payload}`);
}

export const appLogger = {
  info(message: string, meta?: unknown): void {
    write('log', message, meta);
  },
  error(message: string, meta?: unknown): void {
    write('error', message, meta);
  },
};

export const timeLogger = {
  start(label: string): void {
    console.time(label);
  },
  end(label: string): void {
    console.timeEnd(label);
  },
};
