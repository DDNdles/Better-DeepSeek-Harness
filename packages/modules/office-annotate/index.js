/**
 * Host shim for dsh-office-annotate.
 * Pure client UI plugin: the host entry exists so Cordis Loader discovers the
 * package and ships exports["./client"] to the browser surface without adding
 * any host overhead or system-prompt tokens.
 */
export const name = 'dsh-office-annotate';

export function apply() {}
