import type { Metadata } from "next";
import {
  Baloo_2,
  Noto_Sans_Javanese,
  Noto_Sans_Sundanese,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { GateTransitionOverlay } from "@/components/gate-transition/gate-transition-overlay";
import { PageTransitionOverlay } from "@/components/page-transition/page-transition-overlay";
import { ScrollNusa } from "@/components/shell/scroll-nusa";
import { SpeechPlayingNotice } from "@/components/ui/speech-playing-notice";
import { UI_TEXT } from "@/lib/ui-text";
import "./globals.css";

const headingFont = Baloo_2({
  variable: "--font-baloo",
  subsets: ["latin"],
});

const bodyFont = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

// Font aksara hanya dipakai di mode aksara, jadi tidak dimuat lebih dulu di setiap halaman.
const sundaneseFont = Noto_Sans_Sundanese({
  variable: "--font-noto-sundanese",
  subsets: ["sundanese"],
  preload: false,
});

const javaneseFont = Noto_Sans_Javanese({
  variable: "--font-noto-javanese",
  subsets: ["javanese"],
  preload: false,
});

export const metadata: Metadata = {
  title: { default: UI_TEXT.appName, template: `%s · ${UI_TEXT.appName}` },
  description: UI_TEXT.appDescription,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${headingFont.variable} ${bodyFont.variable} ${sundaneseFont.variable} ${javaneseFont.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {children}
        <ScrollNusa />
        <PageTransitionOverlay />
        <GateTransitionOverlay />
        <SpeechPlayingNotice />
      </body>
    </html>
  );
}
