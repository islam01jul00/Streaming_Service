export function FormError({ children }) {
  return (
    children && (
      <p
        role="alert"
        className="rounded-lg border-2 border-destructive px-4 py-3 font-semibold text-destructive"
      >
        {children}
      </p>
    )
  );
}
