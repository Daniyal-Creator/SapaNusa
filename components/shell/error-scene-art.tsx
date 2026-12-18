/** Awan batik Mega Mendung halus di sudut atas latar halaman error. */
export function ErrorMegaMendungClouds() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden"
    >
      {/* Awan kiri atas */}
      <svg
        viewBox="0 0 220 110"
        fill="none"
        className="absolute top-14 -left-10 w-36 text-border-deco/45 sm:top-16 sm:-left-6 sm:w-48 lg:w-56"
      >
        <path
          d="M12 72c12-16 28-24 46-20 8-16 26-26 46-22 18 4 30 16 36 30 16-2 32 4 42 16 6 8 4 18-6 20H18c-12 0-16-12-6-24Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M36 74c9-10 21-15 35-12 7-11 19-17 34-14 13 3 22 11 26 21 11-1 22 3 28 11"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M64 76c6-6 14-9 23-7 5-7 13-11 22-9 8 2 14 7 17 13"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>

      {/* Awan kanan atas */}
      <svg
        viewBox="0 0 280 150"
        fill="none"
        className="absolute -top-4 -right-10 w-44 text-border-deco/50 sm:w-64 lg:w-76"
      >
        <path
          d="M36 68c16-20 38-30 64-24 12-22 36-34 64-28 24 5 40 20 48 38 20-3 40 6 52 22 8 10 4 22-8 24H46c-16 0-22-14-10-32Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M68 72c12-13 28-19 46-15 9-14 25-22 44-18 17 4 28 14 34 27 14-2 27 4 36 14"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M120 116c10-12 24-18 40-14 8-12 22-18 38-15 14 3 24 12 29 23 12-2 24 4 30 13 5 7 2 14-6 15H126c-10 0-14-10-6-22Z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/** Lanskap bukit Nusantara, jalan setapak batu, daun tropis, dan bunga putih yang memudar halus ke krem. */
export function ErrorHillsideBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] min-h-[260px] overflow-hidden"
    >
      <svg
        viewBox="0 0 1440 520"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="error-mist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef7e7" stopOpacity="1" />
            <stop offset="35%" stopColor="#fef7e7" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#fef7e7" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="error-hill-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d9dfbe" />
            <stop offset="100%" stopColor="#c4d19f" />
          </linearGradient>
          <linearGradient id="error-hill-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c5d29c" />
            <stop offset="100%" stopColor="#9eb476" />
          </linearGradient>
          <linearGradient id="error-meadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b5c67d" />
            <stop offset="100%" stopColor="#859f56" />
          </linearGradient>
          <linearGradient id="error-path" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#f8e3b3" />
            <stop offset="100%" stopColor="#e8ba75" />
          </linearGradient>
        </defs>

        {/* Pegunungan dan perbukitan jauh */}
        <path
          d="M0 320C140 280 280 230 460 245C620 258 720 140 885 112C1040 86 1190 175 1440 160V520H0V320Z"
          fill="url(#error-hill-far)"
          fillOpacity="0.65"
        />

        {/* Bukit terasering tengah */}
        <path
          d="M0 385C190 340 370 295 570 302C730 308 870 218 1065 208C1215 200 1335 235 1440 262V520H0V385Z"
          fill="url(#error-hill-mid)"
          fillOpacity="0.78"
        />

        {/* Garis terasering sawah halus */}
        <path
          d="M545 292c65-16 135-18 202-4M580 318c74-18 152-20 226-4M618 344c74-16 150-16 218 0"
          stroke="#e9f0cc"
          strokeWidth="4"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />

        {/* Padang rumput depan */}
        <path
          d="M0 440C240 400 450 378 720 382C980 386 1210 342 1440 356V520H0V440Z"
          fill="url(#error-meadow)"
          fillOpacity="0.88"
        />

        {/* Jalan setapak batu berkelok */}
        <path
          d="M780 355C735 372 678 394 610 426C545 458 470 490 370 520H885C840 462 825 404 822 355H780Z"
          fill="url(#error-path)"
        />
        {/* Pola batu-batu setapak */}
        <g
          fill="#f6d899"
          stroke="#c58f48"
          strokeWidth="2.2"
          strokeOpacity="0.55"
        >
          <rect x="688" y="394" width="64" height="22" rx="9" />
          <rect x="630" y="424" width="84" height="26" rx="11" />
          <rect x="726" y="426" width="70" height="25" rx="10" />
          <rect x="546" y="458" width="98" height="30" rx="12" />
          <rect x="658" y="460" width="90" height="28" rx="12" />
          <rect x="760" y="464" width="76" height="28" rx="12" />
          <rect x="444" y="494" width="112" height="28" rx="12" />
          <rect x="572" y="494" width="110" height="28" rx="12" />
        </g>

        {/* Daun tropis sudut kiri bawah */}
        <g>
          <path
            d="M-12 520C8 455 58 412 132 396C106 452 72 496 22 520H-12Z"
            fill="#6f8b41"
          />
          <path
            d="M42 520C74 468 134 436 218 432C184 480 144 508 92 520H42Z"
            fill="#89a653"
          />
          <path
            d="M-6 452C36 424 88 416 146 426C106 462 56 486 -6 492V452Z"
            fill="#9cb762"
          />
          <path
            d="M28 504C78 468 132 448 198 442"
            stroke="#597032"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeOpacity="0.6"
          />
        </g>

        {/* Daun tropis & bunga putih sudut kanan bawah */}
        <g>
          <path
            d="M1452 520C1420 442 1358 394 1265 376C1298 444 1346 494 1412 520H1452Z"
            fill="#68843c"
          />
          <path
            d="M1395 520C1360 462 1296 428 1212 426C1248 476 1296 508 1350 520H1395Z"
            fill="#88a652"
          />
          {/* Bunga melati putih kecil */}
          <g transform="translate(1265 468)">
            <circle cx="0" cy="-9" r="6" fill="#fffdf7" />
            <circle cx="8" cy="-3" r="6" fill="#fffdf7" />
            <circle cx="5" cy="7" r="6" fill="#fffdf7" />
            <circle cx="-5" cy="7" r="6" fill="#fffdf7" />
            <circle cx="-8" cy="-3" r="6" fill="#fffdf7" />
            <circle cx="0" cy="0" r="4.2" fill="#fdb12c" />
          </g>
          <g transform="translate(1312 492) scale(0.82)">
            <circle cx="0" cy="-9" r="6" fill="#fffdf7" />
            <circle cx="8" cy="-3" r="6" fill="#fffdf7" />
            <circle cx="5" cy="7" r="6" fill="#fffdf7" />
            <circle cx="-5" cy="7" r="6" fill="#fffdf7" />
            <circle cx="-8" cy="-3" r="6" fill="#fffdf7" />
            <circle cx="0" cy="0" r="4.2" fill="#fdb12c" />
          </g>
        </g>

        {/* Kabut krem lembut di bagian atas agar transisi ke latar mulus */}
        <rect x="0" y="0" width="1440" height="240" fill="url(#error-mist)" />
      </svg>
    </div>
  );
}

/** Penunjuk arah kayu kecil di tepi jalan setapak dekat Nusa. */
export function ErrorWoodenSignpost({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 110 112"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Bayangan & batu kecil di pangkal tiang */}
      <ellipse
        cx="52"
        cy="100"
        rx="28"
        ry="7"
        fill="#7a5c2e"
        fillOpacity="0.24"
      />
      <ellipse
        cx="38"
        cy="96"
        rx="10"
        ry="6"
        fill="#c7b58e"
        stroke="#6e4b25"
        strokeWidth="2"
      />
      <ellipse
        cx="64"
        cy="97"
        rx="8"
        ry="5"
        fill="#d8c7a3"
        stroke="#6e4b25"
        strokeWidth="2"
      />
      {/* Tiang kayu */}
      <rect
        x="45"
        y="12"
        width="14"
        height="84"
        rx="4"
        fill="#a8703b"
        stroke="#5c3513"
        strokeWidth="2.8"
      />
      {/* Papan panah */}
      <path
        d="M14 28C14 24.7 16.7 22 20 22H78L98 40L78 58H20C16.7 58 14 55.3 14 52V28Z"
        fill="#e7b66b"
        stroke="#5c3513"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M23 30H74"
        stroke="#f9dda3"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
      {/* Panah cokelat */}
      <path
        d="M34 40H69M59 31L69 40L59 49"
        stroke="#4b2002"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Undakan batu hangat tempat Nusa bersandar di sisi kanan halaman error. */
export function ErrorStoneLedge({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 110"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Bayangan dasar */}
      <ellipse
        cx="180"
        cy="98"
        rx="156"
        ry="10"
        fill="#5a451c"
        fillOpacity="0.22"
      />
      {/* Badan batu */}
      <path
        d="M26 52C30 32 54 22 92 20H274C306 20 330 30 338 50L346 84C348 92 340 98 326 98H42C28 98 20 91 22 81L26 52Z"
        fill="#e3aa5c"
        stroke="#6e3d12"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Permukaan atas batu yang lebih terang */}
      <path
        d="M34 46C38 28 60 20 94 18H272C302 18 324 27 331 44C320 53 296 58 264 58H96C64 58 43 54 34 46Z"
        fill="#f7cf84"
        stroke="#6e3d12"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Garis retak batu halus */}
      <path
        d="M114 58L108 82M242 57L249 84"
        stroke="#8d561f"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeOpacity="0.6"
      />
      {/* Bayangan lembut tepat di bawah Nusa */}
      <ellipse
        cx="182"
        cy="40"
        rx="82"
        ry="12"
        fill="#9a6423"
        fillOpacity="0.25"
      />
    </svg>
  );
}
