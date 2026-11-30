import { act } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { RecipeForm } from "./RecipeForm";

const renderForm = (onSubmit: () => void = () => {}) =>
  render(
    <RecipeForm
      heading="Новый рецепт"
      submitLabel="Создать"
      pendingLabel="Создаём…"
      isPending={false}
      error={null}
      onSubmit={onSubmit}
    />,
  );

const fill = async (label: string, value: string) => {
  await act(async () => {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  });
};

const fillValid = async () => {
  await fill("Название", "Паста");
  await fill("Категория", "Обед");
  await fill("Инструкция", "Сварить.");
};

const paste = async (element: HTMLElement, text: string) => {
  await act(async () => {
    fireEvent.paste(element, { clipboardData: { getData: () => text } });
  });
};

describe("RecipeForm — ингредиенты построчно", () => {
  it("рендерит одну пустую строку и кнопку добавления", () => {
    renderForm();

    expect(screen.getByLabelText("Ингредиенты")).toHaveValue("");
    expect(
      screen.getByRole("button", { name: "Добавить ингредиент" }),
    ).toBeInTheDocument();
  });

  it("кнопка и Enter добавляют строку", () => {
    renderForm();

    fireEvent.click(
      screen.getByRole("button", { name: "Добавить ингредиент" }),
    );
    expect(screen.getAllByLabelText("Ингредиент")).toHaveLength(1);

    fireEvent.keyDown(screen.getAllByLabelText("Ингредиент")[0], {
      key: "Enter",
    });
    expect(screen.getAllByLabelText("Ингредиент")).toHaveLength(2);
  });

  it("вставка многострочного текста раскладывается по строкам", async () => {
    renderForm();

    await paste(screen.getByLabelText("Ингредиенты"), "Соль\nПерец\nЧеснок");

    const rows = [
      screen.getByLabelText("Ингредиенты"),
      ...screen.getAllByLabelText("Ингредиент"),
    ];
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveValue("Соль");
    expect(rows[1]).toHaveValue("Перец");
    expect(rows[2]).toHaveValue("Чеснок");
  });

  it("удаление единственной строки очищает её, а не убирает поле", async () => {
    renderForm();

    await fill("Ингредиенты", "Соль");
    await act(async () => {
      fireEvent.click(
        screen.getByRole("button", { name: "Удалить ингредиент 1" }),
      );
    });

    expect(screen.getByLabelText("Ингредиенты")).toHaveValue("");
    expect(screen.queryAllByLabelText("Ингредиент")).toHaveLength(0);
  });

  it("пустая строка блокирует сабмит с понятной ошибкой", async () => {
    const onSubmit = vi.fn();
    renderForm(onSubmit);

    await fillValid();
    fireEvent.click(screen.getByRole("button", { name: "Создать" }));

    await waitFor(() => {
      expect(
        screen.getByText("Введите ингредиент или удалите строку"),
      ).toBeInTheDocument();
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("сабмит отдаёт ингредиенты массивом", async () => {
    const onSubmit = vi.fn();
    renderForm(onSubmit);

    await fillValid();
    await fill("Ингредиенты", "Спагетти");
    fireEvent.click(
      screen.getByRole("button", { name: "Добавить ингредиент" }),
    );
    await fill("Ингредиент", "Пармезан");
    fireEvent.click(screen.getByRole("button", { name: "Создать" }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          ingredients: ["Спагетти", "Пармезан"],
        }),
        null,
        false,
      );
    });
  });
});
