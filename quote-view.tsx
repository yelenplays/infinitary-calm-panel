import { IconButton } from "@infinitary/ui";
import { Icon } from "./icons";
import { quoteAt } from "./quotes";

/** How many quotes there are: the list starts over after its last one. */
export const QUOTES = (() => {
  let n = 1;
  while (quoteAt(n).text !== quoteAt(0).text) n++;
  return n;
})();

/** The first letter of the first and last capitalised names. */
function initials(name: string): string {
  const words = name.split(" ").filter((word) => /^\p{Lu}/u.test(word));
  const first = words[0] ?? name;
  return (first[0]! + (words.length > 1 ? words[words.length - 1]![0]! : "")).toUpperCase();
}

export function QuoteView({ index, onBack, onNext }: { index: number; onBack: () => void; onNext: () => void }) {
  const wrapped = ((index % QUOTES) + QUOTES) % QUOTES;
  const quote = quoteAt(wrapped);
  const size = quote.text.length <= 60 ? "short" : quote.text.length <= 100 ? "medium" : "long";
  return (
    <div className="calm-view calm-quote-view">
      <p className={`calm-quote ${size}`}>
        <svg className="calm-quote-mark" viewBox="0 0 30 24" aria-hidden="true">
          <path d="M0 24V15.6C0 7.6 3.6 2.4 11.2 0l1.6 3.6C8.6 5.2 6.8 8 6.6 12H12v12Zm17 0V15.6C17 7.6 20.6 2.4 28.2 0l1.6 3.6C25.6 5.2 23.8 8 23.6 12H29v12Z" fill="currentColor" />
        </svg>
        {quote.text}
      </p>
      <div className="calm-who">
        <span className="calm-initials" aria-hidden="true">
          {initials(quote.author)}
        </span>
        <span className="calm-who-text">
          <span className="calm-author">{quote.author}</span>
          <span className="calm-source">{quote.source}</span>
        </span>
      </div>
      <div className="calm-quote-foot">
        <span className="calm-count">{`${wrapped + 1} of ${QUOTES}`}</span>
        <span className="calm-quote-buttons">
          <IconButton label="Back" onClick={onBack} style={{ border: "1px solid var(--line-2)" }}>
            <Icon name="back" />
          </IconButton>
          <IconButton label="Next" onClick={onNext} style={{ border: "1px solid var(--line-2)" }}>
            <Icon name="next" />
          </IconButton>
        </span>
      </div>
    </div>
  );
}
