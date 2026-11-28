import { useState } from "react";
import { Link } from "react-router";
import { useFavorites } from "../hooks/useFavorites";
import MealModalLoader from "../components/MealModalLoader";
import { MealCard, FavoriteCardButton } from "../components/MealCard";
import { CardGridSkeleton } from "../components/CardSkeleton";
import EmptyState from "../components/EmptyState";
import { useMeals } from "../hooks/useMeals";
import { plural } from "../lib/plural";
import { btnPrimary, errorBanner } from "../components/ui";

const GRID =
  "grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6";

export default function Favorites() {
  const { ids, enabled, isError, refetch, error, dismiss } = useFavorites();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { meals, isLoading, isAnyError } = useMeals(ids);

  if (!enabled) {
    return (
      <EmptyState
        title="Избранное доступно после входа"
        text="Войдите в аккаунт — рецепты сохранятся в вашем профиле и будут доступны с любого устройства."
        action={
          <Link to="/login" className={btnPrimary}>
            Войти
          </Link>
        }
      />
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl bg-white px-6 py-10 text-center shadow-sm ring-1 ring-stone-200/70">
        <h1 className="font-display text-xl">Не удалось загрузить избранное</h1>
        <p className="mt-2 text-sm text-stone-500">
          Проверьте соединение и попробуйте ещё раз.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className={`${btnPrimary} mt-5`}
        >
          Попробовать снова
        </button>
      </div>
    );
  }

  if (ids.length === 0) {
    return (
      <EmptyState
        title="В избранном пока пусто"
        text="Нажимайте на сердечко в карточке или в рецепте — блюдо появится здесь."
        action={
          <Link to="/" className={btnPrimary}>
            Найти рецепты
          </Link>
        }
      />
    );
  }

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h1 className="font-display text-2xl sm:text-3xl">Избранное</h1>
        <p className="text-sm text-stone-500">
          {ids.length} {plural(ids.length, "рецепт", "рецепта", "рецептов")}
        </p>
      </header>

      {error && (
        <div role="alert" className={`${errorBanner} mb-5`}>
          <span>Не удалось сохранить изменение — состояние восстановлено.</span>
          <button
            type="button"
            onClick={dismiss}
            className="ml-auto cursor-pointer font-medium underline underline-offset-2"
          >
            Скрыть
          </button>
        </div>
      )}

      {isAnyError && (
        <div role="alert" className={`${errorBanner} mb-5`}>
          <span>
            Некоторые рецепты не удалось загрузить. Обновите страницу.
          </span>
        </div>
      )}

      {isLoading ? (
        <CardGridSkeleton count={Math.min(ids.length, 8)} />
      ) : (
        <ul className={GRID}>
          {meals.map((m) => (
            <MealCard
              key={m.idMeal}
              meal={m}
              onOpen={setSelectedId}
              actionButton={
                <FavoriteCardButton mealId={m.idMeal} title={m.strMeal} />
              }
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
