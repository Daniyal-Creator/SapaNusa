import { useState, type KeyboardEvent } from "react";

const NO_ACTIVE_OPTION = -1;

type UseComboboxOptions = {
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  search: (options: readonly string[], query: string) => string[];
  /** Pilihan yang namanya sama persis dengan ketikan, dipakai saat kolom ditinggalkan. */
  findExact: (options: readonly string[], typed: string) => string | undefined;
};

/**
 * Mengatur ketikan, daftar hasil, dan navigasi keyboard combobox ala WAI-ARIA:
 * panah atas/bawah memindah sorotan, Enter memilih, Escape menutup tanpa mengubah pilihan.
 */
export function useCombobox({
  options,
  value,
  onChange,
  search,
  findExact,
}: UseComboboxOptions) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const [activeIndex, setActiveIndex] = useState(NO_ACTIVE_OPTION);

  // Selama ketikan masih sama dengan pilihan sekarang, semua opsi ditampilkan
  // supaya pengguna tetap bisa menggulir daftar seperti dropdown biasa.
  const isBrowsing = query === value;
  const results = isBrowsing ? [...options] : search(options, query);
  const inputValue = isOpen ? query : value;

  function open() {
    if (isOpen) return;
    setQuery(value);
    setActiveIndex(options.indexOf(value));
    setIsOpen(true);
  }

  function close() {
    setIsOpen(false);
    setActiveIndex(NO_ACTIVE_OPTION);
  }

  function select(option: string) {
    onChange(option);
    setQuery(option);
    close();
  }

  // Ketikan yang tidak persis sama dengan salah satu opsi dibuang agar isian tetap valid.
  function commitTypedValue() {
    if (!isOpen) return;
    const typed = query.trim();
    const exactOption = findExact(options, typed);
    if (exactOption) {
      select(exactOption);
      return;
    }
    if (!typed) onChange("");
    close();
  }

  function type(nextQuery: string) {
    setQuery(nextQuery);
    setIsOpen(true);
    setActiveIndex(nextQuery.trim() ? 0 : NO_ACTIVE_OPTION);
  }

  function moveActive(step: number) {
    if (!isOpen) {
      open();
      return;
    }
    if (results.length === 0) return;
    setActiveIndex((index) =>
      Math.min(Math.max(index + step, 0), results.length - 1),
    );
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveActive(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveActive(-1);
        break;
      case "Enter": {
        const activeOption = results[activeIndex];
        // Saat daftar tertutup, Enter dibiarkan mengirim form seperti biasa.
        if (!isOpen || !activeOption) return;
        event.preventDefault();
        select(activeOption);
        break;
      }
      case "Escape":
        if (!isOpen) return;
        event.preventDefault();
        setQuery(value);
        close();
        break;
    }
  }

  return {
    isOpen,
    inputValue,
    /** Kata kunci yang sedang menyaring daftar; kosong saat pengguna hanya menggulir. */
    searchQuery: isBrowsing ? "" : query,
    results,
    activeIndex,
    open,
    type,
    select,
    commitTypedValue,
    handleKeyDown,
  };
}
