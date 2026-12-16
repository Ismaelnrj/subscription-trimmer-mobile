import { create } from "zustand";

/* THE LAUNCH SCREEN HAS STARTED TO LEAVE. components/AnimatedSplash.tsx marks
   it when its fade begins; components/Motion.tsx waits for it, because the
   first screen mounts underneath the launch screen and anything it animated on
   mount would finish before anybody could see it (caught in the preview
   recording, 2026-12-16: the dashboard's total had stopped counting behind the
   fade). Until it is marked, motion shows everything in its final state, so a
   launch that never marks it looks exactly like the app without motion.

   `visibleAt`: when the screen underneath is mostly visible. The fade is short
   (320 ms), and a count started with it ran 84% of its way under the fading
   launch screen (measured on the second recording), so a screen that was
   waiting resets at once, while still covered, and starts moving here. */
export const useLaunchShown = create<{ shown: boolean; visibleAt: number }>(() => ({ shown: false, visibleAt: 0 }));

export function markLaunchShown(fadeMs = 0) {
  if (useLaunchShown.getState().shown) return;
  useLaunchShown.setState({ shown: true, visibleAt: Date.now() + Math.round(fadeMs * 0.75) });
}

/* How long a motion starting now should wait for the screen to be visible. */
export function untilVisible(now: number = Date.now()): number {
  return Math.max(0, useLaunchShown.getState().visibleAt - now);
}
