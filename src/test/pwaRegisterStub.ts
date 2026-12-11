// Stand-in for `virtual:pwa-register/react` under Vitest (the real module only exists in the Vite build)
export const useRegisterSW = () => ({
  needRefresh: [false, () => {}] as const,
  offlineReady: [false, () => {}] as const,
  updateServiceWorker: async () => {},
});
