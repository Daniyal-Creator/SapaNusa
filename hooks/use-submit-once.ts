import { useEffect, useRef, useState } from "react";

export type SubmitState<T> =
  { status: "pending" } | { status: "failed" } | { status: "done"; result: T };

// Mengirim satu aksi server sekali per percobaan, misalnya hasil Pelajaran atau akhir sesi.
// Ref mencegah kiriman ganda saat React menjalankan efek dua kali di mode dev, karena kiriman kedua bisa tercatat tanpa XP.
export function useSubmitOnce<T>(submit: () => Promise<T>) {
  const [state, setState] = useState<SubmitState<T>>({ status: "pending" });
  const [tryNumber, setTryNumber] = useState(0);
  const submittedTryRef = useRef<number | null>(null);
  const submitRef = useRef(submit);

  useEffect(() => {
    if (submittedTryRef.current === tryNumber) return;
    submittedTryRef.current = tryNumber;
    submitRef.current().then(
      (result) => setState({ status: "done", result }),
      () => setState({ status: "failed" }),
    );
  }, [tryNumber]);

  function retry() {
    setState({ status: "pending" });
    setTryNumber((current) => current + 1);
  }

  return { state, retry };
}
