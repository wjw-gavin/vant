import { shallowRef, triggerRef, type Component } from 'vue';
import { camelize, type IconValue } from '../utils';
import type { VantIcon } from '@vant/icons';

type IconRegistry = {
  icons: Map<string, Component>;
  listeners: Set<() => void>;
};

const REGISTRY_KEY = Symbol.for('vant.icons');

// One registry per page: `vant`, `vant/es` and `vant/lib` are separate copies of
// this module.
const getRegistry = (): IconRegistry => {
  const root = (typeof window === 'undefined' ? globalThis : window) as any;
  const registry: IconRegistry = (root[REGISTRY_KEY] = root[REGISTRY_KEY] || {
    icons: new Map(),
    listeners: new Set(),
  });
  registry.listeners.add(onChange);
  return registry;
};

// Icons registered after the first render must show up. The registry itself is
// not reactive: apps with their own copy of Vue could not track it. The ref has
// to hold a value that is used, bundlers may drop a bare `ref.value`.
const registryRef = shallowRef(getRegistry);
const onChange = () => triggerRef(registryRef);

const toIconName = (key: string) =>
  /^Icon[A-Z]/.test(key)
    ? key
        .slice(4)
        .replace(/[A-Z]/g, (char, index) => (index ? '-' : '') + char)
        .toLowerCase()
    : key;

export const getIcon = (name: string) => registryRef.value().icons.get(name);

const addIcons = (icons: Record<string, Component>, replace: boolean) => {
  const { icons: registered, listeners } = getRegistry();
  let updated = false;

  Object.keys(icons).forEach((key) => {
    const name = toIconName(key);
    const current = registered.get(name);
    // CommonJS interop adds `default` to a namespace import
    if (key !== 'default' && (replace ? current !== icons[key] : !current)) {
      registered.set(name, icons[key]);
      updated = true;
    }
  });

  if (updated) {
    listeners.forEach((listener) => listener());
  }
};

/**
 * Make icons available by name:
 * `registerIcons({ IconCartO, logo: MyLogo })` adds `cart-o` and `logo`.
 */
export const registerIcons = (icons: Record<string, Component>) => {
  if (
    process.env.NODE_ENV !== 'production' &&
    Object.keys(icons).join() === 'default'
  ) {
    console.error(
      '[Vant] Icon: registerIcons() received a module. Pass its default export: registerIcons(icons.default).',
    );
  }
  addIcons(icons, true);
};

/** Keeps the icons that the app has already replaced. */
export const registerMissingIcons = (icons: Record<string, Component>) =>
  addIcons(icons, false);

type BuiltinIcon = { builtin: VantIcon };

// One object per icon: a new one would make Icon update on every render
const builtinIcons = new WeakMap<VantIcon, BuiltinIcon>();

export const isBuiltin = (value: object): value is BuiltinIcon =>
  'builtin' in value;

/**
 * Lets a component draw the icons it imports without registration. The value
 * is still treated as a name, so `registerIcons` and a custom class prefix can
 * replace the icon.
 */
export const withBuiltin = (
  name: IconValue | undefined,
  ...icons: VantIcon[]
) => {
  const builtin = icons.find((icon) => icon.iconName === name);
  if (builtin && !builtinIcons.has(builtin)) {
    builtinIcons.set(builtin, { builtin });
  }
  return (builtin ? builtinIcons.get(builtin) : name) as IconValue | undefined;
};

const warned = new Set<string>();

export function warnUnregistered(name: string): undefined {
  if (process.env.NODE_ENV === 'production' || warned.has(name)) {
    return;
  }
  warned.add(name);

  if (/^Icon[A-Z]/.test(name)) {
    console.error(
      `[Vant] Icon: "${name}" is a string. To use the component, bind it: :icon="${name}".`,
    );
  } else {
    console.error(
      `[Vant] Icon: "${name}" is not registered. If it is a Vant icon, use registerIcons({ ${camelize(`Icon-${name}`)} }) or app.use(AllIcons).`,
    );
  }
}
