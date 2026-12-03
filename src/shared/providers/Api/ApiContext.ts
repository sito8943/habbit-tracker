import { createContext } from "react";
import type { ApiManager } from "../../lib/api";

export const ApiContext = createContext<ApiManager | null>(null);
