import Link from "next/link"
import Tone from "@/components/ds/Tone"
import DotSteps from "./DotSteps"

export default function HeroSection() {
  return (
    <section
      id="home"
      className="hero"
      data-framer-name="Section - Hero"
      aria-label="Shashank Dixit — introduction"
    >
      <Tone
        ground="#0B0B0B"
        colour1="#F0893B"
        colour2="#3B9FDC"
        colour3="#F3A7B4"
        strength={0.2}
        dark
      />
      <div className="hero-inner shell">
        <h1 className="hero-name">Shashank Dixit</h1>

        <figure className="hero-photo">
          <img
            src="/media/hero-poster.jpg"
            alt="Shashank Dixit leaning against a black car on a city street at night"
            width={1600}
            height={900}
            fetchPriority="high"
          />
        </figure>

        <div className="hero-foot">
          <p className="hero-lead">
            Building intelligent solutions through code, creativity, and continuous learning.{" "}
            <span>Start to shelf.</span>
          </p>
          <Link className="pill-btn accent hero-cta" href="/about">
            <span className="cap">
              <DotSteps cell={4} dot={3} />
            </span>
            About Me
          </Link>
        </div>
      </div>
    </section>
  )
}
