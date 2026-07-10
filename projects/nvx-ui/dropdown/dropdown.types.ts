/** Represents a single option in a dropdown list. */
export interface DropdownOption<T = unknown> {
  /** Arabic label for the option. */
  labelAr: string;
  /** English label for the option. */
  labelEn: string;
  /** The underlying value associated with this option. */
  value: T;
  /** Whether the option is disabled and cannot be selected. */
  disabled?: boolean;
}

/** Transform function that maps a raw data item to a {@link DropdownOption}. */
export type DropdownTransform<T> = (item: T) => DropdownOption;