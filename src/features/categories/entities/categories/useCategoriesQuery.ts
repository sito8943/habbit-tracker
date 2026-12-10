import { useQuery } from "@tanstack/react-query";
import { useDataScope } from "@/features/auth/hooks";
import { queryKeys } from "@/shared/lib/query/queryKeys";
import { useCategoriesClient } from "./useCategoriesClient";

export const useCategoriesQuery = () => {
  const scope = useDataScope();
  const client = useCategoriesClient();

  return useQuery({
    queryKey: queryKeys.categories(scope),
    queryFn: () => client.listCategories(),
    enabled: scope !== undefined,
  });
};
