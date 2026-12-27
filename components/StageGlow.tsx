import { StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { STAGE } from "../lib/theme";

// Twice as wide as high. The light runs from the lower right corner at a right
// angle to the line between the other two corners and is gone by that line, so
// the top edge stays STAGE.top: the status bar above it is that flat colour,
// and any tint along the edge would show as a seam. The gradient itself goes on
// to the far corner, clear, because that is where the web preview always ends
// one; ending it at the line looked right on a phone and wrong in the preview.
const ASPECT = 2;
const HALF = ASPECT * ASPECT + 1;
const FAR = { x: 1 - 2 / HALF, y: 1 - (2 * ASPECT * ASPECT) / HALF };

/** Light from the lower right corner of the navy stage, behind everything on
 *  it. Brand art like the waves and the lens, and it means nothing by itself. */
export function StageGlow() {
  return (
    <LinearGradient
      colors={STAGE.glow}
      locations={[0, 0.2, 0.36, 0.5, 1]}
      start={{ x: 1, y: 1 }}
      end={FAR}
      style={styles.glow}
      pointerEvents="none"
    />
  );
}

const styles = StyleSheet.create({
  glow: { position: "absolute", top: 0, bottom: 0, right: 0, aspectRatio: ASPECT },
});
