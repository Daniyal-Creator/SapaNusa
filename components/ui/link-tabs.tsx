import Link from "next/link";

export type LinkTab = { key: string; href: string; label: string };

type LinkTabsProps = {
  label: string;
  tabs: LinkTab[];
  activeKey: string;
};

/** Tab yang berpindah lewat alamat, agar pilihan ikut tersimpan saat halaman dimuat ulang atau dibagikan. */
export function LinkTabs({ label, tabs, activeKey }: LinkTabsProps) {
  return (
    <nav aria-label={label}>
      <ul className="flex gap-1 rounded-full border-2 border-border-deco bg-page p-1 shadow-card">
        {tabs.map(({ key, href, label: tabLabel }) => (
          <li key={key}>
            <Link
              href={href}
              aria-current={key === activeKey ? "page" : undefined}
              className="inline-flex min-h-10 items-center rounded-full px-4 text-sm font-bold text-primary transition-colors hover:bg-highlight aria-[current=page]:bg-primary aria-[current=page]:text-page"
            >
              {tabLabel}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
