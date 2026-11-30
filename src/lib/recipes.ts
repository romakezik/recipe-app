import { getSupabase } from "./supabase";
import { toOwnMeal, type Meal } from "./meal";
import type { RecipeFormValues } from "./recipeSchema";

const BUCKET = "recipe-images";

function makeFileName(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

async function uploadImage(userId: string, blob: Blob): Promise<string> {
  const path = `${userId}/${makeFileName()}.jpg`;
  const supabase = getSupabase();
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, blob, { contentType: "image/jpeg", upsert: false });

  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

async function deleteImageByUrl(url: string): Promise<void> {
  const marker = `/${BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return;
  const path = decodeURIComponent(url.slice(idx + marker.length));
  await getSupabase().storage.from(BUCKET).remove([path]);
}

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

export async function createRecipe(
  input: RecipeFormValues,
  imageBlob: Blob | null,
  userId: string,
): Promise<void> {
  let imageUrl: string | null = null;
  if (imageBlob) {
    imageUrl = await uploadImage(userId, imageBlob);
  }

  const { error } = await getSupabase()
    .from("recipes")
    .insert({
      title: input.title,
      category: input.category,
      ingredients: input.ingredients,
      instructions: input.instructions,
      image_url: imageUrl,
    });

  if (error) {
    if (imageUrl) await deleteImageByUrl(imageUrl).catch(() => {});
    throw new Error(error.message);
  }
}

export async function updateRecipe(
  id: string,
  input: RecipeFormValues,
  imageBlob: Blob | null,
  removeImage: boolean,
  userId: string,
): Promise<void> {
  const { data: existing, error: fetchError } = await getSupabase()
    .from("recipes")
    .select("image_url")
    .eq("id", id)
    .single();

  if (fetchError) throw new Error(fetchError.message);

  const oldUrl: string | null = existing.image_url ?? null;
  let newUrl: string | null = oldUrl;
  let uploadedUrl: string | null = null;

  if (imageBlob) {
    uploadedUrl = await uploadImage(userId, imageBlob);
    newUrl = uploadedUrl;
  } else if (removeImage) {
    newUrl = null;
  }

  const { error } = await getSupabase()
    .from("recipes")
    .update({
      title: input.title,
      category: input.category,
      ingredients: input.ingredients,
      instructions: input.instructions,
      image_url: newUrl,
    })
    .eq("id", id);

  if (error) {
    if (uploadedUrl) await deleteImageByUrl(uploadedUrl).catch(() => {});
    throw new Error(error.message);
  }

  if (oldUrl && oldUrl !== newUrl) {
    await deleteImageByUrl(oldUrl).catch(() => {});
  }
}

export async function deleteRecipe(id: string): Promise<string> {
  const supabase = getSupabase();

  const { data: existing } = await supabase
    .from("recipes")
    .select("image_url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("recipes").delete().eq("id", id);
  if (error) throw new Error(error.message);

  const imageUrl = existing?.image_url ?? null;
  if (imageUrl) {
    await deleteImageByUrl(imageUrl).catch(() => {});
  }

  return id;
}
