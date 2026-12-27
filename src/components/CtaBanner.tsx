export default function CtaBanner() {
  return (
    <section className="bc-cta" id="about" aria-labelledby="cta-title">
      <div className="bc-container bc-cta__inner">
        <div>
          <span className="bc-eyebrow bc-eyebrow--invert">Ready when you are</span>
          <h2 className="bc-cta__title" id="cta-title">
            Fifteen minutes is enough to keep an exam moving.
          </h2>
        </div>

        <div className="bc-cta__action">
          <p className="bc-cta__lead">
            Everything you filed is already scheduled. Open the queue, clear what
            is due, and the next dates take care of themselves.
          </p>
          <a className="bc-btn bc-btn--primary" href="#review">
            Start a review session
          </a>
        </div>
      </div>
    </section>
  );
}
