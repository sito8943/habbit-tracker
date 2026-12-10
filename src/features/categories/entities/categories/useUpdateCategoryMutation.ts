import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDataScope } from "@/features/auth/hooks";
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
  });
};
