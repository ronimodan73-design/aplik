import {AbsoluteFill, Composition, spring, useCurrentFrame, useVideoConfig, interpolate} from "remotion";
const C = ["#ff5fa2", "#3ddc84", "#4ea8ff"];
const Scene: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const items = [["3²", 0], ["+", -1], ["4²", 1], ["=", -1], ["5²", 2]] as const;
  const t = interpolate(f, [0, 20], [0, 1], {extrapolateRight: "clamp"});
  return (
    <AbsoluteFill style={{background: "radial-gradient(circle at 50% 40%,#1b2550,#0b1020 65%)", fontFamily: "sans-serif", color: "#f4efe2", alignItems: "center", justifyContent: "center"}}>
      <div style={{direction: "rtl", fontSize: 90, fontWeight: 800, opacity: t, transform: `translateY(${(1 - t) * 40}px)`}}>Remotion עובד אצל רוני ✓</div>
      <div style={{display: "flex", gap: 26, marginTop: 60, direction: "ltr"}}>
        {items.map(([s, c], i) => {
          const sc = spring({frame: f - 25 - i * 8, fps, config: {damping: 9}});
          const col = c >= 0 ? C[c] : "#f4efe2";
          return <div key={i} style={{fontSize: 110, fontWeight: 800, color: col, transform: `scale(${sc})`, padding: c >= 0 ? "6px 30px" : 0, border: c >= 0 ? `5px solid ${col}` : "none", borderRadius: 22}}>{s}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};
export const MyComposition: React.FC = () => (
  <Composition id="Test" component={Scene} durationInFrames={120} fps={30} width={1920} height={1080} />
);
