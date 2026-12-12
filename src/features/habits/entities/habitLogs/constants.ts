export const LOGS_PATH = "/logs";
export const LOGS_BATCH_PATH = "/logs/batch";

/** Mutation key of the day toggles, to know when a burst of clicks has settled */
export const TOGGLE_LOG_MUTATION_KEY = ["toggleLog"] as const;
/** clientId of the placeholder log shown while a mark is saving */
export const OPTIMISTIC_LOG_CLIENT_ID = "optimistic";
