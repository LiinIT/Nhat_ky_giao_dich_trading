type Level = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_ORDER: Record<Level, number> = { debug: 0, info: 1, warn: 2, error: 3 };
const MIN_LEVEL: Level = import.meta.env.DEV ? 'debug' : 'warn';

function write(level: Level, message: string, detail?: unknown) {
  if (LEVEL_ORDER[level] < LEVEL_ORDER[MIN_LEVEL]) return;
  const line = `${new Date().toISOString()} ${level.toUpperCase()} ${message}`;
  const sink = level === 'debug' ? console.debug : console[level];
  if (detail === undefined) sink(line);
  else sink(line, detail);
}

export const log = {
  d: (message: string, detail?: unknown) => write('debug', message, detail),
  i: (message: string, detail?: unknown) => write('info', message, detail),
  w: (message: string, detail?: unknown) => write('warn', message, detail),
  e: (message: string, error?: unknown) => write('error', message, error),
};
