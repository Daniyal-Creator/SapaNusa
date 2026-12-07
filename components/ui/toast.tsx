type ToastProps = {
  message: string | null;
};

export function Toast({ message }: ToastProps) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-28 z-50 flex justify-center px-4 lg:bottom-6"
    >
      {message && (
        <p className="rounded-full bg-ribbon px-5 py-3 text-sm font-bold text-page shadow-popup">
          {message}
        </p>
      )}
    </div>
  );
}
