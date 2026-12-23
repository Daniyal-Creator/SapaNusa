// Properti yang menentukan tampilan isi SVG dan biasanya datang dari kelas Tailwind.
const SVG_PAINT_PROPERTIES = [
  "fill",
  "stroke",
  "opacity",
  "fill-opacity",
  "stroke-opacity",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-dasharray",
  "stop-color",
  "stop-opacity",
  // Awan dan burung di pemandangan ditempatkan lewat transform dari animasi yang dibekukan.
  "transform",
  "transform-box",
  "transform-origin",
  "font-family",
  "font-size",
  "font-weight",
  "letter-spacing",
] as const;

/**
 * html-to-image menyalin isi <svg> apa adanya tanpa gaya hasil kelas CSS, sehingga warnanya hilang di gambar.
 * Fungsi ini menulis gaya yang terlihat sebagai gaya inline sementara, lalu mengembalikan fungsi untuk memulihkannya.
 */
export function inlineSvgPaint(root: HTMLElement): () => void {
  const svgChildren = Array.from(root.querySelectorAll<SVGElement>("svg *"));
  const originalStyles = svgChildren.map((element) =>
    element.getAttribute("style"),
  );

  svgChildren.forEach((element) => {
    const computedStyle = getComputedStyle(element);
    SVG_PAINT_PROPERTIES.forEach((property) =>
      element.style.setProperty(
        property,
        computedStyle.getPropertyValue(property),
      ),
    );
  });

  return () =>
    svgChildren.forEach((element, index) => {
      const originalStyle = originalStyles[index];
      if (originalStyle === null) element.removeAttribute("style");
      else element.setAttribute("style", originalStyle);
    });
}
