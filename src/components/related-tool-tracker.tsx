"use client";

import { useEffect } from "react";
import { track } from "@vercel/analytics/react";

interface RelatedToolTrackerProps {
  toolSlug: string;
  relatedSlug: string;
}

export function RelatedToolTracker({ toolSlug, relatedSlug }: RelatedToolTrackerProps) {
  useEffect(() => {
    const handleClick = () => {
      track("similar_tool_click", {
        currentTool: toolSlug,
        clickedTool: relatedSlug,
      });
    };

    // Find the link element and attach click handler
    const link = document.querySelector(`a[href="/tool/${relatedSlug}"]`);
    if (link) {
      link.addEventListener("click", handleClick);
      return () => link.removeEventListener("click", handleClick);
    }
  }, [toolSlug, relatedSlug]);

  return null;
}
