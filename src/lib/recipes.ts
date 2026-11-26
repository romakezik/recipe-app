import { getSupabase } from "./supabase";
import { toOwnMeal, type Meal } from "./meal";
import { parseIngredients, type RecipeFormValues } from "./recipeSchema";

export async function fetchMyRecipes(): Promise<Meal[]> {
  const { data, error } = await getSupabase()
    .from("recipes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data.map(toOwnMeal);
}

export async function fetchRecipeById(id: string): Promise<Meal | null> {
  const { data, error } = await getSupabase()
    .from("recipes")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data ? toOwnMeal(data) : null;
}

export async function createRecipe(input: RecipeFormValues): Promise<void> {
  const { error } = await getSupabase()
    .from("recipes")
    .insert({
      title: input.title,
      category: input.category,
      ingredients: parseIngredients(input.ingredients),
      instructions: input.instructions,
    });

  if (error) throw new Error(error.message);
}

export async function updateRecipe(
  id: string,
  input: RecipeFormValues,
): Promise<void> {
  const { error } = await getSupabase()
    .from("recipes")
    .update({
      title: input.title,
      category: input.category,
      ingredients: parseIngredients(input.ingredients),
      instructions: input.instructions,
    })
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export async function deleteRecipe(id: string): Promise<string> {
  const { error } = await getSupabase().from("recipes").delete().eq("id", id);

  if (error) throw new Error(error.message);

  return id;
}
