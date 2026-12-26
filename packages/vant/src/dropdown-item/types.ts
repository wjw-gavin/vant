import type { DropdownItemProps } from './DropdownItem';
import type { VNode, ComponentPublicInstance } from 'vue';
import type { Numeric, IconValue } from '../utils';

export type DropdownItemOptionValue = Numeric | boolean;

export type DropdownItemOption = {
  disabled?: boolean;
  text: string;
  icon?: IconValue;
  value: DropdownItemOptionValue;
};

export type DropdownItemExpose = {
  toggle: (
    show?: boolean,
    options?: {
      immediate?: boolean;
    },
  ) => void;
  /** @private */
  state: {
    showPopup: boolean;
    transition: boolean;
    showWrapper: boolean;
  };
  /** @private */
  renderTitle: () => string | VNode[];
};

export type DropdownItemInstance = ComponentPublicInstance<
  DropdownItemProps,
  DropdownItemExpose
>;

export type DropdownItemThemeVars = {
  dropdownItemZIndex?: number | string;
};
