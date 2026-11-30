import type { CSSProperties } from "react";
import { cx } from "@/utils/cx";
import "./Skeleton.scss";

// Props for the Skeleton component: its shape, a text bar's width ("8em",
// "60%") and a class that sizes a circle or block
type SkeletonProps = {
  shape?: "text" | "circle" | "block";
  width?: CSSProperties["width"];
  className?: string;
};

// A placeholder for data that's still loading, hidden from screen readers.
// A text bar sits in its line, so the line keeps the height the text will have
export default function Skeleton({
  shape = "text",
  width,
  className,
}: SkeletonProps) {
  return (
    <span
      className={cx("skeleton", `skeleton--${shape}`, className)}
      style={width === undefined ? undefined : { width }}
      aria-hidden="true"
    />
  );
}
