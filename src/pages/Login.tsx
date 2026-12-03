import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";
import { getSupabase, isSupabaseConfigured } from "../lib/supabase";
import { authErrorMessage } from "../lib/authErrors";
import { btnPrimary, inputClass } from "../components/ui";

const DEMO_EMAIL = "demo@recipe.app";
const DEMO_PASSWORD = "demo12345";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState<"form" | "demo" | null>(null);
  const navigate = useNavigate();

  const authenticate = async (
    email: string,
    password: string,
    demo = false,
  ) => {
    if (!isSupabaseConfigured) {
      setError(authErrorMessage(null));
      return false;
    }

    try {
      const { error: authError } = await getSupabase().auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(
          demo
            ? "Демо-аккаунт пока недоступен. Попробуйте позже или войдите со своим аккаунтом."
            : authErrorMessage(authError),
        );
        return false;
      }

      return true;
    } catch {
      setError("Не удалось подключиться к серверу. Проверьте интернет.");
      return false;
    }
  };

  const handleLogin = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPending("form");
    setError("");

    const ok = await authenticate(email, password);
    if (ok) {
      navigate("/my-recipes");
    } else {
      setPending(null);
    }
  };

  const handleDemoLogin = async () => {
    setPending("demo");
    setError("");

    const ok = await authenticate(DEMO_EMAIL, DEMO_PASSWORD, true);
    if (ok) {
      navigate("/my-recipes");
    } else {
      setPending(null);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200/70 sm:p-8">
        <h1 className="font-display text-2xl">Вход</h1>
        <p className="mt-2 text-sm text-stone-500">
          Войдите, чтобы сохранять избранное и свои рецепты.
        </p>

        <form onSubmit={handleLogin} className="mt-6 flex flex-col gap-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-sm font-medium"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-sm font-medium"
            >
              Пароль
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Ваш пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className={inputClass}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending !== null}
            className={btnPrimary}
          >
            {pending === "form" ? "Входим…" : "Войти"}
          </button>

          <div className="flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-stone-200" />
            <span className="text-xs font-medium uppercase tracking-wide text-stone-400">
              или
            </span>
            <span className="h-px flex-1 bg-stone-200" />
          </div>

          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={pending !== null}
            className="w-full cursor-pointer rounded-lg border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-200/70 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending === "demo" ? "Входим…" : "Войти как демо-пользователь"}
          </button>
        </form>
      </div>

      <p className="mt-5 text-center text-sm text-stone-600">
        Нет аккаунта?{" "}
        <Link
          to="/register"
          className="font-medium text-brand-700 underline underline-offset-2 hover:text-brand-800"
        >
          Зарегистрируйтесь
        </Link>
      </p>
    </div>
  );
}
