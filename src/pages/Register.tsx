import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { getSupabase, isSupabaseConfigured } from "../lib/supabase";
import { authErrorMessage } from "../lib/authErrors";
import { btnPrimary, inputClass } from "../components/ui";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [confirmationNeeded, setConfirmationNeeded] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (password.length < 6) {
      setError("Пароль: минимум 6 символов");
      return;
    }

    setPending(true);
    setError("");

    if (!isSupabaseConfigured) {
      setError(authErrorMessage(null));
      setPending(false);
      return;
    }

    try {
      const { data, error: authError } = await getSupabase().auth.signUp({
        email,
        password,
      });

      if (authError) {
        setError(authErrorMessage(authError));
        return;
      }

      if (!data.session) {
        setConfirmationNeeded(true);
        return;
      }

      navigate("/my-recipes");
    } catch {
      setError("Произошла ошибка сети. Попробуйте ещё раз.");
    } finally {
      setPending(false);
    }
  };

  if (confirmationNeeded) {
    return (
      <div className="mx-auto max-w-md">
        <div className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-stone-200/70 sm:p-8">
          <h1 className="font-display text-2xl">Проверьте почту</h1>
          <p className="mt-3 text-sm leading-relaxed text-stone-600">
            Мы отправили письмо на{" "}
            <span className="font-medium text-ink">{email}</span>. Перейдите по
            ссылке из письма, чтобы подтвердить аккаунт, затем войдите.
          </p>
          <Link to="/login" className={`${btnPrimary} mt-6 inline-block`}>
            Перейти ко входу
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200/70 sm:p-8">
        <h1 className="font-display text-2xl">Регистрация</h1>
        <p className="mt-2 text-sm text-stone-500">
          Создайте аккаунт и запечатлейте свои вкусы.
        </p>

        <form onSubmit={handleRegister} className="mt-6 flex flex-col gap-4">
          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-sm font-medium"
            >
              Email
            </label>
            <input
              id="register-email"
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
              htmlFor="register-password"
              className="mb-1.5 block text-sm font-medium"
            >
              Пароль
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              placeholder="Придумайте пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              aria-describedby="register-password-hint"
              aria-invalid={error.includes("Пароль")}
              className={inputClass}
            />
            <p
              id="register-password-hint"
              className="mt-1.5 text-xs text-stone-500"
            >
              Минимум 6 символов
            </p>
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
            {pending ? "Создаём аккаунт…" : "Создать аккаунт"}
          </button>
        </form>
      </div>

      <p className="mt-5 text-center text-sm text-stone-600">
        Уже есть аккаунт?{" "}
        <Link
          to="/login"
          className="font-medium text-brand-700 underline underline-offset-2 hover:text-brand-800"
        >
          Войти
        </Link>
      </p>
    </div>
  );
}
