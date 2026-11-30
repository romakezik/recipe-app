import { z } from "zod";

export const CATEGORY_SUGGESTIONS = [
  "Завтрак",
  "Обед",
  "Ужин",
  "Десерт",
  "Выпечка",
  "Салаты",
  "Супы",
  "Закуски",
  "Основное",
] as const;

export const recipeSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Введите название")
    .max(100, "Максимум 100 символов"),
  category: z
    .string()
    .trim()
    .min(1, "Введите категорию")
    .max(40, "Максимум 40 символов"),
  ingredients: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Введите ингредиент или удалите строку")
        .max(80, "Максимум 80 символов"),
    )
    .min(1, "Добавьте хотя бы один ингредиент")
    .max(40, "Максимум 40 ингредиентов"),
  instructions: z
    .string()
    .trim()
    .min(1, "Введите инструкцию")
    .max(2000, "Максимум 2000 символов"),
});

export type RecipeFormValues = z.infer<typeof recipeSchema>;
