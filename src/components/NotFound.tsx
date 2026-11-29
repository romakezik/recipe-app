import { Link } from "react-router";
import { btnPrimary } from "./ui";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="font-display text-6xl font-semibold text-brand-600">404</p>
      <h1 className="mt-4 font-display text-2xl">Страница не найдена</h1>
      <p className="mt-2 text-stone-600">
        Такого адреса нет — возможно, ссылка устарела или в ней опечатка.
      </p>
      <Link to="/" className={`${btnPrimary} mt-6 inline-block`}>
        Вернуться к поиску
      </Link>
    </div>
  );
}
