import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, View } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";

// From Expo SDK 58 (React Native 0.88) Android draws every window edge to edge:
// the app's own window and each Modal's, on every Android version, because the
// Expo template sets edgeToEdgeEnabled and Android 16 forces it anyway. Two
// jobs the system used to do are ours now.
//
// 1. THE KEYBOARD. An edge to edge window is not resized when the keyboard
//    opens, so the sign in button, the add form's lower fields and anything
//    else near the foot can sit behind it. KeyboardSafe pads by the part of the
//    keyboard that actually overlaps it, measured from its own frame, so on a
//    phone whose window does still resize the overlap is 0 and it adds nothing.
//    It must be the DIRECT child of the view that holds the system bar padding:
//    KeyboardAvoidingView reads its position relative to its parent, so one
//    level deeper it under-pads by the status bar's height.
//
// 2. A MODAL'S BARS. A Modal is its own window, edge to edge as well, so its
//    content runs under the status and navigation bars. SystemBarFrame's insets
//    cannot reach it: they arrive through React context, zeroed on purpose for
//    the screens. ModalFrame measures the modal window's own insets, pads by
//    them, then keeps the keyboard off the content.
//
// Android only. iOS is not built yet, and the web preview has no keyboard to
// avoid; turning it on there is a decision for the iPhone work.

export function KeyboardSafe({ children }: { children: ReactNode }) {
  return (
    <KeyboardAvoidingView behavior="padding" enabled={Platform.OS === "android"} style={{ flex: 1 }}>
      {children}
    </KeyboardAvoidingView>
  );
}

export function ModalFrame({ children }: { children: ReactNode }) {
  return (
    <SafeAreaProvider>
      <ModalInsets>{children}</ModalInsets>
    </SafeAreaProvider>
  );
}

function ModalInsets({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right }}>
      <KeyboardSafe>{children}</KeyboardSafe>
    </View>
  );
}
