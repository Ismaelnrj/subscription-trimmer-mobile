import { useEffect, useRef, useState, type ReactNode } from "react";
import { Text, type TextProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { splitFigure, formatLike } from "../lib/count-up";
import { untilVisible, useLaunchShown } from "../lib/launch";

/* MOTION ON THE STILL SCREENS, 2026-12-16, the owner's ask: "use motions for
   the static screens like the money ... an improvement that makes the app look
   expensive". Expensive is restraint, so there are three movements and no
   more, each played once when a screen first shows:

   1. The one figure on the stage counts up to its value (CountUpText), and
      from the old value to the new one when it changes, say after adding a
      subscription.
   2. What sits under the stage rises 8 dp into place (Rise), list rows a step
      apart, capped so the last of a long list is never kept waiting.
   3. Bars draw from the left (FillBar, RevealBar).

   SAFE BY DEFAULT. Nothing moves until the launch screen has started to leave
   (lib/launch.ts), since the first screen mounts underneath it; until then,
   and always with Android's "Remove animations" on, everything shows in its
   final state. A signal that never comes leaves the app as it was before
   motion, never a blank screen or a figure stuck at zero.
   Never on a tab switch or a pull to refresh: only a first showing or a
   changed value moves anything. No Intl, no new dependency. */

export const MOTION = {
  figureMs: 800,
  riseMs: 360,
  stepMs: 45,
  maxSteps: 8,
  risePx: 8,
  fillMs: 600,
};

const ease = Easing.out(Easing.cubic);

/* Motion may play: the launch screen is leaving and the phone allows it. */
function useMotionAllowed(): boolean {
  const shown = useLaunchShown((s) => s.shown);
  const reduce = useReducedMotion();
  return shown && !reduce;
}

const stepDelay = (i: number) => Math.min(Math.max(i, 0), MOTION.maxSteps) * MOTION.stepMs;

/* A shared value animated on the UI thread is set to its end here if, for any
   reason, it has not got there a little after it should have: content that
   rises in must never be left invisible. */
function settleLater(v: { value: number }, end: number, afterMs: number) {
  return setTimeout(() => {
    if (v.value !== end) v.value = end;
  }, afterMs + 600);
}

/* The stage figure. A screen reader is given the final value only. */
export function CountUpText({ text, ...props }: TextProps & { text: string }) {
  const allowed = useMotionAllowed();
  const first = splitFigure(text);
  const [shown, setShown] = useState(() => (allowed && first ? formatLike(first, 0) : text));
  const at = useRef(allowed ? 0 : first?.value ?? 0);
  const played = useRef(false);

  useEffect(() => {
    const target = splitFigure(text);
    if (!allowed || !target) {
      at.current = target ? target.value : 0;
      setShown(text);
      return;
    }
    // The first time motion is allowed, the count starts from zero.
    if (!played.current) {
      played.current = true;
      at.current = 0;
    }
    if (at.current === target.value) {
      setShown(text);
      return;
    }
    const from = at.current;
    // Waiting for the launch screen: show the starting frame at once, while
    // still covered, and start counting once the screen is visible.
    const wait = untilVisible();
    let start = 0;
    let frame = 0;
    if (wait > 0) setShown(formatLike(target, from));
    const step = () => {
      const p = Math.min(1, (Date.now() - start) / MOTION.figureMs);
      const e = 1 - Math.pow(1 - p, 3);
      at.current = from + (target.value - from) * e;
      if (p < 1) {
        setShown(formatLike(target, at.current));
        frame = requestAnimationFrame(step);
      } else {
        at.current = target.value;
        // The exact text the screen formatted, never a rounded float.
        setShown(text);
      }
    };
    const timer = setTimeout(() => {
      start = Date.now();
      frame = requestAnimationFrame(step);
    }, wait);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [text, allowed]);

  return (
    <Text accessibilityLabel={text} {...props}>
      {shown}
    </Text>
  );
}

/* The i-th block on a screen rises into place, once. */
export function Rise({ index = 0, style, children }: { index?: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const allowed = useMotionAllowed();
  const p = useSharedValue(allowed ? 0 : 1);
  const played = useRef(false);
  useEffect(() => {
    if (!allowed) {
      p.value = 1;
      return;
    }
    if (played.current) return;
    played.current = true;
    const delay = untilVisible() + stepDelay(index);
    p.value = 0;
    p.value = withDelay(delay, withTiming(1, { duration: MOTION.riseMs, easing: ease }));
    const safety = settleLater(p, 1, delay + MOTION.riseMs);
    return () => clearTimeout(safety);
  }, [allowed]);
  const animated = useAnimatedStyle(() => ({
    opacity: p.value,
    transform: [{ translateY: (1 - p.value) * MOTION.risePx }],
  }));
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}

/* A bar that fills to pct (0 to 100) from the left, and moves to a new value. */
export function FillBar({ pct, style }: { pct: number; style: StyleProp<ViewStyle> }) {
  const allowed = useMotionAllowed();
  const clamped = Math.min(100, Math.max(0, pct));
  const w = useSharedValue(allowed ? 0 : clamped);
  const played = useRef(false);
  useEffect(() => {
    if (!allowed) {
      w.value = clamped;
      return;
    }
    if (!played.current) {
      played.current = true;
      w.value = 0;
    }
    const delay = untilVisible() + stepDelay(2);
    w.value = withDelay(delay, withTiming(clamped, { duration: MOTION.fillMs, easing: ease }));
    const safety = settleLater(w, clamped, delay + MOTION.fillMs);
    return () => clearTimeout(safety);
  }, [clamped, allowed]);
  const animated = useAnimatedStyle(() => ({ width: `${w.value}%` }));
  return <Animated.View style={[style, animated]} />;
}

/* A bar made of parts (Stats' split bar) draws in once: its width grows, so
   every part keeps its share the whole way. */
export function RevealBar({ style, children }: { style: StyleProp<ViewStyle>; children: ReactNode }) {
  const allowed = useMotionAllowed();
  const w = useSharedValue(allowed ? 0 : 100);
  const played = useRef(false);
  useEffect(() => {
    if (!allowed) {
      w.value = 100;
      return;
    }
    if (played.current) return;
    played.current = true;
    const delay = untilVisible() + stepDelay(2);
    w.value = 0;
    w.value = withDelay(delay, withTiming(100, { duration: MOTION.fillMs, easing: ease }));
    const safety = settleLater(w, 100, delay + MOTION.fillMs);
    return () => clearTimeout(safety);
  }, [allowed]);
  const animated = useAnimatedStyle(() => ({ width: `${w.value}%` }));
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}
