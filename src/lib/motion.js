/**
 * Shared CSS motion for SVG cards.
 * Animate transform/opacity via classes so reduced-motion can override.
 * Resting frame = final visible state (GitHub may miss early keyframes).
 */

export function baseMotionCss(delayBase = 0) {
  return `
    /* fill-mode: forwards (not both) — during delay the resting frame stays visible.
       Using both would apply the "from" keyframe during delay and hide content on GitHub. */
    .fade { opacity: 1; animation: fadeIn 0.55s ease forwards; }
    .rise { opacity: 1; transform: translateY(0); animation: riseIn 0.6s cubic-bezier(0.22,1,0.36,1) forwards; }
    .pop { opacity: 1; transform: scale(1); animation: popIn 0.45s cubic-bezier(0.22,1,0.36,1) forwards; }
    .cell { transform-box: fill-box; transform-origin: center; opacity: 1; transform: scale(1); animation: cellIn 0.35s cubic-bezier(0.22,1,0.36,1) forwards; }
    .pulse { animation: softPulse 2.8s ease-in-out infinite; }
    .shine {
      animation: shineSweep 4.5s ease-in-out infinite;
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes riseIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes popIn {
      from { opacity: 0; transform: scale(0.6); }
      to { opacity: 1; transform: scale(1); }
    }
    @keyframes cellIn {
      from { opacity: 0; transform: scale(0); }
      to { opacity: 1; transform: scale(1); }
    }
    @keyframes softPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.55; }
    }
    @keyframes shineSweep {
      0%, 70%, 100% { opacity: 0; }
      80% { opacity: 0.35; }
      90% { opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .fade, .rise, .pop, .cell, .pulse, .shine {
        animation: none !important;
        opacity: 1 !important;
        transform: none !important;
      }
    }
  `.replace(/\{\{DELAY\}\}/g, String(delayBase));
}

export function stagger(cls, index, stepMs = 40, baseMs = 80) {
  const delay = baseMs + index * stepMs;
  return ` class="${cls}" style="animation-delay:${delay}ms"`;
}

/** Prefer class-only delay via CSS custom property when possible. */
export function delayStyle(ms) {
  return `style="animation-delay:${ms}ms"`;
}
