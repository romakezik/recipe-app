import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CATEGORY_SUGGESTIONS,
  recipeSchema,
  type RecipeFormValues,
} from "../lib/recipeSchema";
import { compressImage, validateImageFile } from "../lib/imageUpload";
import { btnPrimary, inputClass } from "./ui";
import { CloseIcon, PlusIcon } from "./icons";

interface Props {
  heading: string;
  submitLabel: string;
  pendingLabel: string;
  isPending: boolean;
  error: string | null;
  defaultValues?: RecipeFormValues;
  defaultImageUrl?: string | null;
  onSubmit: (
    data: RecipeFormValues,
    imageBlob: Blob | null,
    removeImage: boolean,
  ) => void;
}

const fieldError = "mt-1.5 text-sm text-red-600";

const removeRowButton =
  "mt-0.5 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-stone-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none";

export function RecipeForm({
  heading,
  submitLabel,
  pendingLabel,
  isPending,
  error,
  defaultValues,
  defaultImageUrl = null,
  onSubmit,
}: Props) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<RecipeFormValues>({
    resolver: zodResolver(recipeSchema),
    defaultValues: defaultValues ?? {
      title: "",
      category: "",
      ingredients: [""],
      instructions: "",
    },
  });

  const rows = useWatch({ control, name: "ingredients" }) ?? [];

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    defaultImageUrl,
  );
  const [removeImage, setRemoveImage] = useState(false);
  const [imageError, setImageError] = useState("");
  const [compressing, setCompressing] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const ingredientListRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!imagePreview?.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const rowErrors =
    (errors.ingredients as unknown as
      ({ message?: string } | undefined)[] | undefined) ?? [];
  const ingredientsError = (
    errors.ingredients as { root?: { message?: string } } | undefined
  )?.root?.message;

  const focusLastIngredient = () => {
    requestAnimationFrame(() => {
      const inputs = ingredientListRef.current?.querySelectorAll("input");
      inputs?.[inputs.length - 1]?.focus();
    });
  };

  const setRows = (next: string[], revalidate: boolean) => {
    setValue("ingredients", next, { shouldValidate: revalidate });
  };

  const setRow = (index: number, value: string) => {
    setRows(
      rows.map((row, i) => (i === index ? value : row)),
      true,
    );
  };

  const addIngredient = () => {
    setRows([...rows, ""], false);
    focusLastIngredient();
  };

  const removeIngredient = (index: number) => {
    setRows(
      rows.length === 1 ? [""] : rows.filter((_, i) => i !== index),
      true,
    );
  };

  const handleIngredientKeyDown = (
    index: number,
    e: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (index === rows.length - 1) {
      addIngredient();
      return;
    }
    const inputs = ingredientListRef.current?.querySelectorAll("input");
    inputs?.[index + 1]?.focus();
  };

  const handleIngredientPaste = (
    index: number,
    e: ClipboardEvent<HTMLInputElement>,
  ) => {
    const text = e.clipboardData.getData("text");
    if (!text.includes("\n")) return;
    e.preventDefault();
    const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    setRows(
      [...rows.slice(0, index), ...lines, ...rows.slice(index + 1)],
      true,
    );
    if (lines.length > 1) focusLastIngredient();
  };

  const applyFile = (file: File) => {
    const err = validateImageFile(file);
    if (err) {
      setImageError(err);
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setRemoveImage(false);
    setImageError("");
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) applyFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) applyFile(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setDragActive(false);
  };

  const handleRemoveImage = () => {
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (imageFile) {
      setImageFile(null);
      setImagePreview(defaultImageUrl);
      setRemoveImage(false);
    } else {
      setImagePreview(null);
      setRemoveImage(!!defaultImageUrl);
    }
    setImageError("");
  };

  const submit = handleSubmit(async (data) => {
    let blob: Blob | null = null;
    if (imageFile) {
      setCompressing(true);
      try {
        blob = await compressImage(imageFile);
      } catch {
        setImageError("Не удалось обработать изображение — попробуйте другое");
        setCompressing(false);
        return;
      }
      setCompressing(false);
    }
    onSubmit(data, blob, removeImage);
  });

  const busy = isPending || compressing;

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-2xl sm:text-3xl">{heading}</h1>

      <form
        onSubmit={submit}
        noValidate
        className="mt-6 flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200/70 sm:p-8"
      >
        <div>
          <label
            htmlFor="recipe-title"
            className="mb-1.5 block text-sm font-medium"
          >
            Название
          </label>
          <input
            id="recipe-title"
            type="text"
            placeholder="Борщ с черносливом"
            {...register("title")}
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? "recipe-title-error" : undefined}
            className={inputClass}
          />
          {errors.title && (
            <p id="recipe-title-error" role="alert" className={fieldError}>
              {errors.title.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="recipe-category"
            className="mb-1.5 block text-sm font-medium"
          >
            Категория
          </label>
          <input
            id="recipe-category"
            type="text"
            list="recipe-category-suggestions"
            placeholder="Например: Завтрак"
            autoComplete="off"
            {...register("category")}
            aria-invalid={!!errors.category}
            aria-describedby={
              errors.category ? "recipe-category-error" : undefined
            }
            className={inputClass}
          />
          <datalist id="recipe-category-suggestions">
            {CATEGORY_SUGGESTIONS.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          {errors.category && (
            <p id="recipe-category-error" role="alert" className={fieldError}>
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="recipe-ingredients"
            className="mb-1.5 block text-sm font-medium"
          >
            Ингредиенты
          </label>
          <ul ref={ingredientListRef} className="space-y-2">
            {rows.map((row, index) => (
              <li key={index} className="flex items-start gap-2">
                <div className="flex-1">
                  <input
                    id={index === 0 ? "recipe-ingredients" : undefined}
                    type="text"
                    aria-label={index === 0 ? undefined : "Ингредиент"}
                    placeholder={
                      index === 0 ? "Например: 2 куриные грудки" : "Ингредиент"
                    }
                    autoComplete="off"
                    value={row}
                    onChange={(e) => setRow(index, e.target.value)}
                    aria-invalid={!!rowErrors[index]}
                    aria-describedby={
                      rowErrors[index]
                        ? `recipe-ingredients-${index}-error`
                        : undefined
                    }
                    onKeyDown={(e) => handleIngredientKeyDown(index, e)}
                    onPaste={(e) => handleIngredientPaste(index, e)}
                    className={inputClass}
                  />
                  {rowErrors[index] && (
                    <p
                      id={`recipe-ingredients-${index}-error`}
                      role="alert"
                      className={fieldError}
                    >
                      {rowErrors[index].message}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeIngredient(index)}
                  aria-label={`Удалить ингредиент ${index + 1}`}
                  className={removeRowButton}
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
          {ingredientsError && (
            <p role="alert" className={fieldError}>
              {ingredientsError}
            </p>
          )}
          <button
            type="button"
            onClick={addIngredient}
            className="mt-2 flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-50 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none"
          >
            <PlusIcon className="h-4 w-4" />
            Добавить ингредиент
          </button>
        </div>

        <div>
          <label
            htmlFor="recipe-instructions"
            className="mb-1.5 block text-sm font-medium"
          >
            Инструкция
          </label>
          <textarea
            id="recipe-instructions"
            rows={7}
            placeholder="Как готовить: шаги, время, температуры…"
            {...register("instructions")}
            aria-invalid={!!errors.instructions}
            aria-describedby={
              errors.instructions ? "recipe-instructions-error" : undefined
            }
            className={inputClass}
          />
          {errors.instructions && (
            <p
              id="recipe-instructions-error"
              role="alert"
              className={fieldError}
            >
              {errors.instructions.message}
            </p>
          )}
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium">Фото</span>

          <input
            ref={fileInputRef}
            id="recipe-image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileInput}
            className="sr-only"
          />

          {imagePreview ? (
            <div className="relative inline-block">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Заменить фото"
                className="group relative block h-40 w-40 cursor-pointer overflow-hidden rounded-xl ring-1 ring-stone-200 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                <img
                  src={imagePreview}
                  alt="Превью рецепта"
                  className="h-full w-full object-cover"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-stone-950/55 py-1.5 text-center text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  Заменить
                </span>
              </button>
              <button
                type="button"
                onClick={handleRemoveImage}
                aria-label="Убрать фото"
                className="absolute -top-2 -right-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white text-stone-500 shadow ring-1 ring-stone-200 hover:text-red-600"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              aria-label="Загрузить фото: нажмите или перетащите файл"
              className={`flex h-40 w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 text-center transition-colors focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none ${
                dragActive
                  ? "border-brand-500 bg-brand-50"
                  : "border-stone-300 bg-stone-50 hover:border-brand-400 hover:bg-brand-50/40"
              }`}
            >
              <span className="text-sm font-medium text-ink">
                Перетащите фото сюда
              </span>
              <span className="text-xs text-stone-500">
                или нажмите, чтобы выбрать · JPG, PNG, WebP до 5 МБ
              </span>
            </div>
          )}

          {imageError && (
            <p role="alert" className={fieldError}>
              {imageError}
            </p>
          )}
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className={btnPrimary}>
          {busy ? pendingLabel : submitLabel}
        </button>
      </form>
    </div>
  );
}
