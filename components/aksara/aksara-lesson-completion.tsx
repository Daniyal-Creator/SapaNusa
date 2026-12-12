import Link from "next/link";
import { Nusa } from "@/components/nusa/nusa";
import { buttonClassName } from "@/components/ui/button";
import type { AksaraKey } from "@/lib/aksara/types";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { AksaraText } from "./aksara-text";

const text = UI_TEXT.aksara.completion;

type AksaraLessonCompletionProps = {
  languageCode: LanguageCode;
  correctCount: number;
  total: number;
  newKeys: AksaraKey[];
  backHref: string;
  boardHref: string;
};

// Tampilan saja: menyimpan progres dan XP babak aksara akan dipasang oleh bagian backend.
export function AksaraLessonCompletion({
  languageCode,
  correctCount,
  total,
  newKeys,
  backHref,
  boardHref,
}: AksaraLessonCompletionProps) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col items-center gap-4 px-4 py-12 text-center">
      <Nusa outfit={languageCode} mood="happy" className="w-32" />
      <h1 className="text-3xl">{text.title}</h1>
      <p className="font-bold text-muted">{text.score(correctCount, total)}</p>

      {newKeys.length > 0 && (
        <section className="card flex w-full flex-col gap-3 p-4">
          <h2 className="text-lg">{text.newCollection}</h2>
          <ul className="flex flex-wrap justify-center gap-2">
            {newKeys.map((key) => (
              <li
                key={key.id}
                className="flex min-w-16 flex-col items-center rounded-xl border-2 border-gold bg-highlight px-3 py-1.5"
              >
                <AksaraText languageCode={languageCode} className="text-3xl">
                  {key.display}
                </AksaraText>
                <span className="text-xs font-bold text-primary">
                  {key.latin}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex w-full flex-col gap-3 pt-2">
        <Link href={backHref} className={buttonClassName()}>
          {text.backToPath}
        </Link>
        <Link href={boardHref} className={buttonClassName("secondary")}>
          {text.openBoard}
        </Link>
      </div>
    </main>
  );
}
