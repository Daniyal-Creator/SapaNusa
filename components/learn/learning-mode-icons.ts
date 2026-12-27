import { BookOpenText, PenLine, type LucideIcon } from "lucide-react";
import type { LearningMode } from "@/lib/learning-mode";

export const LEARNING_MODE_ICONS: Record<LearningMode, LucideIcon> = {
  kosakata: BookOpenText,
  aksara: PenLine,
};
