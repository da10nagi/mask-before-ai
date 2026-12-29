import type { MouseEventHandler } from "react";

type ButtonProps = {
  children: string;
  onClick: () => void;
  onMouseDown?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  variant?: "primary" | "ghost";
  ariaLabel?: string;
};

export function Button({
  children,
  onClick,
  onMouseDown,
  disabled = false,
  variant = "ghost",
  ariaLabel,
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
      aria-label={ariaLabel}
      className={`${base} ${styles}`}
      onClick={onClick}
      onMouseDown={onMouseDown}
      disabled={disabled}
    >
      {children}
    </button>
  );
}