export function MissingPage() {
  return (
    <div className="gg-wrap gg-page" style={{ maxWidth: 520, textAlign: "center", paddingTop: 64 }}>
      <div className="gg-panel">
        <h1 style={{ fontSize: 28 }}>404</h1>
        <p style={{ color: "var(--gg-ink-muted)", margin: "10px 0 18px" }}>The requested page does not exist on GearGrouse.</p>
        <a className="gg-btn gg-btn-accent" href="/">Back to directory</a>
      </div>
    </div>
  );
}
