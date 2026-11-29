import type { ReactNode } from "react";
import { cx } from "@/utils/cx";
import "./SortHeader.scss";

// Props for the SortHeader component: the column's name for screen readers,
// whether it's sorted and in which direction, whether that's the reverse of its
// usual order, a click handler, the cell's own classes and its label
type SortHeaderProps = {
  name: string;
  isSorted: boolean;
  direction: "ascending" | "descending";
  isReversed: boolean;
  onSort: () => void;
  className?: string;
  children: ReactNode;
};

// A table header that sorts by its column; the sorted one is dark, with a badge
// on the line under it pointing down, or up once reversed
export default function SortHeader({
  name,
  isSorted,
  direction,
  isReversed,
  onSort,
  className,
  children,
}: SortHeaderProps) {
  return (
    <th
      scope="col"
      className={cx("sort-header", isSorted && "sort-header--sorted", className)}
      aria-sort={isSorted ? direction : undefined}
    >
      <button
        type="button"
        className="sort-header__button"
        title={`Sort by ${name.toLowerCase()}`}
        aria-label={`Sort by ${name.toLowerCase()}`}
        onClick={onSort}
      >
        <span className="sort-header__label">{children}</span>
        {isSorted && (
          <span
            className={cx(
              "sort-header__badge",
              isReversed && "sort-header__badge--reversed",
            )}
            aria-hidden
          >
            <svg viewBox="0 0 12 12">
              <path d="M2 4h8l-4 5z" fill="currentColor" />
            </svg>
          </span>
        )}
      </button>
    </th>
  );
}
