type ButtonProps = {
  children: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: "primary" | "ghost";
};

export function Button({
  children,
  onClick,
  disabled = false,
  variant = "ghost",
}: ButtonProps) {
  const base =
    "rounded-full px-4 py-2 text-sm transition disabled:cursor-not-allowed disabled:opacity-30";
  const styles =
    variant === "primary"
      ? "bg-gray-800 text-white hover:bg-gray-700"
      : "border border-black bg-white text-black hover:bg-gray-100";

  return (
    <button
      type="button"
      className={`${base} ${styles}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}