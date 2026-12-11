declare module "@fontsource/*" {}
declare module "@fontsource-variable/*" {}

interface ImportMetaEnv {
  readonly VITE_AUTH_URL?: string;
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** App version from package.json (Vite `define`) */
declare const __APP_VERSION__: string;
