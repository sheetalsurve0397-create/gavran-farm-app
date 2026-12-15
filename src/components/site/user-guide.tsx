import { Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";

export function UserGuide({
  className,
  label = "वापरकर्ता मार्गदर्शिका",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <Link
      to="/guide"
      className={
        className ?? "inline-flex items-center gap-1 font-semibold text-primary hover:underline"
      }
    >
      <BookOpen className="size-4 shrink-0" />
      <span>{label}</span>
    </Link>
  );
}
