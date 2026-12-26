import { h, type FunctionalComponent, type SVGAttributes } from 'vue';

export type VantIconProps = {
  size?: number | string;
  color?: string;
};

export type VantIcon = FunctionalComponent<
  VantIconProps & Omit<SVGAttributes, keyof VantIconProps>
> & {
  /** The name used by vant, such as `arrow-left`. */
  iconName: string;
};

const addUnit = (size?: number | string) =>
  size == null || size === '' || isNaN(+size) ? size : `${size}px`;

export function createIcon(iconName: string, path: string): VantIcon {
  // A functional component stays raw inside `reactive()`, a component object
  // would be proxied and trigger a warning.
  const icon: VantIcon = ({ size, color }, { attrs }) => {
    const fontSize = addUnit(size);
    return h(
      'svg',
      {
        viewBox: '0 0 1024 1024',
        width: '1em',
        height: '1em',
        fill: 'currentColor',
        // The default is `hidden`, with it a flex container could shrink the
        // icon to nothing.
        overflow: 'visible',
        'aria-hidden':
          attrs.role || attrs['aria-label'] || attrs['aria-labelledby']
            ? undefined
            : 'true',
        style: fontSize || color ? { fontSize, color } : undefined,
      },
      // `currentColor` is the color of the path itself: a global style such as
      // `* { color: #333 }` would win over the prop.
      [h('path', color ? { d: path, style: 'color:inherit' } : { d: path })],
    );
  };

  icon.props = ['size', 'color'];
  icon.displayName = icon.iconName = iconName;
  return icon;
}
