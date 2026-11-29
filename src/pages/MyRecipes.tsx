import { useState } from "react";
import { Link } from "react-router";
import { MealCard } from "../components/MealCard";
import MealModal from "../components/MealModal";
import ConfirmDialog from "../components/ConfirmDialog";
import { CardGridSkeleton } from "../components/CardSkeleton";
import EmptyState from "../components/EmptyState";
import { useAuth } from "../hooks/useAuth";
import { useDeleteRecipe, useMyRecipes } from "../hooks/useMyRecipes";
import { plural } from "../lib/plural";
import { PencilIcon, PlusIcon, TrashIcon } from "../components/icons";
import { btnPrimary, errorBanner } from "../components/ui";

const GRID =
  "grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6";

export default function MyRecipes() {
  const { user } = useAuth();
  const { data: meals, isPending, isError, refetch } = useMyRecipes(user?.id);
  const remove = useDeleteRecipe();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const header = (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="font-display text-2xl sm:text-3xl">Мои рецепты</h1>
        {meals && (
          <p className="text-sm text-stone-500">
            {meals.length}{" "}
            {plural(meals.length, "рецепт", "рецепта", "рецептов")}
          </p>
        )}
      </div>
      <Link
        to="/my-recipes/new"
        className={`${btnPrimary} inline-flex items-center gap-2`}
      >
        <PlusIcon className="h-4 w-4" />
        Новый рецепт
      </Link>
    </header>
  );

  if (isPending) {
    return (
      <div>
        {header}
        <CardGridSkeleton count={6} />
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        title="Не удалось загрузить рецепты"
        text="Проверьте соединение и попробуйте ещё раз."
        action={
          <button
            type="button"
            onClick={() => refetch()}
            className={btnPrimary}
          >
            Попробовать снова
          </button>
        }
      />
    );
  }

  const selected = meals.find((m) => m.idMeal === selectedId) ?? null;
  const confirmTarget = meals.find((m) => m.idMeal === confirmId) ?? null;

  const handleConfirmDelete = () => {
    if (!confirmTarget) return;
    const id = confirmTarget.idMeal;

    remove.mutate(id, {
      onSuccess: () => {
        setConfirmId(null);
        setSelectedId((current) => (current === id ? null : current));
      },
    });
  };

  return (
    <div>
      {header}

      {remove.isError && (
        <div role="alert" className={`${errorBanner} mb-5`}>
          <span>Не удалось удалить рецепт. Попробуйте ещё раз.</span>
          <button
            type="button"
            onClick={() => remove.reset()}
            className="ml-auto cursor-pointer font-medium underline underline-offset-2"
          >
            Скрыть
          </button>
        </div>
      )}

      {meals.length === 0 ? (
        <EmptyState
          title="Своих рецептов пока нет"
          text="Создайте первый: он сохранится в Supabase и будет виден только вам — доступ ограничен на уровне базы (RLS)."
          action={
            <Link to="/my-recipes/new" className={btnPrimary}>
              Создать рецепт
            </Link>
          }
        />
      ) : (
        <ul className={GRID}>
          {meals.map((m) => {
            const removing = remove.isPending && remove.variables === m.idMeal;
            return (
              <MealCard
                key={m.idMeal}
                meal={m}
                onOpen={setSelectedId}
                actionButton={
                  <div className="absolute top-2.5 right-2.5 z-10 flex gap-1.5">
                    <Link
                      to={`/my-recipes/${m.idMeal}/edit`}
                      aria-label={`Редактировать рецепт «${m.strMeal}»`}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-stone-600 shadow-sm ring-1 ring-stone-200/80 backdrop-blur transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setConfirmId(m.idMeal)}
                      disabled={removing}
                      aria-label={`Удалить рецепт «${m.strMeal}»`}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-stone-600 shadow-sm ring-1 ring-stone-200/80 backdrop-blur transition-colors hover:text-red-600 focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                }
              />
            );
          })}
        </ul>
      )}

      {selected && (
        <MealModal meal={selected} onClose={() => setSelectedId(null)} />
      )}

      {confirmTarget && (
        <ConfirmDialog
          title="Удалить рецепт?"
          description={`Рецепт «${confirmTarget.strMeal}» будет удалён навсегда, восстановить его не получится.`}
          confirmLabel={remove.isPending ? "Удаляем…" : "Удалить"}
          pending={remove.isPending}
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmId(null)}
        />
      )}
    </div>
  );
}
