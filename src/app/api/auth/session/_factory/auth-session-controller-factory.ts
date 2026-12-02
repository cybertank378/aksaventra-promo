import { AuthSessionController } from "@/core/auth/auth-session-controller";
import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getCsrfGuard } from "@/core/auth/csrf-guard";
import { getAppConfig } from "@/core/config/app-config";

/**
 * Composition root factory for /api/auth/session.
 */
export function makeAuthSessionController(): AuthSessionController {
  return new AuthSessionController({
    sessionManager: getCmsSessionManager(),
    csrfGuard: getCsrfGuard(),
    appConfig: getAppConfig(),
  });
}
