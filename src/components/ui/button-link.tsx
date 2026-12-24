import Link from "next/link";
import type { ComponentProps } from "react";

const styles = {
  primary: "bg-accent text-bg hover:bg-strong active:bg-accent-deep",
  secondary: "border border-line text-strong hover:border-muted hover:bg-surface",
};

type Props = ComponentProps<typeof Link> & { variant?: keyof typeof styles };

export function ButtonLink({ variant = "primary", className = "", ...props }: Props) {
  return (
    <Link
      className={`inline-flex min-h-12 items-center justify-center rounded-full px-6 font-medium max-[22rem]:px-4 transition-[color,background-color,border-color,scale] duration-200 active:scale-[0.97] ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
