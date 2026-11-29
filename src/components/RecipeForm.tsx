import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CATEGORIES,
  recipeSchema,
  type RecipeFormValues,
} from "../lib/recipeSchema";
import { btnPrimary, inputClass } from "./ui";

interface Props {
  heading: string;
  submitLabel: string;
  pendingLabel: string;
  isPending: boolean;
  error: string | null;
  defaultValues?: RecipeFormValues;
  onSubmit: (data: RecipeFormValues) => void;
}

const fieldError = "mt-1.5 text-sm text-red-600";

export function RecipeForm({
  heading,
  submitLabel,
  pendingLabel,
  isPending,
  error,
  defaultValues,
  onSubmit,
}: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RecipeFormValues>({
    resolver: zodResolver(recipeSchema),
    defaultValues,
  });

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-2xl sm:text-3xl">{heading}</h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-6 flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200/70 sm:p-8"
      >
        <div>
          <label
            htmlFor="recipe-title"
            className="mb-1.5 block text-sm font-medium"
          >
            Название
          </label>
          <input
            id="recipe-title"
            type="text"
            placeholder="Борщ с черносливом"
            {...register("title")}
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? "recipe-title-error" : undefined}
            className={inputClass}
          />
          {errors.title && (
            <p id="recipe-title-error" role="alert" className={fieldError}>
              {errors.title.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="recipe-category"
            className="mb-1.5 block text-sm font-medium"
          >
            Категория
          </label>
          <select
            id="recipe-category"
            {...register("category")}
            aria-invalid={!!errors.category}
            aria-describedby={
              errors.category ? "recipe-category-error" : undefined
            }
            className={inputClass}
          >
            <option value="">Выберите…</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {errors.category && (
            <p id="recipe-category-error" role="alert" className={fieldError}>
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="recipe-ingredients"
            className="mb-1.5 block text-sm font-medium"
          >
            Ингредиенты
          </label>
          <p
            id="recipe-ingredients-hint"
            className="mb-1.5 text-xs text-stone-500"
          >
            Каждый ингредиент — с новой строки
          </p>
          <textarea
            id="recipe-ingredients"
            rows={5}
            placeholder={"Соль\nПерец\nКурица"}
            {...register("ingredients")}
            aria-invalid={!!errors.ingredients}
            aria-describedby={
              [
                "recipe-ingredients-hint",
                errors.ingredients ? "recipe-ingredients-error" : "",
              ]
                .filter(Boolean)
                .join(" ") || undefined
            }
            className={inputClass}
          />
          {errors.ingredients && (
            <p
              id="recipe-ingredients-error"
              role="alert"
              className={fieldError}
            >
              {errors.ingredients.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="recipe-instructions"
            className="mb-1.5 block text-sm font-medium"
          >
            Инструкция
          </label>
          <textarea
            id="recipe-instructions"
            rows={7}
            placeholder="Как готовить: шаги, время, температуры…"
            {...register("instructions")}
            aria-invalid={!!errors.instructions}
            aria-describedby={
              errors.instructions ? "recipe-instructions-error" : undefined
            }
            className={inputClass}
          />
          {errors.instructions && (
            <p
              id="recipe-instructions-error"
              role="alert"
              className={fieldError}
            >
              {errors.instructions.message}
            </p>
          )}
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button type="submit" disabled={isPending} className={btnPrimary}>
          {isPending ? pendingLabel : submitLabel}
        </button>
      </form>
    </div>
  );
}
