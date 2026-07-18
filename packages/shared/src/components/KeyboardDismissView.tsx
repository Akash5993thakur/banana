import React from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, StyleProp, TouchableWithoutFeedback, View, ViewStyle } from 'react-native';

interface Props {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

// Wraps a form screen so tapping outside a text input dismisses the keyboard,
// and the keyboard doesn't cover inputs/buttons near the bottom on iOS.
export function KeyboardDismissView({ children, style }: Props) {
  return (
    <KeyboardAvoidingView style={[{ flex: 1 }, style]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={{ flex: 1 }}>{children}</View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}
