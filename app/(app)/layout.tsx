import { Suspense } from "react";
import { DashboardGuide } from "@/components/guide/dashboard-guide";
import { MonumentSidebar } from "@/components/shell/monument-sidebar";
import { getLearner } from "@/lib/db/learning";
import { getPreferences } from "@/lib/db/profile";

// Data pelajar dibaca per permintaan, jadi ringkasan & monumen aktif dialirkan setelah kerangka navigasi tampil.
async function CurrentMonumentSidebar() {
  const learner = await getLearner();
  const preferences = await getPreferences(learner.id);
  return (
    <MonumentSidebar
      learner={learner}
      fallbackLanguage={preferences.nusaOutfit}
    />
  );
}

async function CurrentDashboardGuide() {
  const learner = await getLearner();
  const preferences = await getPreferences(learner.id);
  const totalXp = learner.targetLanguages.reduce(
    (sum, language) => sum + language.xp,
    0,
  );

  return (
    <DashboardGuide
      learnerId={learner.id}
      nickname={learner.nickname}
      outfit={preferences.nusaOutfit}
      totalXp={totalXp}
    />
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-full flex-col">
      <Suspense
        fallback={<MonumentSidebar learner={null} fallbackLanguage="jv" />}
      >
        <CurrentMonumentSidebar />
      </Suspense>
      <div className="flex flex-1 flex-col pb-24 lg:pb-0">{children}</div>
      <Suspense fallback={null}>
        <CurrentDashboardGuide />
      </Suspense>
    </div>
  );
}
