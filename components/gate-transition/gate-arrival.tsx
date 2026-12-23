"use client";

import { useEffect } from "react";
import { markGateDestinationReady } from "@/lib/gate-transition-store";

// Dipasang di halaman tujuan gerbang: begitu halaman ini tergambar, gerbang boleh dibuka.
export function GateArrival() {
  useEffect(markGateDestinationReady, []);
  return null;
}
