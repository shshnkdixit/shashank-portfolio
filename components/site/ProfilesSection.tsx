import MeshTile from "@/components/ds/MeshTile"
import Tone from "@/components/ds/Tone"
import HeadingBlock from "./HeadingBlock"
import DotSteps from "./DotSteps"
import { profiles, type Profile } from "./data"

function ProfileCard({ p, wide = false }: { p: Profile; wide?: boolean }) {
  return (
    <article className={`profile-card${wide ? " profile-card-wide" : ""}`}>
      <div className="profile-tile">
        <MeshTile
          label={p.name}
          icon={p.icon}
          colour1={p.colour1}
          colour2={p.colour2}
          colour3={p.colour3}
          radius={28}
          iconSize={wide ? 150 : 108}
          style={{ width: "100%", height: wide ? "100%" : 272 }}
          font={{
            fontSize: wide ? 40 : 36,
            fontWeight: 600,
            letterSpacing: "-0.035em",
            lineHeight: 1,
          }}
        />
        <p className="profile-desc">{p.desc}</p>
      </div>

      <div className="profile-body">
        <div className="profile-group">
          <span className="profile-label">Best for</span>
          <div className="profile-chips">
            {p.bestFor.map((b) => (
              <span key={b} className={b === "Problem-Solving" ? "on" : ""}>
                {b}
              </span>
            ))}
          </div>
        </div>
        <div className="profile-in">
          <div className="profile-group">
            <span className="profile-label">What’s in it</span>
            <ul className="profile-list">
              {p.whatsInIt.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
          <a
            className="pill-btn accent profile-cta"
            href={p.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="cap">
              <DotSteps cell={4} dot={3} />
            </span>
            {p.cta}
          </a>
        </div>
      </div>
    </article>
  )
}

export default function ProfilesSection() {
  return (
    <section
      id="profiles"
      className="section profiles"
      data-framer-name="Section - Profiles"
      aria-label="Developer profiles"
    >
      <Tone
        ground="#E3E1DD"
        colour1="#3B9FDC"
        colour2="#F0893B"
        colour3="#F3A7B4"
        strength={0.34}
      />
      <div className="shell">
        <HeadingBlock
          first="The Developer Space."
          second="Explore My Profiles."
          size="lg"
        />
        <div className="profiles-grid">
          <ProfileCard p={profiles[0]} />
          <ProfileCard p={profiles[1]} />
          <ProfileCard p={profiles[2]} />
          <ProfileCard p={profiles[3]} />
          <ProfileCard p={profiles[4]} wide />
        </div>
      </div>
    </section>
  )
}
