import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createRecipe,
  deleteRecipe,
  fetchMyRecipes,
  fetchRecipeById,
  updateRecipe,
} from "../lib/recipes";
import type { RecipeFormValues } from "../lib/recipeSchema";
import { useAuth } from "./useAuth";

export const myRecipesKey = ["my-recipes"] as const;
export const myRecipeItemKey = ["my-recipe"] as const;

export const myRecipesQueryOptions = (userId?: string) =>
  queryOptions({
    queryKey: [...myRecipesKey, userId],
    queryFn: fetchMyRecipes,
    enabled: !!userId,
  });

export function useMyRecipes(userId?: string) {
  return useQuery(myRecipesQueryOptions(userId));
}

export function useRecipe(id: string | undefined, userId?: string) {
  return useQuery({
    queryKey: [...myRecipeItemKey, id],
    queryFn: () => fetchRecipeById(id!),
    enabled: !!id && !!userId,
  });
}

export function useDeleteRecipe() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteRecipe,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: myRecipesKey });
      queryClient.invalidateQueries({ queryKey: myRecipeItemKey });
    },
  });
}

interface CreateInput {
  data: RecipeFormValues;
  imageBlob: Blob | null;
}

export function useCreateRecipe() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ data, imageBlob }: CreateInput) =>
      createRecipe(data, imageBlob, user!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: myRecipesKey });
    },
  });
}

interface UpdateInput {
  id: string;
  data: RecipeFormValues;
  imageBlob: Blob | null;
  removeImage: boolean;
}

export function useUpdateRecipe() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data, imageBlob, removeImage }: UpdateInput) =>
      updateRecipe(id, data, imageBlob, removeImage, user!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: myRecipesKey });
      queryClient.invalidateQueries({ queryKey: myRecipeItemKey });
    },
  });
}
