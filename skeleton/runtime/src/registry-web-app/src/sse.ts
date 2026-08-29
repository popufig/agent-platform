import { ContractError } from "./contracts.ts";

const MAX_PENDING_CHARACTERS = 512 * 1_024;

export interface RawSseEvent {
  readonly event: string;
  readonly data: string;
}

export class StrictSseParser {
  readonly #decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
  #buffer = "";
  #eventName = "";
  #dataLines: string[] = [];
  #retainedCharacters = 0;

  #assertPendingBound(): void {
    if (this.#buffer.length + this.#retainedCharacters > MAX_PENDING_CHARACTERS) {
      throw new ContractError("SSE stream exceeded the bounded pending buffer");
    }
  }

  push(chunk: Uint8Array): readonly RawSseEvent[] {
    let text: string;
    try {
      text = this.#decoder.decode(chunk, { stream: true });
    } catch {
      throw new ContractError("SSE stream is not valid UTF-8");
    }
    this.#buffer += text;
    const events = this.#drainLines(false);
    this.#assertPendingBound();
    return events;
  }

  finish(): readonly RawSseEvent[] {
    try {
      this.#buffer += this.#decoder.decode();
    } catch {
      throw new ContractError("SSE stream ended with invalid UTF-8");
    }
    const events = this.#drainLines(true);
    this.#assertPendingBound();
    if (this.#buffer !== "" || this.#eventName !== "" || this.#dataLines.length !== 0) {
      throw new ContractError("SSE stream ended inside an event");
    }
    return events;
  }

  #drainLines(final: boolean): readonly RawSseEvent[] {
    const events: RawSseEvent[] = [];
    while (this.#buffer !== "") {
      let breakIndex = -1;
      let breakLength = 0;
      for (let index = 0; index < this.#buffer.length; index += 1) {
        const character = this.#buffer[index];
        if (character === "\n") {
          breakIndex = index;
          breakLength = 1;
          break;
        }
        if (character === "\r") {
          if (index + 1 === this.#buffer.length && !final) return events;
          breakIndex = index;
          breakLength = this.#buffer[index + 1] === "\n" ? 2 : 1;
          break;
        }
      }

      if (breakIndex === -1) {
        if (!final) return events;
        if (this.#retainedCharacters + this.#buffer.length > MAX_PENDING_CHARACTERS) {
          throw new ContractError("SSE stream exceeded the bounded pending buffer");
        }
        this.#processLine(this.#buffer, events);
        this.#buffer = "";
        return events;
      }

      const line = this.#buffer.slice(0, breakIndex);
      this.#buffer = this.#buffer.slice(breakIndex + breakLength);
      if (this.#retainedCharacters + line.length > MAX_PENDING_CHARACTERS) {
        throw new ContractError("SSE stream exceeded the bounded pending buffer");
      }
      this.#processLine(line, events);
    }
    return events;
  }

  #processLine(line: string, events: RawSseEvent[]): void {
    if (line === "") {
      if (this.#dataLines.length !== 0) {
        events.push(Object.freeze({
          event: this.#eventName === "" ? "message" : this.#eventName,
          data: this.#dataLines.join("\n"),
        }));
      }
      this.#eventName = "";
      this.#dataLines = [];
      this.#retainedCharacters = 0;
      return;
    }
    if (line.startsWith(":")) return;

    const separator = line.indexOf(":");
    const field = separator === -1 ? line : line.slice(0, separator);
    let value = separator === -1 ? "" : line.slice(separator + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    if (field === "event") {
      if (value.includes("\0")) throw new ContractError("SSE event name contains NUL");
      this.#retainedCharacters -= this.#eventName.length;
      this.#eventName = value;
      this.#retainedCharacters += value.length;
      this.#assertPendingBound();
    } else if (field === "data") {
      this.#retainedCharacters += value.length + (this.#dataLines.length === 0 ? 0 : 1);
      this.#dataLines.push(value);
      this.#assertPendingBound();
    }
  }
}
