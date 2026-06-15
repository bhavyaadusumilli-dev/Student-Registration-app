import React, { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
} from 'react-native';

type FormInputProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  errorMessage?: string | null;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  editable?: boolean;
};

export default function FormInput(props: FormInputProps) {
  const {
    label,
    value,
    onChangeText,
    placeholder,
    secureTextEntry = false,
    errorMessage,
    keyboardType,
    autoCapitalize = 'none',
    editable = true,
  } = props;

  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(false);

  const shouldMask = secureTextEntry && !isPasswordVisible;

  const toggleLabel = useMemo(() => {
    if (!secureTextEntry) return null;
    return isPasswordVisible ? 'Hide' : 'Show';
  }, [isPasswordVisible, secureTextEntry]);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <View style={[styles.inputRow, errorMessage ? styles.inputRowError : null]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          secureTextEntry={shouldMask}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          editable={editable}
          style={styles.input}
        />

        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setIsPasswordVisible(v => !v)}
            style={styles.toggle}
            hitSlop={10}
          >
            <Text style={styles.toggleText}>{toggleLabel}</Text>
          </Pressable>
        ) : null}
      </View>

      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  inputRowError: {
    borderColor: '#FCA5A5',
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 2,
    fontSize: 16,
    color: '#111827',
  },
  toggle: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  error: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '600',
    color: '#B91C1C',
  },
});
