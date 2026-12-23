type QuestionTitleProps = {
  /** Jenis soal dan nomornya, tampil kecil di atas perintah. */
  eyebrow: string;
  instruction: string;
};

/** Di layar lebar judul menjadi bagian atas balon soal, jadi garis bawahnya dihilangkan. */
export function QuestionTitle({ eyebrow, instruction }: QuestionTitleProps) {
  return (
    <header className="flex flex-col gap-1 text-center lg:rounded-t-3xl lg:border-2 lg:border-b-0 lg:border-border-deco lg:bg-card lg:px-8 lg:pt-5 lg:text-left compact-desktop:pt-3">
      <p className="text-xs font-extrabold tracking-wider text-primary-active uppercase lg:text-sm">
        {eyebrow}
      </p>
      <h1 className="text-2xl leading-tight lg:text-xl">{instruction}</h1>
    </header>
  );
}
