// Runtime configuration for the VORTEX portal.
//
// apiBase = "" means "talk to whatever host served this page".
// When the backend serves the portal at /app/ this is already correct.
// In the Android APK there is no local backend, so set apiBase to your server,
// e.g. "https://vortex.example.com". CI overwrites this value from the
// VORTEX_API_BASE repository variable when building a release.
window.VORTEX_CONFIG = {
  apiBase: "",
};
