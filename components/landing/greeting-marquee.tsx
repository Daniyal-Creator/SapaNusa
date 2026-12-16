import { listShortGreetings } from "@/lib/landing-greetings";
import { UI_TEXT } from "@/lib/ui-text";
import styles from "./landing-motion.module.css";

const GREETINGS = listShortGreetings();
// Isi strip digandakan supaya animasi geser setengah lebar tersambung mulus tanpa celah.
const TRACK_COPIES = ["first", "second"] as const;

// Strip sapaan dari semua bahasa di peta, berjalan pelan di bawah hero. Pita cokelat gelap
// menutup hero dengan tegas, tapi tanpa oranye supaya tidak bersaing dengan tombol utama.
// Berhenti saat disorot dan saat gerak dikurangi.
export function GreetingMarquee() {
  return (
    <section
      aria-label={UI_TEXT.landing.greetingStripLabel}
      className="overflow-hidden border-y-2 border-heading bg-primary py-3"
    >
      <div className={`flex w-max ${styles.marqueeTrack}`}>
        {TRACK_COPIES.map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === "second"}
            className="flex shrink-0 items-center"
          >
            {GREETINGS.map((greeting) => (
              <li
                key={greeting.code}
                className="flex items-center gap-2 px-4 font-heading text-lg font-bold whitespace-nowrap text-page"
              >
                <span aria-hidden="true" className="text-gold">
                  ✦
                </span>
                {greeting.phrase}
                <span className="rounded-full bg-ribbon px-2 py-0.5 font-sans text-xs font-semibold text-gold-light">
                  {greeting.languageName}
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
