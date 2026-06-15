import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type ErrorBannerProps = {
  message: string | null;
  onDismiss?: () => void;
};

export default function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  const animation = useRef(new Animated.Value(0)).current;

  const isVisible = Boolean(message);

  useEffect(() => {
    Animated.timing(animation, {
      toValue: isVisible ? 1 : 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [animation, isVisible]);

  const containerStyle = useMemo(() => {
    const translateY = animation.interpolate({
      inputRange: [0, 1],
      outputRange: [-8, 0],
    });

    return [
      styles.container,
      {
        opacity: animation,
        transform: [{ translateY }],
      },
    ] as const;
  }, [animation]);

  if (!message) return null;

  return (
    <Animated.View style={containerStyle}>
      <View style={styles.content}>
        <Text style={styles.message}>{message}</Text>
        {onDismiss ? (
          <Pressable onPress={onDismiss} hitSlop={10}>
            <Text style={styles.dismiss}>Dismiss</Text>
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 14,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  message: {
    flex: 1,
    color: '#991B1B',
    fontSize: 14,
    fontWeight: '600',
  },
  dismiss: {
    color: '#991B1B',
    fontSize: 13,
    fontWeight: '700',
  },
});
