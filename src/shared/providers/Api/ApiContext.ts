import { createContext } from "react";
import type { ApiManager } from "@/shared/lib/api";

export const ApiContext = createContext<ApiManager | null>(null);
