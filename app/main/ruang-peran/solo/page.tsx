import { redirect } from "next/navigation";
import { getLearner } from "@/lib/db/learning";
import { soloPracticePath } from "@/lib/game/room";
import { getActiveTargetLanguage, LANGUAGE_PARAM } from "@/lib/target-language";

// Alamat lama Mode Latihan Solo tetap bisa dibuka, tapi langsung pindah ke Latihan Bicara AI.
export default async function SoloRoleplayPage({
  searchParams,
}: PageProps<"/main/ruang-peran/solo">) {
  const learner = await getLearner();
  const { code } = getActiveTargetLanguage(
    learner,
    (await searchParams)[LANGUAGE_PARAM],
  );
  redirect(soloPracticePath(code));
}
