import { useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate } from "react-router";
import { useAuth } from "./hooks/useAuth";
import { useFavorites } from "./hooks/useFavorites";
import PrivateRoute from "./components/PrivateRoute";
import NotFound from "./components/NotFound";
import Home from "./pages/Home";
import Favorites from "./pages/Favorites";
import HistoryPage from "./pages/History";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyRecipes from "./pages/MyRecipes";
import NewRecipe from "./pages/NewRecipe";
import EditRecipe from "./pages/EditRecipe";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive
      ? "bg-brand-100 text-brand-800"
      : "text-stone-600 hover:bg-stone-200/60 hover:text-ink"
  }`;

function NavLinks({
  enabled,
  isUser,
  count,
}: {
  enabled: boolean;
  isUser: boolean;
  count: number;
}) {
  return (
    <>
      <NavLink to="/" className={navLinkClass} end>
        Поиск
      </NavLink>
      {enabled && (
        <NavLink to="/favorites" className={navLinkClass}>
          Избранное
          {count > 0 && (
            <span className="ml-1.5 rounded-full bg-brand-600 px-2 py-0.5 text-xs font-semibold text-white">
              {count}
            </span>
          )}
        </NavLink>
      )}
      <NavLink to="/history" className={navLinkClass}>
        История
      </NavLink>
      {isUser && (
        <NavLink to="/my-recipes" className={navLinkClass}>
          Мои рецепты
        </NavLink>
      )}
    </>
  );
}

export default function App() {
  const { user, loading, signOut } = useAuth();
  const { ids, enabled } = useFavorites();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  const handleSignOut = async () => {
    setSigningOut(true);
    setSignOutError("");
    navigate("/");

    try {
      await signOut();
    } catch {
      setSignOutError(
        "Не удалось выйти. Проверьте соединение и попробуйте ещё раз.",
      );
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center gap-x-2 gap-y-1.5 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="font-display text-lg font-semibold tracking-tight text-ink"
          >
            Что приготовить<span className="text-brand-600">?</span>
          </Link>

          <div className="ml-2 hidden items-center gap-1 md:flex">
            <NavLinks enabled={enabled} isUser={!!user} count={ids.length} />
          </div>

          <div className="ml-auto flex items-center gap-2">
            {loading ? (
              <span
                aria-hidden="true"
                className="h-8 w-36 animate-pulse rounded-lg bg-stone-200/70"
              />
            ) : user ? (
              <>
                <span
                  title={user.email ?? undefined}
                  className="hidden max-w-44 truncate text-sm text-stone-500 sm:block"
                >
                  {user.email}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-200/60 hover:text-ink disabled:opacity-50"
                >
                  {signingOut ? "Выходим…" : "Выйти"}
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navLinkClass}>
                  Войти
                </NavLink>
                <Link
                  to="/register"
                  className="rounded-lg bg-brand-600 px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-brand-700"
                >
                  Регистрация
                </Link>
              </>
            )}
          </div>

          <div className="flex w-full flex-wrap items-center gap-1 md:hidden">
            <NavLinks enabled={enabled} isUser={!!user} count={ids.length} />
          </div>
        </nav>
      </header>

      {signOutError && (
        <div
          role="alert"
          className="border-b border-red-200 bg-red-50 py-2.5 text-sm text-red-800"
        >
          <div className="mx-auto flex w-full max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <span>{signOutError}</span>
            <button
              type="button"
              onClick={() => setSignOutError("")}
              className="ml-auto cursor-pointer font-medium underline underline-offset-2 hover:text-red-950"
            >
              Скрыть
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<PrivateRoute />}>
            <Route path="/my-recipes" element={<MyRecipes />} />
            <Route path="/my-recipes/new" element={<NewRecipe />} />
            <Route path="/my-recipes/:id/edit" element={<EditRecipe />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}
