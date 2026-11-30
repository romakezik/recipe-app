import type { Database } from "../types/database.types";
import type { RecipeFormValues } from "./recipeSchema";

type RecipeRow = Database["public"]["Tables"]["recipes"]["Row"];

const placeholderSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">' +
  '<rect width="600" height="600" fill="#efe7db"/>' +
  '<circle cx="300" cy="300" r="150" fill="none" stroke="#d8cbb8" stroke-width="12"/>' +
  '<circle cx="300" cy="300" r="94" fill="none" stroke="#d8cbb8" stroke-width="10"/></svg>';

export const MEAL_PLACEHOLDER =
  "data:image/svg+xml," + encodeURIComponent(placeholderSvg);

export interface Meal {
  idMeal: string;
  strMeal: string;
  strMealThumb: string | null;
  strCategory: string;
  strArea: string;
  strInstructions: string;
  ingredients: string[];
}

export function mealMeta(area: string, category: string): string {
  return [area, category].filter(Boolean).join(" · ");
}

export function toMeal(raw: Record<string, string | null>): Meal {
  const instructions = (raw.strInstructions || "")
    .replace(/\r\n?/g, "\n")
    .replace(/\s*▢\s*/g, "\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return {
    idMeal: raw.idMeal || "",
    strMeal: raw.strMeal || "",
    strMealThumb: raw.strMealThumb ?? null,
    strCategory: raw.strCategory || "",
    strArea: raw.strArea || "",
    strInstructions: instructions,
    ingredients: toIngredients(raw),
  };
}

export function toIngredients(meal: Record<string, string | null>): string[] {
  return Array.from({ length: 20 }, (_, i) => meal[`strIngredient${i + 1}`])
    .map((s) => (s ?? "").trim())
    .filter(Boolean);
}

export function toOwnMeal(row: RecipeRow): Meal {
  return {
    idMeal: row.id,
    strMeal: row.title,
    strCategory: row.category,
    strArea: "",
    strInstructions: row.instructions,
    ingredients: row.ingredients,
    strMealThumb: row.image_url ?? null,
  };
}

export function toRecipeFormValues(meal: Meal): RecipeFormValues {
  return {
    title: meal.strMeal,
    category: meal.strCategory,
    ingredients: meal.ingredients.length > 0 ? meal.ingredients : [""],
    instructions: meal.strInstructions,
  };
}
