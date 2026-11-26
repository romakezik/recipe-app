import type { ReactNode } from "react";

interface Props {
  title: string;
  text: string;
  action?: ReactNode;
}

export default function EmptyState({ title, text, action }: Props) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-12 text-center">
      <h1 className="font-display text-xl sm:text-2xl">{title}</h1>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-stone-600">
        {text}
      </p>
      {action && <div className="mt-6 flex justify-center gap-3">{action}</div>}
    </div>
  );
}
