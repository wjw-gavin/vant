import { Icon } from '..';
import { mount } from '../../../test';
import { cdnURL } from '../../../docs/site';

test('should render icon with builtin icon name correctly', () => {
  const wrapper = mount(Icon, {
    props: {
      name: 'success',
    },
  });
  expect(wrapper.html()).toMatchSnapshot();
});

test('should render icon with url name correctly', () => {
  const wrapper = mount(Icon, {
    props: {
      name: cdnURL('cat.jpeg'),
    },
  });
  expect(wrapper.html()).toMatchSnapshot();
});

test('should render icon with local image correctly', () => {
  const wrapper = mount(Icon, {
    props: {
      name: '/assets/icon.jpg',
    },
  });
  expect(wrapper.html()).toMatchSnapshot();
});

test('should render default slot correctly', () => {
  const wrapper = mount(Icon, {
    props: {
      name: 'success',
    },
    slots: {
      default: () => 'Default Slot',
    },
  });
  expect(wrapper.html()).toMatchSnapshot();
});

test('should change root tag after using tag prop', () => {
  const wrapper = mount(Icon, {
    props: {
      tag: 'div',
    },
  });
  expect(wrapper.element.tagName).toEqual('DIV');
});

test('should render dot correctly', () => {
  const wrapper = mount(Icon, {
    props: {
      dot: true,
    },
  });
  expect(wrapper.find('.van-badge').html()).toMatchSnapshot();
});

test('should render badge correctly', () => {
  const wrapper = mount(Icon, {
    props: {
      badge: '1',
    },
  });
  expect(wrapper.find('.van-badge').html()).toMatchSnapshot();
});

test('should change icon size when using size prop', () => {
  const wrapper = mount(Icon, {
    props: {
      size: 20,
    },
  });
  expect(wrapper.style.fontSize).toEqual('20px');
});

test('should set the color and size on the root and let the svg inherit them', async () => {
  const wrapper = mount(Icon, {
    props: {
      name: 'success',
      size: '2em',
      color: 'red',
    },
  });
  const svg = wrapper.find('svg');

  expect(wrapper.attributes('style')).toEqual('color: red; font-size: 2em;');
  expect(svg.attributes()).toMatchObject({
    fill: 'currentColor',
    width: '1em',
    height: '1em',
  });
  expect(svg.attributes('style')).toBeUndefined();

  await wrapper.setProps({ size: undefined, color: undefined });
  expect(wrapper.style.color).toEqual('');
  expect(wrapper.style.fontSize).toEqual('');
});

test('should pass attributes and the click event to the root', async () => {
  const onClick = rs.fn();
  const wrapper = mount(Icon, {
    props: { name: 'cart-o' },
    attrs: { role: 'img', 'aria-label': 'Cart', onClick },
  });

  expect(wrapper.attributes()).toMatchObject({
    role: 'img',
    'aria-label': 'Cart',
  });
  await wrapper.trigger('click');
  expect(onClick).toHaveBeenCalledTimes(1);
});

test('should render badge-props prop correctly', async () => {
  const wrapper = mount(Icon, {
    props: {
      badge: 1,
      badgeProps: {
        color: 'blue',
      },
    },
  });

  const badge = wrapper.find('.van-badge');
  expect(badge.style.backgroundColor).toEqual('blue');
});
