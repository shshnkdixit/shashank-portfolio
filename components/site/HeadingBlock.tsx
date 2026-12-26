import HeadingMotion from "@/components/ds/HeadingMotion"

type Props = {
  first: string
  second?: string
  tone?: "light" | "dark"
  size?: "xl" | "lg" | "md"
  inline?: boolean
  className?: string
}

// Heading Wrapper / RichTextContainer carry the data names HeadingMotion looks for:
// part one rises word by word, part two gets the colour band sweep.
export default function HeadingBlock({
  first,
  second,
  tone = "light",
  size = "lg",
  inline = false,
  className = "",
}: Props) {
  return (
    <div
      className={`hm hm-${tone} hm-${size}${inline ? " hm-inline" : ""}${className ? " " + className : ""}`}
      data-framer-name="Heading Wrapper (Don’t change layer name)"
    >
      <div data-framer-component-type="RichTextContainer" className="hm-box">
        <div>
          <span className="hm-first">{first}</span>
          {second ? (
            <>
              {inline ? " " : null}
              <span className="hm-second">{second}</span>
            </>
          ) : null}
        </div>
      </div>
      <HeadingMotion accent="#FD4701" band={5} speed={6} rise wordDelay={90} />
    </div>
  )
}
