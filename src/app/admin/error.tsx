"use client";

export default function AdminError({ reset }: { reset: () => void }) {
  return <section className="white-panel" role="alert"><h1>Workspace couldn’t load</h1>
    <button className="store-button" onClick={reset}>TRY AGAIN</button></section>;
}
