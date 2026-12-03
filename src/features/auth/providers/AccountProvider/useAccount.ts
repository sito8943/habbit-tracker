import { useContext } from "react";
import { AccountContext } from "./AccountContext";
import type { AccountContextValue } from "./types";

export const useAccount = (): AccountContextValue => {
  const context = useContext(AccountContext);

  if (context === undefined) {
    throw new Error("useAccount must be used within an AccountProvider");
  }

  return context;
};
