export interface CspBuildOptions {
  readonly isDevelopment: boolean;
}

/**
 * ISO/IEC 27001 Annex A.8.26 & A.8.28 Single-Source Content-Security-Policy builder.
 * - Explicitly forbids `'wasm-unsafe-eval'` so untrusted WebAssembly modules cannot be
 *   compiled or instantiated in browser contexts.
 * - Restricts `connect-src`, `worker-src`, `object-src`, and `frame-ancestors` to self/none
 *   after replacing external cloud editor SDKs with local pure-JS Tiptap.
 */
export function buildContentSecurityPolicy(options: CspBuildOptions): string {
  const scriptDirectives = options.isDevelopment
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'";

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "img-src 'self' data: https:",
    "font-src 'self' data: https://fonts.gstatic.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    scriptDirectives,
    "connect-src 'self'",
  ].join("; ");
}
