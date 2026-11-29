import { useState } from "react";

interface UseControllableStateArgs<T> {
  value?: T;
  defaultValue: T;
  onValueChange?: (value: T) => void;
}

export function useControllableState<T>({
  value, defaultValue, onValueChange,
}: UseControllableStateArgs<T>): [T, (next: T) => void] {
  const [internalValue, setInternalValue] = useState(defaultValue);
  return [value === undefined ? internalValue : value, next => {
    if (value === undefined) setInternalValue(next);
    onValueChange?.(next);
  }];
}
