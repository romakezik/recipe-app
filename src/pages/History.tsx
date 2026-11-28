import { useState } from "react";
import { Link } from "react-router";
import { useHistory } from "../store/useHistoryStore";
import MealModalLoader from "../components/MealModalLoader";
import { MealCard } from "../components/MealCard";
import { CardGridSkeleton } from "../components/CardSkeleton";
import EmptyState from "../components/EmptyState";
import { useMeals } from "../hooks/useMeals";
import { plural } from "../lib/plural";
import { btnPrimary, errorBanner } from "../components/ui";

const GRID =
  "grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6";

export default function HistoryPage() {
  const historyIds = useHistory((s) => s.historyIds);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { meals, isLoading, isAnyError } = useMeals(historyIds);

  if (historyIds.length === 0) {
    return (
      <EmptyState
        title="Вы пока ничего не открывали"
        text="Здесь появятся рецепты, которые вы открывали."
        action={
          <Link to="/" className={btnPrimary}>
            Найти первый рецепт
          </Link>
        }
      />
    );
  }

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h1 className="font-display text-2xl sm:text-3xl">Вы ранее смотрели</h1>
        <p className="text-sm text-stone-500">
          {historyIds.length}{" "}
          {plural(historyIds.length, "рецепт", "рецепта", "рецептов")}
        </p>
      </header>

      {isAnyError && (
        <div role="alert" className={`${errorBanner} mb-5`}>
          <span>
            Некоторые рецепты не удалось загрузить. Обновите страницу.
          </span>
        </div>
      )}

      {isLoading ? (
        <CardGridSkeleton count={Math.min(historyIds.length, 8)} />
      ) : (
        <ul className={GRID}>
          {meals.map((m) => (
            <MealCard
              key={m.idMeal}
              meal={m}
              onOpen={setSelectedId}
              actionButton={null}
            />
          ))}
        </ul>
      )}

      {selectedId && (
        <MealModalLoader id={selectedId} onClose={() => setSelectedId(null)} />
      )}
    </div>
  );
}
