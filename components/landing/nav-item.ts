import type { ReactNode } from "react";

export type NavItem = {
  id: string;
  label: string;
  /** Ikon kecil di depan label; hiasan saja, labelnya tetap terbaca. */
  icon?: ReactNode;
};
