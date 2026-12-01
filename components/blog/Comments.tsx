"use client";
import { useEffect, useState } from "react";

type Comment = { id: number; name: string; body: string; created_at: string };
type State = "idle" | "sending" | "done" | "error";

function when(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
}

export default function Comments({ slug }: { slug: string }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [body, setBody] = useState("");

  useEffect(() => {
    fetch(`/api/comments?slug=${encodeURIComponent(slug)}`)
      .then((r) => r.json())
      .then((d) => setComments(d.comments || []))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [slug]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState("sending");
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, name, email, body, website: form.get("website") }),
    }).catch(() => null);
    if (res?.ok) {
      setState("done");
      setBody("");
      return;
    }
    const data = res ? await res.json().catch(() => ({})) : {};
    setState("error");
    setError(data.error === "not_configured" ? "Comments open very soon." : "Something went wrong. Please try again.");
  }

  const field =
    "w-full px-4 rounded-[10px] bg-bg-primary border border-rule-strong font-sans text-base outline-none focus:border-text-primary transition-colors";

  return (
    <section id="comments" className="max-w-3xl mx-auto mt-16 md:mt-24 scroll-mt-6">
      <div className="flex items-baseline justify-between pb-4 border-b border-rule">
        <h2 className="font-serif text-3xl md:text-4xl">Conversation</h2>
        <span className="font-mono text-[10px] md:text-[11px] uppercase tracking-[0.22em] text-text-dim">
          {loaded ? `${comments.length} ${comments.length === 1 ? "comment" : "comments"}` : "…"}
        </span>
      </div>

      {loaded && comments.length === 0 && (
        <p className="py-8 font-serif italic text-xl text-text-muted">No comments yet. Start the conversation.</p>
      )}

      <ul>
        {comments.map((c) => (
          <li key={c.id} className="py-6 border-b border-rule">
            <div className="flex items-baseline justify-between gap-4 mb-2">
              <span className="font-sans font-medium">{c.name}</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-text-dim">{when(c.created_at)}</span>
            </div>
            <p className="font-serif text-lg leading-[1.55] whitespace-pre-line">{c.body}</p>
          </li>
        ))}
      </ul>

      <div className="mt-8 rounded-[14px] bg-bg-secondary p-6 md:p-8">
        {state === "done" ? (
          <p className="font-serif italic text-xl md:text-2xl">
            Thanks — your comment will appear once I&apos;ve read it.
          </p>
        ) : (
          <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <p className="sm:col-span-2 font-sans text-base text-text-muted mb-1">
              What did this make you think? I read every comment.
            </p>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <input
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              aria-label="Your name"
              className={`${field} h-12`}
            />
            <input
              type="email"
              maxLength={200}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email (optional, never shown)"
              aria-label="Email (optional)"
              className={`${field} h-12`}
            />
            <textarea
              required
              minLength={2}
              maxLength={3000}
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your comment…"
              aria-label="Your comment"
              className={`${field} sm:col-span-2 py-3 resize-y`}
            />
            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3">
              <span className="font-sans text-sm text-text-dim">Comments are reviewed before they appear.</span>
              <button
                type="submit"
                disabled={state === "sending"}
                className="h-12 px-6 rounded-[10px] bg-text-primary text-bg-primary font-sans text-base hover:bg-accent transition-colors disabled:opacity-60"
              >
                {state === "sending" ? "Sending…" : "Post comment"}
              </button>
            </div>
            {state === "error" && <p className="sm:col-span-2 text-sm text-accent">{error}</p>}
          </form>
        )}
      </div>
    </section>
  );
}
