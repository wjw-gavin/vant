import { mount } from '@vue/test-utils';
import { h, nextTick, reactive, ref } from 'vue';
import * as icons from '@vant/icons';
import type { VantIconProps } from '@vant/icons';
import { Icon, registerIcons } from '..';
import { getIcon } from '../registry';
import { ActionSheet } from '../../action-sheet';
import { AllIcons } from '../../all-icons';
import { Cell } from '../../cell';
import { ConfigProvider } from '../../config-provider';
import { Rate } from '../../rate';
import { Tag } from '../../tag';

// Do not import `../../../test` here: it registers all icons.

const { IconCartO, IconCross, IconStar } = icons;

const Custom = () => h('svg', { class: 'custom', width: 24 });
const getPath = (wrapper: ReturnType<typeof mount>) =>
  wrapper.find('path').attributes('d');

let error: ReturnType<typeof rs.spyOn>;

beforeEach(() => {
  (window as any)[Symbol.for('vant.icons')] = undefined;
  error = rs.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  error.mockRestore();
});

test('should warn once and draw the icon as soon as it is registered', async () => {
  const wrapper = mount(() => [<Icon name="cart-o" />, <Icon name="cart-o" />]);
  expect(wrapper.findAll('.van-icon-cart-o').length).toBe(2);
  expect(wrapper.find('svg').exists()).toBe(false);
  expect(error).toHaveBeenCalledTimes(1);
  expect(error.mock.calls[0][0]).toContain('registerIcons({ IconCartO })');

  registerIcons({ IconCartO });
  await nextTick();
  expect(wrapper.findAll('.van-icon-cart-o > svg.van-icon__svg').length).toBe(
    2,
  );
});

test('should draw icons registered by another app with its own copy of Vue', async () => {
  rs.resetModules();
  const [otherVue, otherIcon] = await Promise.all([
    import('vue'),
    import('..'),
  ]);
  expect(otherVue.ref).not.toBe(ref);

  // the other app creates the registry
  otherIcon.registerIcons({ IconStar });
  const wrapper = mount(Icon, { props: { name: 'cart-o' } });
  expect(getIcon('star')).toBe(IconStar);
  expect(wrapper.find('svg').exists()).toBe(false);

  otherIcon.registerIcons({ IconCartO });
  await nextTick();
  expect(wrapper.find('svg').exists()).toBe(true);
});

test('should make every icon available by its name with AllIcons', () => {
  AllIcons.install();
  const list = Object.values(icons);
  expect(list.length).toBeGreaterThan(250);
  expect(list.filter((icon) => getIcon(icon.iconName) !== icon)).toEqual([]);
  // added to the namespace import by CommonJS interop
  registerIcons({ default: Custom });
  expect(getIcon('default')).toBeUndefined();
});

test('should be able to replace icons before and after installing AllIcons', () => {
  registerIcons({ cross: Custom });
  AllIcons.install();
  expect(getIcon('cross')).toBe(Custom);
  expect(getIcon('star')).toBe(IconStar);

  registerIcons({ star: Custom });
  expect(getIcon('star')).toBe(Custom);
});

test('should print a hint when a module is registered instead of its default export', () => {
  registerIcons({ default: { cross: IconCross } });
  expect(getIcon('cross')).toBeUndefined();
  expect(error).toHaveBeenCalledTimes(1);
  expect(error.mock.calls[0][0]).toContain('registerIcons(icons.default)');
});

test('should register by key and replace names but not components', () => {
  registerIcons({ cross: IconStar, logo: Custom });
  const star = getPath(mount(IconStar));

  expect(getPath(mount(Icon, { props: { name: 'cross' } }))).toBe(star);
  expect(getPath(mount(Tag, { props: { closeable: true } }))).toBe(star);
  expect(getPath(mount(Icon, { props: { name: IconCross } }))).toBe(
    getPath(mount(IconCross)),
  );
  expect(
    mount(Icon, { props: { name: 'logo' } })
      .find('.van-icon-logo > svg.custom.van-icon__svg')
      .exists(),
  ).toBe(true);
  expect(error).not.toHaveBeenCalled();
});

test('should not require registration when the default name is passed explicitly', () => {
  const wrapper = mount(Rate, { props: { icon: 'star', modelValue: 5 } });
  expect(wrapper.findAll('svg').length).toBe(5);
  expect(error).not.toHaveBeenCalled();
});

test('should tolerate names that are not icons', () => {
  ['', undefined, 'constructor', 'toString', 'IconPlus'].forEach((name) => {
    expect(mount(Icon, { props: { name } }).find('svg').exists()).toBe(false);
  });
  expect(error.mock.calls.length).toBe(3);
  expect(error.mock.calls[2][0]).toContain('bind it: :icon="IconPlus"');
});

test('should not log in production', () => {
  rs.stubEnv('NODE_ENV', 'production');
  expect(mount(Icon, { props: { name: 'shop-o' } }).html()).toContain('shop-o');
  expect(error).not.toHaveBeenCalled();

  rs.unstubAllEnvs();
  mount(Icon, { props: { name: 'shop-o' } });
  expect(error).toHaveBeenCalledTimes(1);
});

test('should not update the icons of a component when it renders again', async () => {
  const updated: string[] = [];
  const title = ref('a');
  mount(() => <Cell isLink title={title.value} />, {
    global: {
      mixins: [
        {
          updated() {
            updated.push(this.$options.name!);
          },
        },
      ],
    },
  });

  title.value = 'b';
  await nextTick();
  expect(updated).toContain('van-cell');
  expect(updated).not.toContain('van-icon');
});

test('should leave names to the icon font when using a custom prefix', () => {
  registerIcons({ IconCross });
  const wrapper = mount(() => (
    <ConfigProvider iconPrefix="my-icon">
      <Tag closeable />
      <Icon name={IconCartO} />
    </ConfigProvider>
  ));

  expect(wrapper.find('.my-icon.my-icon-cross').exists()).toBe(true);
  expect(wrapper.find('.my-icon svg').exists()).toBe(false);
  expect(wrapper.find('.van-icon.van-icon-cart-o > svg').exists()).toBe(true);
  expect(error).not.toHaveBeenCalled();
});

test('should not warn about components in reactive data', async () => {
  const warn = rs.spyOn(console, 'warn').mockImplementation(() => {});
  const actions = ref([
    { name: 'a', icon: IconCartO },
    { name: 'b', icon: { render: () => h('svg') } },
  ]);
  const wrapper = mount(() => (
    <ActionSheet show teleport={null as any} actions={actions.value} />
  ));
  await nextTick();

  expect(wrapper.findAll('.van-action-sheet__item-icon svg').length).toBe(2);

  registerIcons(reactive({ logo: { render: () => h('svg') } }));
  expect(
    mount(Icon, { props: { name: 'logo' } })
      .find('svg')
      .exists(),
  ).toBe(true);
  expect(warn).not.toHaveBeenCalled();
  expect(error).not.toHaveBeenCalled();
  warn.mockRestore();
});

test('should use the color and font size of the text for icon components', () => {
  const wrapper = mount(IconCartO);

  expect(wrapper.attributes()).toMatchObject({
    fill: 'currentColor',
    width: '1em',
    height: '1em',
  });
  expect(wrapper.attributes('style')).toBeUndefined();
  expect(wrapper.find('path').attributes('style')).toBeUndefined();
});

test('should not let a flex container shrink icon components', () => {
  // flex items with `overflow: hidden`, the default of svg, shrink to nothing
  expect(mount(IconCartO).attributes('overflow')).toBe('visible');
});

test('should apply the size and color props of icon components', () => {
  const getStyle = (props: VantIconProps) =>
    mount(IconCartO, { props }).attributes('style');

  expect(getStyle({ size: '' })).toBeUndefined();
  expect(getStyle({ size: 0 })).toBe('font-size: 0px;');
  expect(getStyle({ size: '2em', color: 'red' })).toBe(
    'font-size: 2em; color: red;',
  );
});

test('should pass attributes and listeners of icon components to the svg', async () => {
  const onClick = rs.fn();
  const wrapper = mount(() => (
    <IconCartO
      class="cart"
      style="margin: 4px"
      size={20}
      role="img"
      aria-label="Cart"
      onClick={onClick}
    />
  ));

  expect(wrapper.element.tagName).toBe('svg');
  expect(wrapper.classes()).toEqual(['cart']);
  expect(wrapper.attributes()).toMatchObject({
    role: 'img',
    style: 'font-size: 20px; margin: 4px;',
    'aria-label': 'Cart',
  });
  await wrapper.trigger('click');
  expect(onClick).toHaveBeenCalledTimes(1);
});

test('should hide icons from screen readers unless they are labelled', () => {
  const isHidden = (attrs = {}) =>
    mount(IconCartO, { attrs }).attributes('aria-hidden') === 'true';

  expect(isHidden()).toBe(true);
  expect(isHidden({ role: 'img' })).toBe(false);
  expect(isHidden({ 'aria-label': 'Cart' })).toBe(false);
  expect(isHidden({ 'aria-labelledby': 'title' })).toBe(false);
});
