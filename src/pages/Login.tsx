import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { getSupabase, isSupabaseConfigured } from "../lib/supabase";
import { authErrorMessage } from "../lib/authErrors";
import { btnPrimary, inputClass } from "../components/ui";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPending(true);
    setError("");

    if (!isSupabaseConfigured) {
      setError(authErrorMessage(null));
      setPending(false);
      return;
    }

    try {
      const { error: authError } = await getSupabase().auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authErrorMessage(authError));
        return;
      }

      navigate("/my-recipes");
    } catch {
      setError("Не удалось подключиться к серверу. Проверьте интернет.");
    } finally {
      setPending(false);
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

          <button type="submit" disabled={pending} className={btnPrimary}>
            {pending ? "Входим…" : "Войти"}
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
