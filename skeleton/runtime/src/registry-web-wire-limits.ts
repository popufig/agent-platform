/**
 * Shared bounded-wire contract for the disposable model-only Web preview.
 *
 * A valid sidecar retains at most 4,096 intents, hence at most 8,192 durable
 * user/assistant messages. The aggregate raw message UTF-8 payload is at most
 * 1 MiB. JSON can expand one valid, NUL-free one-byte control scalar to six
 * bytes (for example U+0001 -> "\\u0001"). With the service's exact 26-byte
 * message/Turn ids, a worst-case empty-text message object plus its array comma
 * is at most 151 bytes. Four KiB covers the success envelope, selectors, active
 * Turn, brackets, and whitespace-free framing around those exact fields.
 */
export const REGISTRY_WEB_MAX_RETAINED_MESSAGE_INTENTS = 4_096;
export const REGISTRY_WEB_MAX_COMMITTED_TRANSCRIPT_MESSAGES =
  REGISTRY_WEB_MAX_RETAINED_MESSAGE_INTENTS * 2;
export const REGISTRY_WEB_MAX_SESSION_TRANSCRIPT_BYTES = 1 * 1_024 * 1_024;

const MAX_JSON_TEXT_EXPANSION = 6;
const MAX_MESSAGE_METADATA_AND_SEPARATOR_BYTES = 151;
const MAX_TRANSCRIPT_ENVELOPE_BYTES = 4 * 1_024;

export const REGISTRY_WEB_DERIVED_MAX_TRANSCRIPT_RESPONSE_BYTES =
  REGISTRY_WEB_MAX_SESSION_TRANSCRIPT_BYTES * MAX_JSON_TEXT_EXPANSION +
  REGISTRY_WEB_MAX_COMMITTED_TRANSCRIPT_MESSAGES * MAX_MESSAGE_METADATA_AND_SEPARATOR_BYTES +
  MAX_TRANSCRIPT_ENVELOPE_BYTES;

export const REGISTRY_WEB_MAX_JSON_RESPONSE_BYTES = 8 * 1_024 * 1_024;

if (
  REGISTRY_WEB_DERIVED_MAX_TRANSCRIPT_RESPONSE_BYTES >
    REGISTRY_WEB_MAX_JSON_RESPONSE_BYTES
) {
  throw new Error("Registry Web JSON response bound is below its derived Transcript maximum");
}
