import {
  Footprints,
  MapPin,
  MessagesSquare,
  Sparkles,
  UserRound,
  Waves,
} from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/shell/logo";
import { buttonClassName } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/ui-text";
import { DesktopNavLinks } from "./desktop-nav-links";
import { MobileNavMenu } from "./mobile-nav-menu";
import type { NavItem } from "./nav-item";
import { StickyHeader } from "./sticky-header";

const text = UI_TEXT.landing;

export const SECTION_IDS = {
  about: "tentang",
  map: "peta",
  duel: "adu-kosakata",
  features: "fitur",
  howItWorks: "cara-kerja",
} as const;

const NAV_ICON_CLASS = "size-5 shrink-0";

// Tiga menu utama di tengah navbar.
const MAIN_NAV_ITEMS: NavItem[] = [
  {
    id: SECTION_IDS.about,
    label: text.nav.about,
    icon: <Waves aria-hidden="true" className={NAV_ICON_CLASS} />,
  },
  {
    id: SECTION_IDS.map,
    label: text.nav.map,
    icon: <MapPin aria-hidden="true" className={NAV_ICON_CLASS} />,
  },
  {
    id: SECTION_IDS.duel,
    label: text.nav.duel,
    icon: <MessagesSquare aria-hidden="true" className={NAV_ICON_CLASS} />,
  },
];

// Section pendukung, dikumpulkan di menu "Panduan" supaya navbar tidak penuh.
const GUIDE_NAV_ITEMS: NavItem[] = [
  {
    id: SECTION_IDS.features,
    label: text.nav.features,
    icon: <Sparkles aria-hidden="true" className={NAV_ICON_CLASS} />,
  },
  {
    id: SECTION_IDS.howItWorks,
    label: text.nav.howItWorks,
    icon: <Footprints aria-hidden="true" className={NAV_ICON_CLASS} />,
  },
];

// Tombol Masuk sengaja tetap krem berbingkai: oranye hanya untuk tombol daftar di hero.
const SIGN_IN_CLASSES = buttonClassName(
  "secondary",
  "min-h-11 px-4 text-sm shadow-card hover:-translate-y-0.5 lg:px-5",
);

// Navbar mengambang: kapsul krem bersudut bulat dengan bayangan tipis, senada dengan tombol
// dan stiker di hero. Di HP isinya hanya logo dan tombol menu.
export function LandingHeader({ hrefPrefix = "" }: { hrefPrefix?: string }) {
  return (
    <StickyHeader>
      <div className="relative mx-auto flex max-w-content items-center justify-between gap-3 rounded-full border-2 border-border-deco/70 bg-card py-1.5 pr-2 pl-4 shadow-[0_4px_0_var(--color-card-shadow),0_12px_28px_-18px_rgb(75_32_2/0.45)] transition-[background-color,box-shadow] duration-250 ease-standard group-data-[condensed=true]/header:bg-card/90 group-data-[condensed=true]/header:backdrop-blur-md md:pl-5">
        <Logo href="/" className="flex shrink-0" />

        <nav
          aria-label={text.navLabel}
          className="flex flex-1 items-center justify-end gap-1 font-semibold max-md:hidden lg:gap-3"
        >
          <DesktopNavLinks
            mainItems={MAIN_NAV_ITEMS}
            guideItems={GUIDE_NAV_ITEMS}
            hrefPrefix={hrefPrefix}
          />
          <Link href="/masuk" className={SIGN_IN_CLASSES}>
            <UserRound aria-hidden="true" className="size-4 max-lg:hidden" />
            {text.signIn}
          </Link>
        </nav>

        <MobileNavMenu
          mainItems={MAIN_NAV_ITEMS}
          guideItems={GUIDE_NAV_ITEMS}
          hrefPrefix={hrefPrefix}
        />
      </div>
    </StickyHeader>
  );
}
