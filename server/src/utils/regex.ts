/**
 * Escapes special RegExp metacharacters in untrusted search strings to prevent Invalid RegExp errors or ReDoS.
 */
export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
