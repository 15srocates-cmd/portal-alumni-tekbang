/* eslint-disable @next/next/no-img-element */
import { cn, initials } from "@/lib/utils";

const COLORS = [
  "bg-brand-100 text-brand-700",
  "bg-sky-100 text-sky-700",
  "bg-amber-100 text-amber-700",
  "bg-violet-100 text-violet-700",
  "bg-rose-100 text-rose-700",
  "bg-teal-100 text-teal-700",
];

const SIZES = {
  sm: "h-9 w-9 text-xs",
  md: "h-12 w-12 text-sm",
  lg: "h-20 w-20 text-xl",
  xl: "h-28 w-28 text-3xl",
};

type AvatarProps = {
  name: string;
  photoUrl?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
};

export function Avatar({ name, photoUrl, size = "md", className }: AvatarProps) {
  const color =
    COLORS[
      name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) %
        COLORS.length
    ];

  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={name}
        className={cn(
          "shrink-0 rounded-full object-cover ring-2 ring-white",
          SIZES[size],
          className,
        )}
        loading="lazy"
        referrerPolicy="no-referrer"
      />
    );
  }

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-bold ring-2 ring-white",
        color,
        SIZES[size],
        className,
      )}
      aria-hidden="true"
    >
      {initials(name) || "?"}
    </span>
  );
}