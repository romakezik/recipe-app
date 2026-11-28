import { useEffect } from "react";
import { useMeal } from "../hooks/useMeal";
import { useFavorites } from "../hooks/useFavorites";
import { useHistory } from "../store/useHistoryStore";
import MealModal from "./MealModal";
import ModalShell from "./ModalShell";
import { HeartIcon } from "./icons";

interface Props {
  id: string;
  onClose: () => void;
}

export default function MealModalLoader({ id, onClose }: Props) {
  const { data: meal, isPending, isError, refetch } = useMeal(id);

  const { enabled, isFavorite, toggle } = useFavorites();
  const addToHistory = useHistory((s) => s.add);

  useEffect(() => {
    if (meal) {
      addToHistory(meal.idMeal);
    }
  }, [meal, addToHistory]);

  if (isPending) {
    return (
      <ModalShell
        onClose={onClose}
        ariaLabel="Загрузка рецепта"
        className="w-full max-w-2xl p-0"
      >
        <div aria-hidden="true" className="animate-pulse">
          <div className="aspect-[8/5] w-full bg-stone-200/70" />
          <div className="space-y-3 p-8">
            <div className="h-7 w-2/3 rounded bg-stone-200/70" />
            <div className="h-4 w-1/3 rounded bg-stone-200/70" />
            <div className="h-3 w-full rounded bg-stone-200/70" />
            <div className="h-3 w-5/6 rounded bg-stone-200/70" />
          </div>
        </div>
      </ModalShell>
    );
  }

  if (isError || !meal) {
    return (
      <ModalShell
        onClose={onClose}
        ariaLabel="Ошибка загрузки"
        className="w-full max-w-sm p-6 text-center"
      >
        <h2 className="font-display text-lg">Не удалось загрузить рецепт</h2>
        <p className="mt-2 text-sm text-stone-500">
          Проверьте соединение и попробуйте ещё раз.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="cursor-pointer rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-700"
          >
            Попробовать снова
          </button>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg px-4 py-2.5 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-100"
          >
            Закрыть
          </button>
        </div>
      </ModalShell>
    );
  }

  const fav = isFavorite(meal.idMeal);

  return (
    <MealModal
      meal={meal}
      onClose={onClose}
      actionButton={
        enabled ? (
          <button
            type="button"
            onClick={() => toggle(meal.idMeal)}
            aria-pressed={fav}
            aria-label={fav ? "Убрать из избранного" : "Добавить в избранное"}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:outline-none ${
              fav
                ? "bg-brand-600 text-white hover:bg-brand-700"
                : "bg-white text-ink ring-1 ring-stone-300 hover:text-brand-700 hover:ring-brand-400"
            }`}
          >
            <HeartIcon filled={fav} className="h-4 w-4" />
            {fav ? "В избранном" : "В избранное"}
          </button>
        ) : undefined
      }
    />
  );
}
