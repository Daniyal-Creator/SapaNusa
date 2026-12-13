export const PROFILE_PATH = "/profil";
export const PROFILE_TAB_PARAM = "tab";

export const PROFILE_TABS = ["ringkasan", "nusa", "pengaturan"] as const;

export type ProfileTab = (typeof PROFILE_TABS)[number];

export const DEFAULT_PROFILE_TAB: ProfileTab = "ringkasan";

export function parseProfileTab(
  value: string | string[] | undefined,
): ProfileTab {
  const candidate = Array.isArray(value) ? value[0] : value;
  return PROFILE_TABS.includes(candidate as ProfileTab)
    ? (candidate as ProfileTab)
    : DEFAULT_PROFILE_TAB;
}

export function getProfileTabHref(tab: ProfileTab): string {
  return tab === DEFAULT_PROFILE_TAB
    ? PROFILE_PATH
    : `${PROFILE_PATH}?${PROFILE_TAB_PARAM}=${tab}`;
}
