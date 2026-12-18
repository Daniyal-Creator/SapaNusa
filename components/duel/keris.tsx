type KerisProps = {
  className?: string;
};

// Keris berlekuk dengan hulu kayu dan ganja emas, menghadap ke kanan. Hiasan saja (aria-hidden).
export function Keris({ className = "" }: KerisProps) {
  return (
    <svg viewBox="0 0 64 16" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="keris-blade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9eef2" />
          <stop offset="0.5" stopColor="#9aa6b0" />
          <stop offset="1" stopColor="#5d6872" />
        </linearGradient>
      </defs>
      {/* Bilah dengan luk (lekukan) yang meruncing ke ujung. */}
      <path
        d="M20 5.6Q25 3.9 30 5.9T40 6T50 6.5Q56 7.3 63 8Q56 8.9 50 9.6T40 9.9T30 10.1Q25 12 20 10.4Z"
        fill="url(#keris-blade)"
        stroke="#3b2a1e"
        strokeWidth=".6"
        strokeLinejoin="round"
      />
      {/* Pamor: garis terang di tengah bilah. */}
      <path
        d="M21 8Q26 6.6 31 8T41 8T51 8.1Q56 8 60 8"
        fill="none"
        stroke="#ffffff"
        strokeOpacity=".7"
        strokeWidth=".7"
        strokeLinecap="round"
      />
      {/* Ganja: pelindung emas yang lebih lebar di sisi atas. */}
      <path
        d="M15 3.6L20.6 5.2V10.8L15 11.6Z"
        fill="#fdb12c"
        stroke="#7a4a10"
        strokeWidth=".6"
        strokeLinejoin="round"
      />
      {/* Selut: cincin emas antara hulu dan ganja. */}
      <rect
        x="12.4"
        y="5.4"
        width="2.8"
        height="5.2"
        rx=".8"
        fill="#ffd36b"
        stroke="#7a4a10"
        strokeWidth=".6"
      />
      {/* Hulu kayu yang melengkung. */}
      <path
        d="M12.6 6C10 4.4 6.4 2.6 3 3.6 0.6 4.4 0.6 7 2 8.4 3.6 10 7 10.6 12.6 10.2Z"
        fill="#8b4a1c"
        stroke="#3b2a1e"
        strokeWidth=".6"
        strokeLinejoin="round"
      />
      <path
        d="M4 5.2Q7 5 10 6.6"
        fill="none"
        stroke="#c27a3c"
        strokeWidth=".7"
        strokeLinecap="round"
      />
    </svg>
  );
}
