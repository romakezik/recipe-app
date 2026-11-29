import { Component, type ErrorInfo, type ReactNode } from "react";
import { btnPrimary } from "./ui";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Необработанная ошибка рендера:", error, info.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="mx-auto mt-16 max-w-md p-6 text-center">
        <h1 className="font-display text-2xl">Что-то пошло не так</h1>
        <p className="mt-2 leading-relaxed text-stone-600">
          Приложение столкнулось с непредвиденной ошибкой. Перезагрузка обычно
          решает проблему — ваши данные на сервере не пострадали.
        </p>
        <button
          type="button"
          onClick={this.handleReload}
          className={`${btnPrimary} mt-6`}
        >
          Перезагрузить страницу
        </button>
      </div>
    );
  }
}
