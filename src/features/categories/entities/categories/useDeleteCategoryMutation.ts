import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDataScope } from "@/features/auth/hooks";
import { queryKeys } from "@/shared/lib/query/queryKeys";
import { useCategoriesClient } from "./useCategoriesClient";

/** Deleting a category sets `categoryId` to null on its habits (the server, or the guest client) */
export const useDeleteCategoryMutation = () => {
  const scope = useDataScope();
  const client = useCategoriesClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (categoryId: number) => client.deleteCategories([categoryId]),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.categories(scope) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.habits(scope) }),
      ]);
    },
  });
};
