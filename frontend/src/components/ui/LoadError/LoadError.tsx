import { useFailedQueries } from "@/hooks/useFailedQueries";
import "./LoadError.scss";

// Bar at the bottom of the screen while anything on the page failed to load.
// The status region stays mounted so screen readers announce the bar
export default function LoadError() {
  const { hasFailed, retry } = useFailedQueries();

  return (
    <div className="load-error" role="status">
      {hasFailed && (
        <div className="load-error__bar">
          <p className="load-error__message">
            Couldn't load part of this page.
          </p>
          <button type="button" className="load-error__action" onClick={retry}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
