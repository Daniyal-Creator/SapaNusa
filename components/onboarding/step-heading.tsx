type StepHeadingProps = {
  title: string;
  intro: string;
};

export function StepHeading({ title, intro }: StepHeadingProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <h1 className="text-3xl leading-tight">{title}</h1>
      <p className="text-muted">{intro}</p>
    </div>
  );
}
