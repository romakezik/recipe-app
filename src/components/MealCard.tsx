import { MEAL_PLACEHOLDER, mealMeta, type Meal } from "../lib/meal";
import { useFavorites } from "../hooks/useFavorites";
import { HeartIcon } from "./icons";
import type { ReactNode } from "react";

interface Props {
  meal: Meal;
  onOpen: (id: string) => void;
  actionButton: ReactNode;
}

export function MealCard({ meal, onOpen, actionButton }: Props) {
  const meta = mealMeta(meal.strArea, meal.strCategory);

  return (
    <li className="group relative overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200/70 transition-shadow duration-200 hover:shadow-md">
      <button
        type="button"
        onClick={() => onOpen(meal.idMeal)}
        className="block w-full cursor-pointer rounded-2xl text-left focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <img
          src={meal.strMealThumb || MEAL_PLACEHOLDER}
          alt={meal.strMeal}
          width={400}
          height={400}
          loading="lazy"
          className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="p-3.5">
          <span className="line-clamp-2 text-sm leading-snug font-medium sm:text-[15px]">
            {meal.strMeal}
          </span>
          {meta && (
            <span className="mt-1 block text-xs text-stone-500">{meta}</span>
          )}
        </div>
      </button>
      {actionButton}
    </li>
  );
}

export function FavoriteCardButton({
  mealId,
  title,
}: {
  mealId: string;
  title: string;
}) {
  const { enabled, isFavorite, toggle } = useFavorites();

  if (!enabled) return null;

  const fav = isFavorite(mealId);

  return (
    <button
      type="button"
      onClick={() => toggle(mealId)}
      aria-pressed={fav}
      aria-label={
        fav
          ? `Убрать «${title}» из избранного`
          : `Добавить «${title}» в избранное`
      }
      className={`absolute top-2.5 right-2.5 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/90 shadow-sm ring-1 ring-stone-200/80 backdrop-blur transition-colors hover:text-brand-600 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none ${
        fav ? "text-brand-600" : "text-stone-400"
      }`}
    >
      <HeartIcon filled={fav} className="h-5 w-5" />
    </button>
  );
}
