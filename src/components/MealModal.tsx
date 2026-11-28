import { type ReactNode } from "react";
import { MEAL_PLACEHOLDER, mealMeta, type Meal } from "../lib/meal";
import ModalShell from "./ModalShell";

interface Props {
  meal: Meal;
  onClose: () => void;
  actionButton?: ReactNode;
}

export default function MealModal({ meal, onClose, actionButton }: Props) {
  const titleId = `meal-title-${meal.idMeal}`;
  const meta = mealMeta(meal.strArea, meal.strCategory);

  return (
    <ModalShell
      onClose={onClose}
      labelledBy={titleId}
      className="w-full max-w-2xl p-0"
    >
      <img
        src={meal.strMealThumb || MEAL_PLACEHOLDER}
        alt={meal.strMeal}
        width={672}
        height={420}
        className="aspect-[8/5] w-full object-cover"
      />

      <div className="p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id={titleId}
              className="font-display text-2xl leading-tight sm:text-3xl"
            >
              {meal.strMeal}
            </h2>
            {meta && <p className="mt-1.5 text-sm text-stone-500">{meta}</p>}
          </div>
          {actionButton}
        </div>

        <div className="mt-7 grid gap-8 md:grid-cols-5">
          <section className="md:col-span-2">
            <h3 className="font-display text-lg">Ингредиенты</h3>
            {meal.ingredients.length === 0 ? (
              <p className="mt-2 text-sm text-stone-500">
                Ингредиенты не указаны.
              </p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm text-stone-700">
                {meal.ingredients.map((ingredient, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-px w-3.5 shrink-0 bg-brand-400"
                    />
                    {ingredient}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="md:col-span-3">
            <h3 className="font-display text-lg">Приготовление</h3>
            {meal.strInstructions ? (
              <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-stone-700">
                {meal.strInstructions}
              </p>
            ) : (
              <p className="mt-2 text-sm text-stone-500">
                Инструкция не указана.
              </p>
            )}
          </section>
        </div>
      </div>
    </ModalShell>
  );
}
