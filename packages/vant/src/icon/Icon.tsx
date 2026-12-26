import {
  h,
  toRaw,
  inject,
  computed,
  defineComponent,
  type PropType,
  type ExtractPropTypes,
} from 'vue';
import {
  addUnit,
  iconProp,
  numericProp,
  makeStringProp,
  createNamespace,
} from '../utils';
import { getIcon, isBuiltin, warnUnregistered } from './registry';
import { Badge, type BadgeProps } from '../badge';
import { CONFIG_PROVIDER_KEY } from '../config-provider/ConfigProvider';
import type { VantIcon } from '@vant/icons';

const [name, bem] = createNamespace('icon');

export const iconProps = {
  dot: Boolean,
  tag: makeStringProp<keyof HTMLElementTagNameMap>('i'),
  name: iconProp,
  size: numericProp,
  badge: numericProp,
  color: String,
  badgeProps: Object as PropType<Partial<BadgeProps>>,
  classPrefix: String,
};

export type IconProps = ExtractPropTypes<typeof iconProps>;

export default defineComponent({
  name,

  props: iconProps,

  setup(props, { slots }) {
    const config = inject(CONFIG_PROVIDER_KEY, null);

    const classPrefix = computed(
      () => props.classPrefix || config?.iconPrefix || bem(),
    );

    const resolveIcon = () => {
      const { name } = props;
      const prefix = classPrefix.value;
      let iconName = name as string | undefined;
      let builtin: VantIcon | undefined;

      if (name && typeof name !== 'string') {
        if (!isBuiltin(name)) {
          return {
            icon: name,
            name: (name as VantIcon).iconName,
            prefix: bem(),
          };
        }
        builtin = name.builtin;
        iconName = builtin.iconName;
      }

      if (iconName?.includes('/')) {
        return { prefix, image: iconName };
      }

      // with a custom prefix, the glyph comes from the CSS of an icon font
      const icon =
        iconName && prefix === bem()
          ? getIcon(iconName) || builtin || warnUnregistered(iconName)
          : undefined;

      return { icon, name: iconName, prefix };
    };

    return () => {
      const { tag, dot, size, badge, color } = props;
      const { icon, name, image, prefix } = resolveIcon();

      const renderContent = () => {
        const content = [
          slots.default?.(),
          image && <img class={bem('image')} src={image} />,
        ];
        if (icon) {
          content.unshift(h(toRaw(icon), { class: bem('svg') }));
        }
        return content;
      };

      return (
        <Badge
          v-slots={{ default: renderContent }}
          dot={dot}
          tag={tag}
          class={[prefix, name && `${prefix}-${name}`]}
          style={{
            color,
            fontSize: addUnit(size),
          }}
          content={badge}
          {...props.badgeProps}
        />
      );
    };
  },
});
