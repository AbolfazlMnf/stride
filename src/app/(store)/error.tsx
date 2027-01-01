"use client";

import { StoreButton } from "@/components/ui/store-button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section className="store-section"><div className="state-panel" role="alert">
    <h1 className="display">SOMETHING WENT WRONG.</h1>
    <p className="muted">We couldn’t load this page. Try again.</p>
    <StoreButton type="button" onClick={reset}>TRY AGAIN</StoreButton>
  </div></section>;
}
