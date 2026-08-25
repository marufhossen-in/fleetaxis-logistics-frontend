/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string;
  readonly VITE_APP_TAGLINE?: string;
  readonly VITE_API_URL?: string;
  readonly VITE_MAP_STYLE_URL?: string;
  readonly VITE_MAP_ACCESS_TOKEN?: string;
  readonly VITE_FLAG_LIVE_TRACKING?: string;
  readonly VITE_FLAG_ROUTE_OPTIMIZE?: string;
  readonly VITE_FLAG_POD_CAPTURE?: string;
  readonly VITE_ANALYTICS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
