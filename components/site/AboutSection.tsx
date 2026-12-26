import Link from "next/link"
import Tone from "@/components/ds/Tone"
import HeadingBlock from "./HeadingBlock"
import DotSteps from "./DotSteps"

export default function AboutSection() {
  return (
    <section
      id="about"
      className="section about"
      data-framer-name="Section - About"
      aria-label="About Shashank Dixit"
    >
      <Tone
        ground="#DBDAD7"
        colour1="#F0893B"
        colour2="#F3A7B4"
        colour3="#3B9FDC"
        strength={0.4}
      />
      <div className="shell">
        <div className="about-grid">
          <div className="about-media">
            <img
              src="/media/about-portrait.jpg"
              alt="Portrait of Shashank Dixit in a dark jacket against a charcoal backdrop"
              width={900}
              height={1125}
              loading="lazy"
            />
            <div className="about-tag">
              <i aria-hidden="true" />
              Open to opportunities
            </div>
          </div>

          <div className="about-copy">
            <HeadingBlock
              first="About Me."
              second="Builder by habit, learner by choice."
              size="md"
            />
            <p className="about-lede">
              I’m Shashank Dixit — a developer and AI engineer who likes turning rough ideas
              into products people actually use. My work sits where clean engineering meets
              practical design: verification tools, AI assistants, and interfaces that explain
              themselves.
            </p>
            <p className="about-text">
              I learn by building. Each project on this site started as a small question — can a
              message be verified in seconds? can a local shop get an AI teammate? — and ended
              as something shipped. When I’m not coding, I’m working through problems on
              LeetCode or exploring what the newest models can do.
            </p>

            <dl className="about-facts">
              <div>
                <dt>Focus</dt>
                <dd>AI / ML · Full-stack · Product design</dd>
              </div>
              <div>
                <dt>Education</dt>
                <dd>B.Tech, Computer Science</dd>
              </div>
              <div>
                <dt>Based in</dt>
                <dd>India · Open to remote</dd>
              </div>
              <div>
                <dt>Currently</dt>
                <dd>Building Locally AI and FoneTrace</dd>
              </div>
            </dl>

            <div className="about-actions">
              <Link className="pill-btn accent" href="/contact">
                <span className="cap">
                  <DotSteps cell={4} dot={3} />
                </span>
                Let’s Talk
              </Link>
              <Link className="pill-btn" href="/work">
                <span className="cap">
                  <DotSteps cell={4} dot={3} />
                </span>
                See the Work
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
