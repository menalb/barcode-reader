import { WebStorageStateStore } from 'oidc-client-ts'
import type { AuthProviderProps } from 'react-oidc-context'

const authority = import.meta.env.VITE_COGNITO_AUTHORITY
const clientId = import.meta.env.VITE_COGNITO_CLIENT_ID
const cognitoDomain = import.meta.env.VITE_COGNITO_DOMAIN

export const oidcConfig: AuthProviderProps = {
  authority,
  client_id: clientId,
  redirect_uri: `${window.location.origin}/callback`,
  response_type: 'code',
  scope: 'openid email profile',
  // Cognito access tokens carry no refresh grace beyond expiry — silent renew via refresh token.
  // Known accepted limitation: the renewal timer this drives can be throttled by the browser in
  // a backgrounded tab, so renewal can lag behind actual expiry. Covered by App.tsx's
  // addAccessTokenExpired handler (proactive redirect) and the existing API 401 safety net —
  // not worth a visibilitychange-triggered renewal for this app's scope.
  automaticSilentRenew: true,
  // Keep tokens out of localStorage (persists across tabs/sessions, wider XSS blast radius);
  // sessionStorage is cleared when the tab closes.
  userStore: new WebStorageStateStore({ store: window.sessionStorage }),
  // onSigninCallback is supplied by AuthProviderWithNavigate — it needs react-router's
  // useNavigate() to redirect properly (a raw history.replaceState here wouldn't notify
  // the router, leaving <Routes> stuck rendering nothing for the stale /callback path).
}

// Cognito doesn't implement the standard OIDC end_session_endpoint via discovery, so
// react-oidc-context's signoutRedirect() has nothing to call — sign-out goes straight
// to the Hosted UI's /logout endpoint instead.
export function cognitoSignOutUrl(): string {
  const logoutUri = window.location.origin
  return `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(logoutUri)}`
}
