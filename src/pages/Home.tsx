import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getCategories,
  getMealByCategory,
  getRandomMeal,
  searchMeals,
} from "../lib/api";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { type Meal } from "../lib/meal";
import { plural } from "../lib/plural";
import { MealCard, FavoriteCardButton } from "../components/MealCard";
import { CardGridSkeleton } from "../components/CardSkeleton";
import MealModalLoader from "../components/MealModalLoader";
import { CloseIcon, SearchIcon, ShuffleIcon } from "../components/icons";
import { btnSecondary } from "../components/ui";

const GRID = "grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4";
const RESULTS_GRID =
  "grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6";

const IDEA_COUNT = 4;
const PAGE_SIZE = 60;

function uniqueMeals(meals: Meal[]): Meal[] {
  const seen = new Set<string>();
  return meals.filter((meal) => {
    if (seen.has(meal.idMeal)) return false;
    seen.add(meal.idMeal);
    return true;
  });
}

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q")?.trim() ?? "";
  const category = searchParams.get("category") ?? "";

  const [input, setInput] = useState(q);
  const debouncedInput = useDebouncedValue(input, 300);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [ideaSeed, setIdeaSeed] = useState(0);
  const [pageState, setPageState] = useState({ key: "", page: 0 });

  const queryClient = useQueryClient();
  const resultsRef = useRef<HTMLElement>(null);

  const qRef = useRef(q);
  useEffect(() => {
    qRef.current = q;
  }, [q]);

  useEffect(() => {
    const next = debouncedInput.trim();
    if (next !== input.trim()) return;
    if (next === qRef.current) return;
    setSearchParams(next ? { q: next } : {}, { replace: true });
  }, [debouncedInput, input, setSearchParams]);

  useEffect(() => {
    const onPopState = () => {
      setInput(new URLSearchParams(window.location.search).get("q") ?? "");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const selectCategory = (name: string) => {
    setInput("");
    setSearchParams(category === name ? {} : { category: name });
  };

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: ({ signal }) => getCategories(signal),
    staleTime: Infinity,
  });

  const results = useQuery({
    queryKey: q ? ["meals", q] : ["category", category],
    queryFn: ({ signal }) =>
      q ? searchMeals(q, signal) : getMealByCategory(category, signal),
    enabled: q !== "" || category !== "",
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5,
  });

  const showResults = q !== "" || category !== "";

  const ideas = useQuery({
    queryKey: ["meal-ideas", ideaSeed],
    queryFn: async ({ signal }) => {
      const meals = uniqueMeals(
        (
          await Promise.all(
            Array.from({ length: IDEA_COUNT }, () => getRandomMeal(signal)),
          )
        ).filter((meal): meal is Meal => meal !== null),
      );
      for (const meal of meals) {
        queryClient.setQueryData(["meal", meal.idMeal], meal);
      }
      return meals;
    },
    enabled: !showResults,
    staleTime: Infinity,
  });

  const total = results.data?.length ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const queryKey = q || category;
  const page = pageState.key === queryKey ? pageState.page : 0;
  const safePage = Math.min(page, pageCount - 1);

  const goToPage = (next: number) => {
    setPageState({ key: queryKey, page: next });
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      <section className="mx-auto max-w-2xl text-center">
        <h1 className="font-display text-3xl leading-tight font-semibold sm:text-4xl">
          Что приготовить?
        </h1>
        <p className="mt-3 leading-relaxed text-stone-600">
          Найдите блюдо по названию или выберите категорию. Понравившиеся
          рецепты можно сохранить в избранное.
        </p>

        <div className="relative mt-6">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Например: chicken, lasagna, ramen"
            aria-label="Поиск рецептов по названию"
            className="w-full rounded-full border border-stone-300 bg-white py-3.5 pr-12 pl-12 text-ink shadow-sm transition-colors placeholder:text-stone-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
          />
          {input && (
            <button
              type="button"
              onClick={() => setInput("")}
              aria-label="Очистить поиск"
              className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-stone-400 transition-colors hover:bg-stone-100 hover:text-ink"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>

      {categories && (
        <section aria-label="Категории" className="mt-8">
          <h2 className="text-sm font-medium text-stone-500">Категории</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = category === cat && q === "";
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => selectCategory(cat)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:outline-none ${
                    active
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-stone-300 bg-white text-stone-700 hover:border-brand-400 hover:text-brand-700"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {!showResults && (
        <section aria-label="Случайные рецепты" className="mt-12">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <h2 className="font-display text-xl">Идеи на сегодня</h2>
            <button
              type="button"
              onClick={() => setIdeaSeed((seed) => seed + 1)}
              disabled={ideas.isPending}
              aria-label="Показать другие идеи"
              className={`${btnSecondary} inline-flex items-center gap-2`}
            >
              <ShuffleIcon className="h-4 w-4" />
              Другие идеи
            </button>
          </div>

          {ideas.isPending ? (
            <CardGridSkeleton count={IDEA_COUNT} grid={GRID} />
          ) : (
            ideas.data &&
            ideas.data.length > 0 && (
              <ul className={GRID}>
                {ideas.data.map((m) => (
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
            )
          )}
        </section>
      )}

      {showResults && (
        <section
          aria-label="Результаты"
          className="mt-12 scroll-mt-24"
          ref={resultsRef}
        >
          {results.isPending ? (
            <CardGridSkeleton count={8} />
          ) : results.isError ? (
            <div className="mx-auto max-w-xl rounded-2xl bg-white px-6 py-10 text-center shadow-sm ring-1 ring-stone-200/70">
              <h2 className="font-display text-xl">
                Не удалось загрузить рецепты
              </h2>
              <p className="mt-2 text-sm text-stone-500">
                Проверьте соединение и попробуйте ещё раз.
              </p>
              <button
                type="button"
                onClick={() => results.refetch()}
                className={`${btnSecondary} mt-5`}
              >
                Попробовать снова
              </button>
            </div>
          ) : results.data.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-12 text-center">
              <h2 className="font-display text-xl">Ничего не нашлось</h2>
              <p className="mt-2 text-sm text-stone-600">
                {q ? (
                  <>
                    По запросу «{q}» в базе блюд нет. База англоязычная —
                    попробуйте, например, «chicken» или выберите категорию.
                  </>
                ) : (
                  "В этой категории пока нет блюд."
                )}
              </p>
            </div>
          ) : (
            <>
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h2 className="font-display text-xl">
                  {q ? `По запросу «${q}»` : category}
                </h2>
                <p className="text-sm text-stone-500">
                  {total} {plural(total, "рецепт", "рецепта", "рецептов")}
                </p>
              </div>
              <ul
                className={`${RESULTS_GRID} transition-opacity ${
                  results.isFetching && !results.isPending ? "opacity-60" : ""
                }`}
              >
                {results.data
                  .slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE)
                  .map((m) => (
                    <MealCard
                      key={m.idMeal}
                      meal={m}
                      onOpen={setSelectedId}
                      actionButton={
                        <FavoriteCardButton
                          mealId={m.idMeal}
                          title={m.strMeal}
                        />
                      }
                    />
                  ))}
              </ul>
              {pageCount > 1 && (
                <nav
                  aria-label="Страницы результатов"
                  className="mt-8 flex items-center justify-center gap-4"
                >
                  <button
                    type="button"
                    onClick={() => goToPage(safePage - 1)}
                    disabled={safePage === 0}
                    className={`${btnSecondary} disabled:opacity-40`}
                  >
                    Назад
                  </button>
                  <span className="text-sm text-stone-500">
                    Страница {safePage + 1} из {pageCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => goToPage(safePage + 1)}
                    disabled={safePage === pageCount - 1}
                    className={`${btnSecondary} disabled:opacity-40`}
                  >
                    Вперёд
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      )}

      {selectedId && (
        <MealModalLoader id={selectedId} onClose={() => setSelectedId(null)} />
      )}
    </div>
  );
}
