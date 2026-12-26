import type { ProjectCoverKind } from "./data"

type Props = {
  kind: ProjectCoverKind
  size?: "card" | "thumb" | "hero"
}

// Each project cover is a small dark navy product shot drawn in DOM so the
// headline stays crisp at any size: a mock browser bar, the project's hook
// line and a fragment of its interface.
export default function ProjectCover({ kind, size = "card" }: Props) {
  return (
    <div className={`pcover pcover-${kind} pcover-${size}`} aria-hidden="true">
      <div className="pcover-bar">
        <span className="pcover-brand">
          <i />
          {kind === "fonetrace" && "FoneTrace"}
          {kind === "localbiz" && "LocalBiz AI"}
          {kind === "locally" && "Locally AI"}
          {kind === "ghostwire" && "GHOSTWIRE"}
        </span>
        <span className="pcover-links">
          <b />
          <b />
          <b />
        </span>
      </div>

      {kind === "fonetrace" && (
        <div className="pcover-body">
          <p className="pcover-h">
            Don’t trust the message.
            <br />
            <em>Verify it first.</em>
          </p>
          <div className="pcover-ui pc-msg">
            <span className="pc-msg-line">“Your KYC expires today. Click here…”</span>
            <span className="pc-msg-row">
              <span className="pc-dot" />
              High risk · phishing link
            </span>
            <span className="pc-msg-bars">
              <i />
              <i />
              <i />
            </span>
          </div>
          <div className="pcover-floater pc-gauge">
            <strong>92</strong>
            <span>risk score</span>
          </div>
        </div>
      )}

      {kind === "localbiz" && (
        <div className="pcover-body">
          <p className="pcover-h">
            Small business.
            <br />
            <em>Big possibilities.</em>
          </p>
          <div className="pcover-ui pc-dash">
            <span className="pc-dash-top">
              <span>Today</span>
              <span>+18%</span>
            </span>
            <span className="pc-dash-bars">
              <i style={{ height: "42%" }} />
              <i style={{ height: "64%" }} />
              <i style={{ height: "50%" }} />
              <i style={{ height: "82%" }} />
              <i style={{ height: "68%" }} />
              <i style={{ height: "94%" }} />
            </span>
            <span className="pc-dash-row">
              <b>48</b> orders · <b>12</b> replies drafted
            </span>
          </div>
          <div className="pcover-floater pc-chip">AI reply ready</div>
        </div>
      )}

      {kind === "locally" && (
        <div className="pcover-body">
          <p className="pcover-h">
            Private AI that runs
            <br />
            <em>on your device.</em>
          </p>
          <div className="pcover-ui pc-chat">
            <span className="pc-bubble me">Summarise my notes</span>
            <span className="pc-bubble ai">
              Three ideas, one deadline — here’s the short version.
            </span>
            <span className="pc-chat-foot">
              <i className="pc-dot" /> On-device · offline · private
            </span>
          </div>
        </div>
      )}

      {kind === "ghostwire" && (
        <div className="pcover-body">
          <p className="pcover-h">
            Security that thinks
            <br />
            <em>like an attacker.</em>
          </p>
          <div className="pcover-ui pc-scan">
            <span className="pc-scan-row">
              <i className="on" /> Exposed admin panel <b>fix first</b>
            </span>
            <span className="pc-scan-row">
              <i className="on" /> Leaked API key <b>fix first</b>
            </span>
            <span className="pc-scan-row">
              <i /> Outdated dependency <b>this week</b>
            </span>
          </div>
          <div className="pcover-floater pc-chip">3 exposures found</div>
        </div>
      )}
    </div>
  )
}
