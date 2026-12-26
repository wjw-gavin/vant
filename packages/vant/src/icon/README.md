# Icon

### Intro

The SVG icon set that can be used via the Icon component or referenced in other components via the `icon` attribute.

### Install

Register component globally via `app.use`, refer to [Component Registration](#/en-US/advanced-usage#component-registration) for more registration ways.

```js
import { createApp } from 'vue';
import { Icon, AllIcons } from 'vant';

const app = createApp();
app.use(Icon);

// Make all built-in icons available by name
app.use(AllIcons);
```

`AllIcons` is not needed if you use `app.use(Vant)` or the CDN. To bundle only the icons you use, see [Import Icons on Demand](#/en-US/icon#import-icons-on-demand).

## Usage

### Basic Usage

Use `name` prop to set icon name or icon URL.

```html
<van-icon name="chat-o" />
```

### Using URL

You can directly pass an image URL to the `name` prop.

```html
<van-icon name="https://fastly.jsdelivr.net/npm/@vant/assets/icon-demo.png" />
```

### Show Badge

Use `dot` prop, a small red dot will be displayed in the upper right corner of the icon.

Use `badge` prop, the badge will be displayed in the upper right corner of the icon.

```html
<van-icon name="chat-o" dot />
<van-icon name="chat-o" badge="9" />
<van-icon name="chat-o" badge="99+" />
```

### Icon Color

Use `color` prop to set icon color. By default, the icon has the color of the surrounding text.

```html
<van-icon name="cart-o" color="#1989fa" />
<van-icon name="fire-o" color="#ee0a24" />
```

### Icon Size

Use `size` prop to set icon size. By default, the icon has the font size of the surrounding text.

```html
<!-- Using px unit by default -->
<van-icon name="chat-o" size="40" />
<!-- Using rem unit -->
<van-icon name="chat-o" size="3rem" />
```

### Follow the Theme

Icons take the text color and font size of their surroundings. When the text changes, for example with the dark mode or the theme variables of [ConfigProvider](#/en-US/config-provider), or with your own CSS variables, the icons change with it.

To give an icon a color or size of its own, use the `color` and `size` props, or set `color` and `font-size` in CSS. Both accept CSS variables:

```html
<!-- Has the color and size of the text -->
<p><van-icon name="info-o" /> Tip</p>

<!-- Uses theme variables -->
<van-icon
  name="fire-o"
  color="var(--van-primary-color)"
  size="var(--van-font-size-lg)"
/>
<van-icon name="cart-o" class="cart-icon" />
```

```css
.cart-icon {
  color: var(--van-danger-color);
  font-size: 24px;
}
```

Icons inside other components can be changed with the CSS variables of the component, such as `--van-cell-icon-size` of Cell.

### Using Icon Components

Every built-in icon is also a component in `@vant/icons`. The component name is `Icon` followed by the icon name in PascalCase, for example `cart-o` becomes `IconCartO`.

Install `@vant/icons` before you import from it:

```bash
# with npm
npm i @vant/icons

# with yarn
yarn add @vant/icons

# with pnpm
pnpm add @vant/icons

# with Bun
bun add @vant/icons
```

Pass the component to the `name` prop of Icon, or to the `icon` prop of other components. It doesn't need to be registered, and only the icons you import are bundled.

```html
<script setup>
  import { IconCartO, IconPlus } from '@vant/icons';
</script>

<template>
  <van-icon :name="IconCartO" badge="9" />
  <van-button :icon="IconPlus">Add</van-button>
</template>
```

An icon component can also be used without the Icon component:

```html
<IconCartO size="20" color="#1989fa" />
```

Such an icon is placed on the baseline of the text. To center it in a line of text, add `vertical-align: -0.125em`.

> In the slots of Vant components, use `<van-icon :name="IconCartO" />` instead. Some components, such as NavBar, Field and Checkbox, set the color and size of the icons in their slots through the `van-icon` class.

### Import Icons on Demand

When you import Vant components on demand, the bundler can't tell from `name="cart-o"` which icon you need, so icon names have to be registered first. The icons that Vant components show by default, such as the close icon of Popup, are always included.

`app.use(AllIcons)` registers all icons and adds about 43 KB of gzipped JavaScript. Use `registerIcons` to register only some of them:

```js
import { registerIcons } from 'vant';
import { IconCartO, IconStar } from '@vant/icons';

// Makes `cart-o` and `star` available
registerIcons({ IconCartO, IconStar });
```

If you don't know the names in advance, for example because they come from a server, load all icons in a separate chunk. Icons that are already on the page show up as soon as it has loaded.

```js
import { registerIcons } from 'vant';

import('@vant/icons/all').then((icons) => {
  registerIcons(icons.default);
});
```

> With server-side rendering, wait for the `import()` before you mount the app, for example in an async Nuxt plugin. Otherwise the server and the browser render different content.

> For an existing project, `npx @vant/icons src` can write the `registerIcons` call for you, see [Ship Fewer Icons](#/en-US/migrate-from-v4#ship-fewer-icons).

### Custom Icon

`registerIcons` also accepts your own components. A new name adds an icon, and the name of a built-in icon replaces that icon in all Vant components.

```js
import { registerIcons } from 'vant';
import MyLogo from './MyLogo.vue';
import MyClose from './MyClose.vue';

registerIcons({
  // <van-icon name="logo" />
  logo: MyLogo,
  // Replaces the built-in `cross` icon
  cross: MyClose,
});
```

If you don't need a name, pass the component to the `name` prop without registering it. Vue components of other SVG icon libraries can be used in the same way:

```html
<van-icon :name="MyLogo" size="32" />
```

The component should have an `<svg>` as its root element. Vant sets its size, and `fill="currentColor"` makes it follow the `color` prop. In an icon with several colors, use `fill` to give a part its own color, because Vant overrides the `color` of the elements inside the icon.

```html
<!-- MyLogo.vue -->
<template>
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2L2 22h20z" />
  </svg>
</template>
```

> `app.use(AllIcons)` and `app.use(Vant)` keep the icons you have replaced. If you call `registerIcons` several times with the same name, the last call wins, so replace built-in icons after you have registered `@vant/icons/all`. Icons are registered for the whole page, not for a single app.

> Registered icons should be stateless, like the one above: they are also drawn by other apps on the page, which may use another copy of Vue. On a server, register icons once when it starts, not for each request, because all requests share them.

### Add custom iconfont

Use `class-prefix` prop to show the icons of your own icon font. Vant then only adds the class names, and the CSS of the font draws the icon.

```css
@font-face {
  font-family: 'my-icon';
  src: url('./my-icon.ttf') format('truetype');
}

.my-icon {
  font-family: 'my-icon';
  font-style: normal;
}

.my-icon-extra::before {
  content: '\e626';
}
```

```html
<van-icon class-prefix="my-icon" name="extra" />
```

### Accessibility

The built-in icons are hidden from screen readers. If an icon has a meaning of its own, add both `role="img"` and `aria-label`:

```html
<van-icon name="cart-o" role="img" aria-label="Cart" />
```

## API

### Props

| Attribute | Description | Type | Default |
| --- | --- | --- | --- |
| name | Icon name, image URL or icon component | _string \| Component_ | `''` |
| dot | Whether to show red dot | _boolean_ | `false` |
| badge | Content of the badge | _number \| string_ | `''` |
| badge-props | Props of Badge, see [Badge - props](#/en-US/badge#props) | _BadgeProps_ | - |
| color | Icon color | _string_ | `inherit` |
| size | Icon size, such as `20px` `2em`, default unit is `px` | _number \| string_ | `inherit` |
| class-prefix | ClassName prefix, used for custom iconfont | _string_ | `van-icon` |
| tag | HTML Tag of root element | _string_ | `i` |

### Events

| Event | Description                  | Arguments           |
| ----- | ---------------------------- | ------------------- |
| click | Emitted when icon is clicked | _event: MouseEvent_ |

### Methods

Vant exports the following function and plugin to make icons available by name:

| Name | Description | Attribute | Return value |
| --- | --- | --- | --- |
| registerIcons | Register icons. The key is an icon name, or an export name of `@vant/icons` such as `IconCartO` | `Record<string, Component>` | `void` |
| AllIcons | Plugin that registers all built-in icons, used with `app.use(AllIcons)` | - | - |

### Icon Components

The components of `@vant/icons` support the following attributes. All other attributes and events are passed to the `<svg>` element.

| Attribute | Description | Type | Default |
| --- | --- | --- | --- |
| size | Icon size, such as `20px` `2em`, default unit is `px` | _number \| string_ | `1em` |
| color | Icon color | _string_ | `currentColor` |

The `<svg>` element is hidden from screen readers, unless you pass `aria-label`, `aria-labelledby` or `role`.

### Types

The component exports the following type definitions:

```ts
import type { IconProps, IconValue } from 'vant';
```

`IconValue` is the type of the `name` prop, and of the icon props and options of other components. It accepts an icon name, an image URL or a component.

`@vant/icons` exports the following type definitions:

```ts
import type { IconName, VantIcon, VantIconProps } from '@vant/icons';
```
