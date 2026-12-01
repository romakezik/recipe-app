import { describe, it, expect } from "vitest";
import { recipeSchema } from "./recipeSchema";

const base = {
  title: "Курица карри",
  category: "Основное",
  ingredients: ["Соль", "Перец"],
  instructions: "Обжарить и подать.",
};

const passes = (patch: Record<string, unknown>) =>
  recipeSchema.safeParse({ ...base, ...patch }).success;

describe("recipeSchema — границы", () => {
  it("принимает валидную форму", () => {
    expect(recipeSchema.safeParse(base).success).toBe(true);
  });

  const titleCases: Array<[string, boolean]> = [
    ["", false],
    [" ", false],
    ["a", true],
    ["a".repeat(100), true],
    ["a".repeat(101), false],
  ];
  it.each(titleCases)("title %j → %s", (title, expected) => {
    expect(passes({ title })).toBe(expected);
  });

  const categoryCases: Array<[string, boolean]> = [
    ["", false],
    ["   ", false],
    ["Основное", true],
    ["Мой произвольный тег", true],
    ["a".repeat(40), true],
    ["a".repeat(41), false],
  ];
  it.each(categoryCases)("category %j → %s", (category, expected) => {
    expect(passes({ category })).toBe(expected);
  });

  const instructionCases: Array<[string, boolean]> = [
    ["", false],
    ["   ", false],
    ["a".repeat(2000), true],
    ["a".repeat(2001), false],
  ];
  it.each(instructionCases)(
    "instructions %j → %s",
    (instructions, expected) => {
      expect(passes({ instructions })).toBe(expected);
    },
  );

  const ingredientCases: Array<[string[], boolean]> = [
    [["Соль"], true],
    [["Соль", " "], false],
    [[""], false],
    [[], false],
    [["a".repeat(80)], true],
    [["a".repeat(81)], false],
    [Array(40).fill("Соль"), true],
    [Array(41).fill("Соль"), false],
  ];
  it.each(ingredientCases)("ingredients %j → %s", (ingredients, expected) => {
    expect(passes({ ingredients })).toBe(expected);
  });

  it("обрезает пробелы до проверок", () => {
    const result = recipeSchema.safeParse({
      ...base,
      title: "  Борщ  ",
      category: "  Обед  ",
      ingredients: ["  Свёкла  ", "  "],
      instructions: "  Варить.  ",
    });
    expect(result.success).toBe(false);
    const ok = recipeSchema.safeParse({
      ...base,
      title: "  Борщ  ",
      category: "  Обед  ",
      ingredients: ["  Свёкла  "],
      instructions: "  Варить.  ",
    });
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.title).toBe("Борщ");
      expect(ok.data.category).toBe("Обед");
      expect(ok.data.ingredients).toEqual(["Свёкла"]);
      expect(ok.data.instructions).toBe("Варить.");
    }
  });

  it("сообщения об ошибках на русском", () => {
    const result = recipeSchema.safeParse({ ...base, title: "   " });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("Введите название");
    }
  });
});
