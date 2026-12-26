# Vant Icons

The 259 icons of Vant, as SVG components for Vue 3.

- No icon font and no CSS: every icon is an inline `<svg>`.
- Tree-shakable: only the icons you import end up in your bundle.
- Works with Vant, or alone in any Vue 3 project.

All icons are listed in the [Icon documentation](https://vant-ui.github.io/vant/#/en-US/icon) of Vant.

## Install

```shell
# with npm
npm i @vant/icons

# with yarn
yarn add @vant/icons

# with pnpm
pnpm add @vant/icons

# with Bun
bun add @vant/icons
```

`vant` 5 depends on this package, but you should still add it to your own dependencies if you import icons from it.

| Version | Content | Used by |
| --- | --- | --- |
| `@vant/icons` 4 | SVG components, requires Vue 3 | Vant 5 |
| `@vant/icons` 3 and earlier | Icon font and Less files | Vant 2 to 4, [Vant Weapp](https://vant-ui.github.io/vant-weapp/#/icon) |

## Usage

The export name is `Icon` followed by the icon name in PascalCase: `cart-o` is `IconCartO`, `arrow-left` is `IconArrowLeft`.

### Standalone

```html
<script setup>
  import { IconCartO, IconFire } from '@vant/icons';
</script>

<template>
  <IconCartO />
  <IconFire size="24" color="#ee0a24" />
</template>
```

The icon is placed on the baseline of the text around it. To center it in a line of text, add `vertical-align: -0.125em`.

### With Vant

Every icon prop of Vant 5 accepts an icon component:

```html
<script setup>
  import { IconCartO, IconPlus } from '@vant/icons';
</script>

<template>
  <van-icon :name="IconCartO" badge="9" />
  <van-button :icon="IconPlus">Add</van-button>
</template>
```

In the slots of Vant components, also use `<van-icon :name="IconCartO" />` instead of `<IconCartO />`: some components set the color and size of the icons in their slots through the `van-icon` class.

Names such as `icon="plus"` also work, once the icon is registered. `app.use(Vant)` and the CDN build register all icons. If you import Vant components on demand, register the icons you use by name:

```js
import { registerIcons } from 'vant';
import { IconCartO, IconPlus } from '@vant/icons';

registerIcons({ IconCartO, IconPlus });
```

Or register all of them, which adds all 259 icons to your bundle:

```js
import { createApp } from 'vue';
import { AllIcons } from 'vant';

const app = createApp();
app.use(AllIcons);
```

If the names are only known at runtime, for example because they come from a server, load the icons in a separate chunk:

```js
import { registerIcons } from 'vant';

import('@vant/icons/all').then((m) => registerIcons(m.default));
```

### Size and Color

An icon is `1em` wide and high and uses `currentColor`, so it follows the `font-size` and `color` of its parent, including dark mode and CSS variables. Use props to change one icon, or set `font-size` and `color` in CSS:

```html
<!-- With props -->
<IconCartO size="24" color="var(--brand-color)" />

<!-- With the CSS of the class -->
<IconCartO class="cart" />
```

| Attribute | Description | Type |
| --- | --- | --- |
| size | Icon size, such as `20` `2em`, default unit is `px` | _number \| string_ |
| color | Icon color | _string_ |

Other attributes and listeners, such as `class`, `style` and `@click`, are passed to the `<svg>`.

### Accessibility

Icons are hidden from screen readers with `aria-hidden="true"`. If an icon has a meaning of its own, pass a label:

```html
<IconCartO role="img" aria-label="Cart" />
```

## Import on Demand

Named imports from `@vant/icons` are enough, no plugin is needed: bundlers that support ES modules drop the icons you do not import. `require('@vant/icons')` always loads all icons.

To use `<IconFire />` in templates without an import, enable the `icons` option of [@vant/auto-import-resolver](https://github.com/vant-ui/vant/tree/main/packages/vant-auto-import-resolver).

## Entry Points

| Import | Content | Format |
| --- | --- | --- |
| `@vant/icons` | All icon components, and the types `VantIcon`, `VantIconProps` and `IconName` | ESM, CommonJS |
| `@vant/icons/all` | Default export: an object with all icons by name, `{ 'cart-o': IconCartO, ... }` | ESM, CommonJS |
| `@vant/icons/names` | Icon names only: `basic`, `outline`, `filled` and `iconNames`; the default export is `{ basic, outline, filled }` | ESM, CommonJS |
| `@vant/icons/icons/cart-o` | A single icon component, `IconCartO` | ESM |
| `@vant/icons/svg/cart-o.svg` | A single SVG file | - |

`@vant/icons/all` contains every icon, so load it with a dynamic `import()`.

Except for `@vant/icons` itself, these entry points need a bundler that supports the `exports` field of `package.json`. webpack 4 does not.

## Find the Icons You Use

This command searches a project for icon names and prints a module that registers them:

```shell
npx @vant/icons src > src/icons.ts
```

```ts
// src/icons.ts
import { registerIcons } from 'vant';
import {
  IconCartO, // src/views/Home.vue:12
  IconPlus, // src/views/Cart.vue:30
} from '@vant/icons';

registerIcons({
  IconCartO,
  IconPlus,
});
```

Import the file once, in the entry of your app. The code is also valid JavaScript, so write it to `src/icons.js` if your project does not use TypeScript. You can pass several files and folders, the default is `src`. JavaScript, TypeScript, Vue and HTML files are searched.

Please review the result:

- Every string that equals an icon name is listed, including plain words such as `'delete'` or `'close'`. Remove the ones that are not icons.
- Names that are built at runtime, or that come from a server, cannot be found. Add them by hand.

## SVG Files

The source files are in the `svg` folder, one per icon, on a 1024 x 1024 grid. Use them outside of Vue, or in design tools:

```js
import cartUrl from '@vant/icons/svg/cart-o.svg';
```

An `<img>` or a CSS background cannot inherit the text color, so the icon is black there. Inline the file, or use it as a CSS `mask`, to give it another color.

## Contribution

See the [contribution guide](https://github.com/vant-ui/vant/blob/main/packages/vant-icons/contribution.zh-CN.md) (in Chinese) to add or change an icon.
