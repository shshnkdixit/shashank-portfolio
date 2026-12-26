import ShowreelHero from "@/components/ds/ShowreelHero"
import Tone from "@/components/ds/Tone"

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
        follow
      />
      <div className="hero-sticky">
        <ShowreelHero
          heading="Shashank Dixit"
          dimLines="None"
          indent="None"
          align="Left"
          headingStyle="Custom"
          textStyle="Body M"
          font={{
            fontFamily: '"Inter", sans-serif',
            fontWeight: 600,
          }}
          lead="Building intelligent solutions through code, creativity, and continuous learning."
          leadGrey="Start to shelf."
          textColor="#F4F2EE"
          accent="#FD4701"
          primaryLabel="About Me"
          primaryLink="#about"
          secondaryLabel=""
          secondaryLink=""
          video="/media/showreel.mp4"
          webm="/media/showreel.webm"
          poster={{
            src: "/media/hero-poster.jpg",
            alt: "Shashank Dixit leaning on a black car on a city street at night",
          }}
          colour1="#F0893B"
          colour2="#3B9FDC"
          colour3="#F3A7B4"
          speed={1}
          grow={1.2}
          dissolve={0.7}
          dissolveFrom="Bottom"
          playLabel="Play showreel"
          closeLabel="Close"
        />
      </div>
    </section>
  )
}
