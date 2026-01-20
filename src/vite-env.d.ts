// ...existing code from src/vite-env.d.ts.../// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GEMINI_API_KEY: string
  // add other env variables here as needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}