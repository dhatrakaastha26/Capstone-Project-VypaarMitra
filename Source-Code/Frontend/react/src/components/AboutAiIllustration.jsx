import './AboutAiIllustration.css';

/**
 * Lightweight SVG + CSS animation for the About page Mission section:
 * a seated entrepreneur, a laptop dropping in from the top with a subtle bounce,
 * and an AI Assistant chat bubble sliding in from the right.
 */
function AboutAiIllustration() {
  return (
    <div
      className="vm-ai-stage"
      role="img"
      aria-label="Illustration of an entrepreneur sitting at a desk as a laptop drops in from above alongside an AI Assistant tip saying: Here's how to use your laptop."
    >
      <svg
        className="vm-ai-stage__svg"
        viewBox="0 0 460 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="vmAiGlow" cx="76%" cy="22%" r="55%">
            <stop offset="0%" stopColor="#cdaa80" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0f1e3f" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="vmAiDeskTop" x1="176" y1="186" x2="386" y2="186" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#cdaa80" />
            <stop offset="100%" stopColor="#997953" />
          </linearGradient>
        </defs>

        {/* Ambient subtle glow */}
        <rect width="460" height="280" fill="url(#vmAiGlow)" />

        {/* Floor baseline */}
        <line
          x1="36"
          y1="242"
          x2="424"
          y2="242"
          stroke="rgba(205, 170, 128, 0.28)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Chair */}
        <g className="vm-ai-person">
          <rect x="74" y="138" width="12" height="64" rx="6" fill="#2b476b" />
          <rect x="74" y="192" width="62" height="10" rx="5" fill="#2b476b" />
          <line x1="86" y1="202" x2="80" y2="242" stroke="#213a56" strokeWidth="5" strokeLinecap="round" />
          <line x1="124" y1="202" x2="130" y2="242" stroke="#213a56" strokeWidth="5" strokeLinecap="round" />

          {/* Legs & shoes */}
          <path
            d="M112 188 L158 188 C166 188 171 194 171 202 L171 236"
            stroke="#162844"
            strokeWidth="17"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="161" y="232" width="26" height="10" rx="5" fill="#cdaa80" />

          {/* Torso */}
          <path
            d="M96 130 C96 118 106 112 118 112 L132 112 C144 112 152 120 152 132 L152 190 L96 190 Z"
            fill="#e9eff7"
          />
          {/* Subtle sweater collar & accent */}
          <path
            d="M114 112 L124 126 L136 112"
            stroke="#213a56"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Arm reaching toward desk */}
          <path
            d="M142 134 L164 168 L194 174"
            stroke="#d8e3f0"
            strokeWidth="13"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="198" cy="175" r="7" fill="#e6b89c" />

          {/* Neck & Head */}
          <rect x="118" y="98" width="12" height="16" rx="5" fill="#e6b89c" />
          <circle cx="126" cy="84" r="20" fill="#e6b89c" />
          {/* Hair */}
          <path
            d="M106 82 C106 66 116 58 130 60 C140 61 146 68 146 78 C140 73 130 72 118 76 C113 78 109 80 106 82 Z"
            fill="#0a162e"
          />
          {/* Minimal friendly face */}
          <circle cx="135" cy="83" r="2.2" fill="#0f1e3f" />
          <path
            d="M133 91 C136 94 140 93 142 90"
            stroke="#0f1e3f"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {/* Minimal Desk */}
        <g>
          <rect x="176" y="186" width="212" height="10" rx="5" fill="url(#vmAiDeskTop)" />
          <line x1="196" y1="196" x2="196" y2="242" stroke="#2c496d" strokeWidth="7" strokeLinecap="round" />
          <line x1="368" y1="196" x2="368" y2="242" stroke="#2c496d" strokeWidth="7" strokeLinecap="round" />
          {/* Small cup */}
          <rect x="338" y="168" width="18" height="18" rx="4" fill="#f3ede4" />
          <path
            d="M356 173 C362 173 362 181 356 181"
            stroke="#f3ede4"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>

        {/* Animated Laptop dropping in from top with bounce */}
        <g className="vm-ai-laptop">
          {/* Subtle shadow on desk */}
          <ellipse cx="262" cy="186" rx="44" ry="3" fill="#0a162e" fillOpacity="0.45" />
          {/* Angled laptop lid / screen facing left toward person */}
          <polygon
            points="262,130 314,130 302,181 250,181"
            fill="#c7d5e7"
            stroke="#ffffff"
            strokeOpacity="0.4"
            strokeWidth="1.5"
          />
          <polygon
            points="266,135 307,135 297,176 256,176"
            fill="#0f1e3f"
          />
          {/* Minimal UI lines on screen */}
          <line x1="270" y1="146" x2="296" y2="146" stroke="#cdaa80" strokeWidth="3" strokeLinecap="round" />
          <line x1="268" y1="156" x2="290" y2="156" stroke="#7ea2cc" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="266" y1="165" x2="285" y2="165" stroke="#5378a6" strokeWidth="2.5" strokeLinecap="round" />
          {/* Keyboard base */}
          <rect x="210" y="179" width="94" height="7" rx="3.5" fill="#dce6f2" />
          <rect x="224" y="180" width="44" height="2" rx="1" fill="#8ca3bf" />
        </g>
      </svg>

      {/* AI Assistant chat bubble sliding in from the right */}
      <div className="vm-ai-bubble" aria-hidden="true">
        <div className="vm-ai-bubble__header">
          <span className="vm-ai-bubble__badge">
            <i className="bi bi-stars"></i>
          </span>
          <span className="vm-ai-bubble__label">AI Assistant</span>
          <span className="vm-ai-bubble__dot"></span>
        </div>
        <p className="vm-ai-bubble__text">Here’s how to use your laptop.</p>
        <span className="vm-ai-bubble__tail"></span>
      </div>
    </div>
  );
}

export default AboutAiIllustration;
