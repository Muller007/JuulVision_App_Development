export default function HomePage() {
  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">J</span> JUULVISION</div>
        <span className="eyebrow">PROJECT DELIVERY PLATFORM</span>
      </header>
      <section className="hero">
        <p className="eyebrow">ARCHITECTURE · PROJECTS · INFORMATION</p>
        <h1>One clear view of<br /><em>every project.</em></h1>
        <p className="intro">
          Coordinate project progress, people, documents and design information
          in one controlled workspace.
        </p>
        <div className="hero-note">Development foundation · Milestone 001</div>
      </section>
      <section className="feature-grid">
        {[
          ["01", "Project oversight", "Stages, milestones, responsibilities and delivery status."],
          ["02", "Document control", "Versions, reviews, approvals and a traceable history."],
          ["03", "BIM coordination", "Model viewing and issue coordination through open standards."]
        ].map(([number, title, description]) => (
          <article className="feature" key={number}>
            <span className="number">{number}</span>
            <h2>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </section>
      <footer>JUULVISION <span>Built for accountable project delivery.</span></footer>
    </main>
  );
}
