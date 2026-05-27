/**
 * Minimal structured logger.
 *
 * Writes one JSON object per log line to stdout/stderr so Vercel's log
 * collector (or any aggregator — Datadog, Loki, etc.) can parse fields
 * directly. No runtime dependency: keeps cold-start fast on serverless.
 *
 * Use:
 *   logger.info({ userId, route: '/api/leads' }, 'lead created');
 *   logger.error({ err, route: '/api/quotations/:id' }, 'update failed');
 *
 * In dev, set LOG_PRETTY=1 to get human-readable lines instead of JSON.
 */

type Level = 'debug' | 'info' | 'warn' | 'error';

const LEVELS: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const MIN_LEVEL: number = LEVELS[(process.env.LOG_LEVEL as Level) || 'info'] ?? LEVELS.info;
const PRETTY = process.env.LOG_PRETTY === '1';

/** Best-effort serialization that never throws — log lines must not crash the request. */
function safeSerialize(value: unknown): unknown {
  if (value instanceof Error) {
    return { name: value.name, message: value.message, stack: value.stack };
  }
  return value;
}

function emit(level: Level, context: Record<string, unknown>, message: string): void {
  if (LEVELS[level] < MIN_LEVEL) return;

  const safeCtx: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(context)) safeCtx[k] = safeSerialize(v);

  const entry = {
    level,
    time: new Date().toISOString(),
    msg: message,
    ...safeCtx,
  };

  const stream = level === 'error' || level === 'warn' ? process.stderr : process.stdout;

  try {
    stream.write(PRETTY
      ? `[${entry.time}] ${level.toUpperCase()} ${message} ${JSON.stringify(safeCtx)}\n`
      : `${JSON.stringify(entry)}\n`,
    );
  } catch {
    /* swallow — logging itself must never throw */
  }
}

export const logger = {
  debug: (ctx: Record<string, unknown>, msg: string) => emit('debug', ctx, msg),
  info:  (ctx: Record<string, unknown>, msg: string) => emit('info',  ctx, msg),
  warn:  (ctx: Record<string, unknown>, msg: string) => emit('warn',  ctx, msg),
  error: (ctx: Record<string, unknown>, msg: string) => emit('error', ctx, msg),
};
