import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDataScope } from "@/features/auth/hooks";
import { isSyncConflictError } from "@/shared/lib/api";
import { queryKeys } from "@/shared/lib/query/queryKeys";
import type { UpdateCategoryInput } from "./types";
import { useCategoriesClient } from "./useCategoriesClient";

export const useUpdateCategoryMutation = () => {
  const scope = useDataScope();
  const client = useCategoriesClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateCategoryInput) => client.updateCategory(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.categories(scope) });
    },
    onError: async (error) => {
      // Changed or deleted on another device: show the server's current row
      if (isSyncConflictError(error)) {
        await queryClient.invalidateQueries({ queryKey: queryKeys.categories(scope) });
      }
    },
  });
};
