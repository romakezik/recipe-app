import { Link, useNavigate, useParams } from "react-router";
import { RecipeForm } from "../components/RecipeForm";
import EmptyState from "../components/EmptyState";
import { useAuth } from "../hooks/useAuth";
import { useRecipe, useUpdateRecipe } from "../hooks/useMyRecipes";
import { toRecipeFormValues } from "../lib/meal";
import type { RecipeFormValues } from "../lib/recipeSchema";
import { btnPrimary } from "../components/ui";

export default function EditRecipe() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: meal, isPending, isError } = useRecipe(id, user?.id);
  const mutation = useUpdateRecipe();

  if (isPending) {
    return (
      <div className="flex justify-center py-16" role="status">
        <span
          aria-hidden="true"
          className="h-2 w-40 animate-pulse rounded-full bg-stone-300"
        />
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        title="Не удалось загрузить рецепт"
        text="Проверьте соединение и попробуйте ещё раз."
        action={
          <Link to="/my-recipes" className={btnPrimary}>
            К моим рецептам
          </Link>
        }
      />
    );
  }

  if (!meal) {
    return (
      <EmptyState
        title="Рецепт не найден"
        text="Возможно, он удалён или ссылка неверная."
        action={
          <Link to="/my-recipes" className={btnPrimary}>
            К моим рецептам
          </Link>
        }
      />
    );
  }

  const onSubmit = (data: RecipeFormValues) => {
    mutation.mutate(
      { id: meal.idMeal, input: data },
      { onSuccess: () => navigate("/my-recipes") },
    );
  };

  return (
    <RecipeForm
      heading="Редактировать рецепт"
      submitLabel="Сохранить изменения"
      pendingLabel="Сохраняем…"
      isPending={mutation.isPending}
      error={
        mutation.isError
          ? "Не удалось сохранить рецепт. Попробуйте ещё раз."
          : null
      }
      defaultValues={toRecipeFormValues(meal)}
      onSubmit={onSubmit}
    />
  );
}
