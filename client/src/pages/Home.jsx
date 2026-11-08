import React from "react";
import { useNavigate } from "react-router-dom";

function FloatingOrb({ className }) {
  return <div className={`floatingOrb ${className}`} />;
}

function FeatureCard({ icon, title, text }) {
  return (
    <div className="featureCardInsane">
      <div className="featureIconInsane">{icon}</div>
      <div className="featureTitleInsane">{title}</div>
      <div className="featureTextInsane">{text}</div>
    </div>
  );
}

function SpecPill({ children }) {
  return <div className="specPillInsane">{children}</div>;
}

export default function Home() {
  const nav = useNavigate();

  return (
    <div className="homeInsanePage">
      <div className="homeGridOverlay" />
      <FloatingOrb className="orbA" />
      <FloatingOrb className="orbB" />
      <FloatingOrb className="orbC" />

      <section className="heroInsaneWrap">
        <div className="heroInsaneLeft">
          <div className="heroMiniBadge">NEXT-GEN TECH EXPERIENCE With TEAM-ZONE</div>

          <h1 className="heroInsaneTitle">
            Build Your <span>Dream Setup</span>
          </h1>

          <p className="heroInsaneText">
            Premium gaming PCs, powerful components, smart compatibility,
            futuristic design, and a modern shopping experience built for speed.
          </p>

          <div className="heroInsaneButtons">
            <button
              className="btn primary"
              onClick={() => nav("/pc-builder")}
            >
              Start Building
            </button>

            <button
              className="btn"
              onClick={() => nav("/shop")}
            >
              Explore Store
            </button>
          </div>

          <div className="heroStatsInsane">
            <div className="heroStatBox">
              <div className="heroStatValue">500+</div>
              <div className="heroStatLabel">Components</div>
            </div>

            <div className="heroStatBox">
              <div className="heroStatValue">24/7</div>
              <div className="heroStatLabel">Support</div>
            </div>

            <div className="heroStatBox">
              <div className="heroStatValue">RTX</div>
              <div className="heroStatLabel">Ready Builds</div>
            </div>
          </div>
        </div>

        <div className="heroInsaneRight">
          <div className="showcaseCardInsane">
            <div className="showcaseShine" />

            <div className="showcaseHeaderInsane">
              <div>
                <div className="showcaseLabelInsane">Featured Build</div>
                <div className="showcaseTitleInsane">Gaming Beast X</div>
              </div>

              <div className="showcaseLiveDot">
                <span className="liveDot" />
                Live
              </div>
            </div>

            <div className="showcaseVisualizer">
              <div className="caseFrame">
                <div className="fan fan1" />
                <div className="fan fan2" />
                <div className="gpuBar" />
                <div className="rgbLine rgb1" />
                <div className="rgbLine rgb2" />
              </div>
            </div>

            <div className="showcaseSpecs">
              <SpecPill>RTX 4060</SpecPill>
              <SpecPill>Ryzen 5 5600</SpecPill>
              <SpecPill>16GB DDR4</SpecPill>
              <SpecPill>1TB SSD</SpecPill>
            </div>

            <div className="showcaseBottomInsane">
              <div>
                <div className="showcasePriceLabel">Starting from</div>
                <div className="showcasePrice">Rs 325,000</div>
              </div>

              <button
                className="btn primary"
                onClick={() => nav("/pc-builder")}
              >
                Build Now
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="featureGridInsane">
        <FeatureCard
          icon="⚡"
          title="Extreme Performance"
          text="Powerful parts selected for speed, gaming, and high-end productivity."
        />
        <FeatureCard
          icon="🧠"
          title="Smart Builder"
          text="Choose compatible parts quickly and build with confidence."
        />
        <FeatureCard
          icon="🔥"
          title="Premium Hardware"
          text="Top-tier components, modern design, and future-ready upgrades."
        />
      </section>

      <section className="ctaSectionInsane">
        <div className="ctaCardInsane">
          <div>
            <div className="ctaTitleInsane">Ready for a futuristic build?</div>
            <div className="ctaTextInsane">
              Launch the builder and create your custom performance machine.
            </div>
          </div>

          <button
            className="btn primary"
            onClick={() => nav("/pc-builder")}
          >
            Launch Builder
          </button>
        </div>
      </section>
    </div>
  );
}