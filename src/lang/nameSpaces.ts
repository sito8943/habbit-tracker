export const namespaces = ["common", "auth", "habits", "calendar", "categories"] as const;

export type Namespace = (typeof namespaces)[number];

export const DEFAULT_NAMESPACE: Namespace = "common";
