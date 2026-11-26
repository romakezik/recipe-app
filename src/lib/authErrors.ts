import { isSupabaseConfigured } from "./supabase";

const MESSAGES: Record<string, string> = {
  invalid_credentials: "Неверный email или пароль",
  email_not_confirmed:
    "Подтвердите почту — мы отправили на неё письмо со ссылкой",
  user_already_exists: "Пользователь с такой почтой уже зарегистрирован",
  weak_password: "Пароль слишком короткий: минимум 6 символов",
  over_email_send_rate_limit:
    "Слишком много писем подряд. Подождите немного и попробуйте снова",
  over_request_rate_limit:
    "Слишком много попыток. Подождите немного и попробуйте снова",
};

export function authErrorMessage(error: unknown): string {
  if (!isSupabaseConfigured) {
    return "Supabase не настроен: скопируйте .env.example в .env и укажите ключи (см. README)";
  }

  const code = (error as { code?: string } | null)?.code;
  if (code && MESSAGES[code]) {
    return MESSAGES[code];
  }

  const message = (error as { message?: string } | null)?.message ?? "";
  if (/invalid login credentials/i.test(message)) {
    return MESSAGES.invalid_credentials;
  }
  if (/email not confirmed/i.test(message)) {
    return MESSAGES.email_not_confirmed;
  }
  if (/user already registered|already been registered/i.test(message)) {
    return MESSAGES.user_already_exists;
  }
  if (/password should be at least/i.test(message)) {
    return MESSAGES.weak_password;
  }
  if (/failed to fetch|networkerror/i.test(message)) {
    return "Нет соединения с сервером. Проверьте интернет и попробуйте снова";
  }

  return "Что-то пошло не так. Попробуйте ещё раз";
}
