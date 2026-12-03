"use client";

type ConfirmButtonProps = {
  message: string;
  children: React.ReactNode;
  className?: string;
};

export function ConfirmButton({
  message,
  children,
  className,
}: ConfirmButtonProps) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(event) => {
        if (!window.confirm(message)) {
          event.preventDefault();
        }
      }}
    >
      {children}
    </button>
  );
}