import { useNavigate } from "react-router";
import { RecipeForm } from "../components/RecipeForm";
import { useCreateRecipe } from "../hooks/useMyRecipes";
import type { RecipeFormValues } from "../lib/recipeSchema";

export default function NewRecipe() {
  const navigate = useNavigate();
  const mutation = useCreateRecipe();

  const handleSubmit = (data: RecipeFormValues, imageBlob: Blob | null) => {
    mutation.mutate(
      { data, imageBlob },
      { onSuccess: () => navigate("/my-recipes") },
    );
  };

  return (
    <RecipeForm
      heading="Новый рецепт"
      submitLabel="Создать рецепт"
      pendingLabel="Создаём…"
      isPending={mutation.isPending}
      error={
        mutation.isError
          ? "Не удалось создать рецепт. Проверьте соединение и попробуйте ещё раз."
          : null
      }
      onSubmit={handleSubmit}
    />
  );
}
