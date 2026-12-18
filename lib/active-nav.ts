/** Item navigasi aktif untuk sebuah alamat: yang alamatnya paling panjang cocok, karena /main/teman juga diawali /main. */
export function findActiveNavHref(
  pathname: string,
  hrefs: readonly string[],
): string | null {
  const matches = hrefs.filter((href) => pathname.startsWith(href));
  return matches.sort((a, b) => b.length - a.length)[0] ?? null;
}
