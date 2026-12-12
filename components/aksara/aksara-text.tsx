import type { ReactNode } from "react";
import type { LanguageCode } from "@/lib/languages";

// Tag bahasa lengkap dengan aksaranya agar pembaca layar dan font memperlakukannya sebagai aksara, bukan huruf latin.
const AKSARA_LANG_TAGS: Record<LanguageCode, string> = {
  jv: "jv-Java",
  su: "su-Sund",
};

const AKSARA_FONT_CLASSES: Record<LanguageCode, string> = {
  jv: "font-aksara-jv",
  su: "font-aksara-su",
};

export function aksaraTextProps(languageCode: LanguageCode) {
  return {
    lang: AKSARA_LANG_TAGS[languageCode],
    className: AKSARA_FONT_CLASSES[languageCode],
  };
}

type AksaraTextProps = {
  languageCode: LanguageCode;
  className?: string;
  children: ReactNode;
};

export function AksaraText({
  languageCode,
  className = "",
  children,
}: AksaraTextProps) {
  const { lang, className: fontClassName } = aksaraTextProps(languageCode);
  return (
    <span lang={lang} className={`${fontClassName} ${className}`}>
      {children}
    </span>
  );
}
