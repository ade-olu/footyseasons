import HighlightCard from "@/components/ui/HighlightCard/HighlightCard";
import Skeleton from "@/components/ui/Skeleton/Skeleton";

// Props for the HighlightCardPlaceholders component: each card's title, and whether loading failed
type HighlightCardPlaceholdersProps = {
  titles: string[];
  isError: boolean;
};

// Keeps the cards in place while loading (skeletons under the real titles)
// or on error (a dash), so the grid doesn't jump
export default function HighlightCardPlaceholders({
  titles,
  isError,
}: HighlightCardPlaceholdersProps) {
  if (isError) {
    return (
      <>
        {titles.map((title) => (
          <HighlightCard
            key={title}
            title={title}
            value="–"
            description="Couldn't load"
          />
        ))}
      </>
    );
  }

  return (
    <>
      {titles.map((title) => (
        <article key={title} className="highlight-card" aria-busy="true">
          <h3 className="highlight-card__title">{title}</h3>
          <div className="highlight-card__content">
            <p className="highlight-card__value">
              <span className="highlight-card__value-text">
                <Skeleton width="2em" />
              </span>
            </p>
            <p className="highlight-card__description">
              <Skeleton width="80%" />
            </p>
          </div>
        </article>
      ))}
    </>
  );
}
