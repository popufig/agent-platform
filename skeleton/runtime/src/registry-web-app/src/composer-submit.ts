import { validMessageText } from "./contracts.ts";

/**
 * assistant-ui 0.15 treats trim-empty text as an empty composer. The platform
 * contract intentionally accepts whitespace, so those otherwise-valid values
 * need the explicit submission path in app.tsx.
 */
export function isWhitespaceComposerValue(value: string): boolean {
  return value.length !== 0 && value.trim().length === 0;
}

export function canSubmitWhitespaceComposerValue(value: string): boolean {
  return isWhitespaceComposerValue(value) && validMessageText(value);
}
