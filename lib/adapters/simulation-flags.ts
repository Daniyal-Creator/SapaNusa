// Pengalih jalur simulasi lewat alamat halaman, misalnya ?suara=gagal. Hanya dipakai adaptor simulasi, hapus bersamanya.
export function hasSimulationFlag(name: string, value: string): boolean {
  return new URLSearchParams(window.location.search).get(name) === value;
}
