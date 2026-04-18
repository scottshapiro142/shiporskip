interface ReviewQuoteProps {
  quote: string;
  reviewer?: string;
  maxLines?: number;
}

export function ReviewQuote({ quote, reviewer, maxLines = 2 }: ReviewQuoteProps) {
  return (
    <div className="space-y-1">
      <p
        className={`text-sm text-muted-foreground/70 italic leading-relaxed border-l-3 border-foreground pl-3 ${
          maxLines ? `line-clamp-${maxLines}` : ''
        }`}
        style={{ maxWidth: '640px' }}
      >
        &ldquo;{quote}&rdquo;
        {reviewer && (
          <span className="not-italic text-muted-foreground/40"> — {reviewer}</span>
        )}
      </p>
    </div>
  );
}
