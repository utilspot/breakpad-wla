import { STACKWALKS, run } from './db';
import type { SymbolAttachment } from './api';
import type { StackwalkOptions, ToolResult } from './types';

/**
 * The last stack walk of each minidump, kept in this browser so opening the
 * dump shows it without asking the server. Only "Refresh" replaces it.
 */
export interface CachedStackwalk {
  minidumpId: string;
  /** The options it ran with; `format` decides how the output is shown. */
  options: StackwalkOptions;
  result: ToolResult;
  /** Milliseconds since the epoch. */
  ran: number;
  /** The symbol files it ran with (see symbolsSignature); missing in entries cached by older builds. */
  symbols?: string;
}

/** Names one set of symbol files; a file added again for the same module gets a new `added`, so it counts as a change. */
export function symbolsSignature(symbols: SymbolAttachment[]): string {
  return symbols
    .map(({ symbol }) => `${symbol.key}@${symbol.added}`)
    .sort()
    .join('\n');
}

/** Entries without a result were cached from a failed run by older builds; they count as nothing cached. */
export async function getCachedStackwalk(minidumpId: string): Promise<CachedStackwalk | null> {
  const entry = await run<CachedStackwalk | undefined>(STACKWALKS, 'readonly', (store) => store.get(minidumpId));
  return entry?.result ? entry : null;
}

export async function cacheStackwalk(entry: CachedStackwalk): Promise<void> {
  await run(STACKWALKS, 'readwrite', (store) => store.put(entry));
}

export async function deleteCachedStackwalk(minidumpId: string): Promise<void> {
  await run(STACKWALKS, 'readwrite', (store) => store.delete(minidumpId));
}
