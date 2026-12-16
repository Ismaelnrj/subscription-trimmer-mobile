import { create } from "zustand";

/* THE LAUNCH SCREEN HAS STARTED TO LEAVE. components/AnimatedSplash.tsx marks
   it when its fade begins; components/Motion.tsx waits for it, because the
   first screen mounts underneath the launch screen and anything it animated on
   mount would finish before anybody could see it (caught in the preview
   recording, 2026-12-16: the dashboard's total had stopped counting behind the
   fade). Until it is marked, motion shows everything in its final state, so a
   launch that never marks it looks exactly like the app without motion. */
export const useLaunchShown = create<{ shown: boolean }>(() => ({ shown: false }));

export function markLaunchShown() {
  if (!useLaunchShown.getState().shown) useLaunchShown.setState({ shown: true });
}
