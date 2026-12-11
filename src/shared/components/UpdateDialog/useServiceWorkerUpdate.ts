import { useEffect, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { isPageControlledBySW, scheduleUpdateChecks } from "./utils";

export const useServiceWorkerUpdate = () => {
  const [updating, setUpdating] = useState(false);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW: scheduleUpdateChecks,
    onRegisterError: (error) => {
      console.error(error);
    },
  });

  const isControlled = isPageControlledBySW();

  // After a hard reload the page already runs the new build, but the new
  // worker is still waiting. vite-plugin-pwa only reloads on `controlling`
  // when the page was controlled at load, so prompting here never finishes.
  // Activate the waiting worker silently instead.
  useEffect(() => {
    if (!needRefresh || isControlled) return;
    setNeedRefresh(false);
    void updateServiceWorker();
  }, [needRefresh, isControlled, setNeedRefresh, updateServiceWorker]);

  const dismissUpdate = () => {
    setNeedRefresh(false);
  };

  const applyUpdate = async () => {
    setUpdating(true);
    // Activates the waiting worker; the page reloads when it takes control
    await updateServiceWorker(true);
  };

  return {
    needRefresh: needRefresh && isControlled,
    updating,
    dismissUpdate,
    applyUpdate,
  };
};
