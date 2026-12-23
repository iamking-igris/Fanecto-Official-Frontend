/**
 * Fanecto API layer — public surface.
 *
 * Layering (Phase 4 separation of concerns):
 *
 *   config.ts     environment-derived backend origin
 *   errors.ts     transport-level failure model + safe user copy
 *   session.ts    bearer token holder + 401 notification
 *   client.ts     the single request executor (cancellation, timeout, parsing)
 *   services/     domain-specific operations (added per agreed contract)
 *   contracts/    typed request/response models, marked by agreement status
 *
 * UI components must never call `fetch` directly for business data — they go
 * through a domain service in `services/`, which in turn uses `client.ts`.
 *
 * Imports use explicit `.ts` extensions so this layer also loads under Node's
 * type-stripping test runner (same convention as src/lib/fanecto/).
 */

export { apiBaseUrl, isBackendConfigured } from "./config.ts";
export {
  liveUpdatesSocketUrl,
  fetchBadgeSummary,
  parseLiveEvent,
  toBadgeSummary,
  EMPTY_BADGES,
  type BadgeSummary,
  type LiveEvent,
} from "./services/realtime.ts";

export {
  request,
  api,
  ApiNotConfiguredError,
  DEFAULT_TIMEOUT_MS,
  type HttpMethod,
  type RequestOptions,
  type ApiResult,
} from "./client.ts";

export {
  ApiError,
  isApiError,
  kindForStatus,
  userMessageFor,
  parseFieldErrors,
  readErrorEnvelopeMessage,
  type ApiErrorKind,
  type ApiFieldError,
  type ApiErrorInit,
} from "./errors.ts";

export {
  getAccessToken,
  setAccessToken,
  hasAccessToken,
  clearAccessToken,
  onUnauthorized,
} from "./session.ts";

export {
  ENDPOINTS,
  endpointStatus,
  allEndpointsAgreed,
  backendContractMissing,
  type ApiEndpoint,
  type ContractStatus,
} from "./contracts.ts";
