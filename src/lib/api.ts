import { toMeal, type Meal } from "./meal";

const BASE = "https://www.themealdb.com/api/json/v1/1";

export async function searchMeals(
  term: string,
  signal?: AbortSignal,
): Promise<Meal[]> {
  if (!term.trim()) return [];

  const res = await fetch(`${BASE}/search.php?s=${encodeURIComponent(term)}`, {
    signal,
  });

  if (!res.ok) throw new Error(`Ошибка ${res.status}`);
  const data = await res.json();
  return data.meals ? data.meals.map(toMeal) : [];
}

export async function getMealById(
  id: string,
  signal?: AbortSignal,
): Promise<Meal | null> {
  const res = await fetch(`${BASE}/lookup.php?i=${id}`, {
    signal,
  });

  if (!res.ok) throw new Error(`Ошибка ${res.status}`);
  const data = await res.json();
  return data.meals?.[0] ? toMeal(data.meals[0]) : null;
}

export async function getMealByCategory(
  category: string,
  signal?: AbortSignal,
): Promise<Meal[]> {
  const res = await fetch(
    `${BASE}/filter.php?c=${encodeURIComponent(category)}`,
    {
      signal,
    },
  );

  if (!res.ok) throw new Error(`Ошибка ${res.status}`);
  const data = await res.json();

  return data.meals ? data.meals.map(toMeal) : [];
}

export async function getCategories(signal?: AbortSignal): Promise<string[]> {
  const res = await fetch(`${BASE}/categories.php`, {
    signal,
  });

  if (!res.ok) throw new Error(`Ошибка ${res.status}`);
  const data = await res.json();

  return data.categories
    ? data.categories.map((c: { strCategory: string }) => c.strCategory)
    : [];
}

export async function getRandomMeal(
  signal?: AbortSignal,
): Promise<Meal | null> {
  const res = await fetch(`${BASE}/random.php`, { signal });

  if (!res.ok) throw new Error(`Ошибка ${res.status}`);
  const data = await res.json();
  return data.meals?.[0] ? toMeal(data.meals[0]) : null;
}
