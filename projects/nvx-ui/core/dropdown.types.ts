export interface DropdownOption<T = unknown> {
  labelAr: string;
  labelEn: string;
  value: T;
  disabled?: boolean;
}

export type DropdownTransform<T> = (item: T) => DropdownOption;
