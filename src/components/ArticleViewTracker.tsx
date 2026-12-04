"use client";

import { useEffect } from "react";

export function ArticleViewTracker({ articleId }: { articleId: number }) {
  useEffect(() => {
    fetch("/api/news/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ articleId }),
    }).catch(() => {});
  }, [articleId]);

  return null;
}
