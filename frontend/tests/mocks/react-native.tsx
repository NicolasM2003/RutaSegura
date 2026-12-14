import React from "react";

const attrs = (props: any) => {
  const {
    accessibilityLabel, accessibilityRole, accessibilityState, testID, style,
    numberOfLines, contentInset, contentContainerStyle, pointerEvents,
    keyboardShouldPersistTaps, nestedScrollEnabled, showsVerticalScrollIndicator,
    onLayout, ...rest
  } = props;
  return {
    style,
    ...rest,
    "aria-label": accessibilityLabel,
    role: accessibilityRole,
    "aria-checked": accessibilityState?.selected,
    "aria-disabled": accessibilityState?.disabled,
    "data-testid": testID,
    onLayout,
  };
};

export const View = ({ children, ...props }: any) => <div {...attrs(props)}>{children}</div>;
export const Text = ({ children, ...props }: any) => <span {...attrs(props)}>{children}</span>;
export const ScrollView = View;
export const Pressable = ({ children, onPress, disabled, style, ...props }: any) => (
  <button type="button" onClick={onPress} disabled={disabled} {...attrs({ ...props, style: typeof style === "function" ? style({ pressed: false }) : style })} role={props.accessibilityRole ?? "button"}>
    {typeof children === "function" ? children({ pressed: false }) : children}
  </button>
);
export const Switch = ({ value, onValueChange, ...props }: any) => (
  <input type="checkbox" checked={value} onChange={(event) => onValueChange?.(event.currentTarget.checked)} {...attrs(props)} />
);
export const TextInput = ({ value, onChangeText, ...props }: any) => (
  <input value={value} onChange={(event) => onChangeText?.(event.currentTarget.value)} {...attrs(props)} />
);
export const Modal = ({ visible, children, onRequestClose }: any) => visible
  ? <div role="dialog" aria-modal="true" onKeyDown={(event) => event.key === "Escape" && onRequestClose?.()}>{children}</div>
  : null;
export const Image = (props: any) => <img {...attrs(props)} />;
export const ActivityIndicator = (props: any) => <span role="progressbar" {...attrs(props)} />;

export const StyleSheet = {
  create: (styles: any) => styles,
  absoluteFill: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
  hairlineWidth: 1,
};
let platform: string = "ios";
let colorScheme: string = "light";
export const setPlatform = (value: string) => { platform = value; };
export const setColorScheme = (value: string) => { colorScheme = value; };
export const Platform = {
  get OS() { return platform; },
  select: (values: any) => values[platform] ?? values.default,
};
export const Dimensions = { get: () => ({ width: 390, height: 844, scale: 1, fontScale: 1 }) };
export const useWindowDimensions = () => ({ width: 390, height: 844, scale: 1, fontScale: 1 });
export const useColorScheme = () => colorScheme;
export const PanResponder = { create: () => ({ panHandlers: {} }) };
export const Animated = {
  View,
  Value: class { interpolate() { return this; } },
  spring: () => ({ start: jest.fn() }),
  timing: () => ({ start: jest.fn() }),
};
