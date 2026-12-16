import type { LanguageCode } from "@/lib/languages";
import {
  buildSimulatedComeback,
  isComebackSimulation,
} from "@/lib/comeback/simulation";
import {
  shouldShowComeback,
  toComebackGreeting,
  type ComebackGreeting,
  type ComebackStatus,
} from "@/lib/comeback/status";
import { getUnits } from "./learning";

/**
 * TODO(backend): isi dari database untuk pengguna yang sedang masuk (requireCurrentUserId),
 * lalu validasi dengan comebackStatusSchema. Kembalikan null bila Hari Beruntun tidak putus.
 * Rincian tugas: .scratch/balik-belajar/issues/01-data-balik-belajar.md
 */
async function getComebackStatus(): Promise<ComebackStatus | null> {
  return null;
}

/** Sapaan "Balik Belajar" untuk dashboard; null berarti Nusa tidak muncul. */
export async function getComebackGreeting(
  languageCode: LanguageCode,
  simulationRequest: string | string[] | undefined,
): Promise<ComebackGreeting | null> {
  const isSimulation = isComebackSimulation(simulationRequest);
  const status = isSimulation
    ? buildSimulatedComeback(await getUnits(languageCode))
    : await getComebackStatus();

  return shouldShowComeback(status)
    ? toComebackGreeting(status, isSimulation)
    : null;
}
