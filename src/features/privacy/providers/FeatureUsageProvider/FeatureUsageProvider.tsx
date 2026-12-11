import { ConsentGatedUsageProvider } from "@sito/app-core/usage";
import { env } from "@/config/env";
import { FEATURE_USAGE_APP, FOCUS_HABIT_FEATURES } from "@/shared/lib/featureUsage";
import { useConsent } from "@/features/privacy/providers/ConsentProvider";
import type { FeatureUsageProviderProps } from "./types";

const USAGE_CONFIG = {
  app: FEATURE_USAGE_APP,
  key: env.usageKey,
  endpoint: env.usageUrl,
  features: FOCUS_HABIT_FEATURES,
};

/**
 * Anonymous feature usage (sito-feature-usage): counts which actions are used, never who uses
 * them. Off without VITE_USAGE_URL, and until the user accepts it in the privacy notice.
 */
export const FeatureUsageProvider = ({ children }: FeatureUsageProviderProps) => {
  const { analytics } = useConsent();

  return (
    <ConsentGatedUsageProvider allowed={analytics === true} config={USAGE_CONFIG}>
      {children}
    </ConsentGatedUsageProvider>
  );
};
