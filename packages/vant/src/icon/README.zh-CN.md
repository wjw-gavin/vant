# Icon 图标

### 介绍

基于 SVG 的图标集，可以通过 Icon 组件使用，也可以在其他组件中通过 `icon` 属性引用。

### 引入

通过以下方式来全局注册组件，更多注册方式请参考[组件注册](#/zh-CN/advanced-usage#zu-jian-zhu-ce)。

```js
import { createApp } from 'vue';
import { Icon, AllIcons } from 'vant';

const app = createApp();
app.use(Icon);

// 注册所有内置图标，之后可以通过名称使用
app.use(AllIcons);
```

如果你使用了 `app.use(Vant)`，或是通过 CDN 引入 Vant，则不需要注册 `AllIcons`。如果只想打包用到的图标，请参考[按需引入图标](#/zh-CN/icon#an-xu-yin-ru-tu-biao)。

## 代码演示

### 基础用法

通过 `name` 属性来指定需要使用的图标，Vant 内置了一套图标库（见右侧示例），可以直接传入对应的名称来使用。

```html
<van-icon name="chat-o" />
```

### 使用图片 URL

你也可以直接在 `name` 属性中传入一个图片 URL 来作为图标。

```html
<van-icon name="https://fastly.jsdelivr.net/npm/@vant/assets/icon-demo.png" />
```

### 徽标提示

设置 `dot` 属性后，会在图标右上角展示一个小红点；设置 `badge` 属性后，会在图标右上角展示相应的徽标。

```html
<van-icon name="chat-o" dot />
<van-icon name="chat-o" badge="9" />
<van-icon name="chat-o" badge="99+" />
```

### 图标颜色

通过 `color` 属性来设置图标的颜色，默认与周围文字的颜色一致。

```html
<van-icon name="cart-o" color="#1989fa" />
<van-icon name="fire-o" color="#ee0a24" />
```

### 图标大小

通过 `size` 属性来设置图标的尺寸大小，可以指定任意 CSS 单位，默认与周围文字的字号一致。

```html
<!-- 不指定单位，默认使用 px -->
<van-icon name="chat-o" size="40" />
<!-- 指定使用 rem 单位 -->
<van-icon name="chat-o" size="3rem" />
```

### 跟随主题

图标的颜色和大小默认与周围文字的颜色和字号一致。当文字的样式发生变化时，图标会随之变化，比如使用 [ConfigProvider](#/zh-CN/config-provider) 切换深色模式、修改主题变量，或是使用你自己定义的 CSS 变量。

如果需要单独设置图标的颜色和大小，可以使用 `color` 和 `size` 属性，或是在 CSS 中设置 `color` 和 `font-size`，两种方式都支持 CSS 变量：

```html
<!-- 与文字的颜色和大小一致 -->
<p><van-icon name="info-o" /> 提示</p>

<!-- 使用主题变量 -->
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

其他组件内部的图标可以通过该组件的 CSS 变量来调整，比如 Cell 组件的 `--van-cell-icon-size`。

### 使用图标组件

每个内置图标都是 `@vant/icons` 中的一个组件，组件名为 `Icon` 加上大驼峰格式的图标名称，比如 `cart-o` 对应 `IconCartO`。

引入图标组件前，请先安装 `@vant/icons`：

```bash
# 通过 npm
npm i @vant/icons

# 通过 yarn
yarn add @vant/icons

# 通过 pnpm
pnpm add @vant/icons

# 通过 Bun
bun add @vant/icons
```

将图标组件传入 Icon 的 `name` 属性，或是其他组件的 `icon` 属性即可使用。图标组件不需要注册，并且只有引入的图标会被打包。

```html
<script setup>
  import { IconCartO, IconPlus } from '@vant/icons';
</script>

<template>
  <van-icon :name="IconCartO" badge="9" />
  <van-button :icon="IconPlus">新增</van-button>
</template>
```

图标组件也可以脱离 Icon 组件单独使用：

```html
<IconCartO size="20" color="#1989fa" />
```

此时图标会与文字的基线对齐，如果需要在一行文字中居中，请添加 `vertical-align: -0.125em` 样式。

> 在 Vant 组件的插槽中，请使用 `<van-icon :name="IconCartO" />`。NavBar、Field、Checkbox 等组件会通过 `van-icon` 类名来设置插槽中图标的颜色和大小。

### 按需引入图标

按需引入 Vant 组件时，打包工具无法从 `name="cart-o"` 得知你需要哪个图标，因此需要先注册图标名称。Vant 组件默认展示的图标不需要注册，比如 Popup 的关闭图标。

`app.use(AllIcons)` 会注册所有图标，JS 体积会增加约 43 KB（gzip 后）。通过 `registerIcons` 可以只注册一部分图标：

```js
import { registerIcons } from 'vant';
import { IconCartO, IconStar } from '@vant/icons';

// 注册后可以使用 `cart-o` 和 `star`
registerIcons({ IconCartO, IconStar });
```

如果无法提前确定图标名称，比如名称由服务端下发，可以将所有图标放在单独的 chunk 中加载，加载完成后，页面上已有的图标会自动展示出来。

```js
import { registerIcons } from 'vant';

import('@vant/icons/all').then((icons) => {
  registerIcons(icons.default);
});
```

> 使用服务端渲染时，请等待 `import()` 完成后再挂载应用，比如在 Nuxt 的异步插件中加载，否则服务端和浏览器渲染的内容会不一致。

> 对于已有的项目，可以通过 `npx @vant/icons src` 自动生成 `registerIcons` 代码，详见[减少图标体积](#/zh-CN/migrate-from-v4#jian-shao-tu-biao-ti-ji)。

### 自定义图标

`registerIcons` 也支持传入你自己的组件。使用新的名称会新增一个图标，使用内置图标的名称则会在所有 Vant 组件中替换该图标。

```js
import { registerIcons } from 'vant';
import MyLogo from './MyLogo.vue';
import MyClose from './MyClose.vue';

registerIcons({
  // <van-icon name="logo" />
  logo: MyLogo,
  // 替换内置的 `cross` 图标
  cross: MyClose,
});
```

如果不需要通过名称使用，可以直接将组件传入 `name` 属性，无须注册。其他 SVG 图标库的 Vue 组件也可以这样使用：

```html
<van-icon :name="MyLogo" size="32" />
```

组件的根节点应该是一个 `<svg>` 元素。图标的大小由 Vant 设置，添加 `fill="currentColor"` 后，图标颜色会跟随 `color` 属性变化。对于多色图标，请使用 `fill` 为其中的部分单独设置颜色，因为图标内部元素的 `color` 会被 Vant 覆盖。

```html
<!-- MyLogo.vue -->
<template>
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2L2 22h20z" />
  </svg>
</template>
```

> `app.use(AllIcons)` 和 `app.use(Vant)` 会保留你替换过的图标。如果多次调用 `registerIcons` 注册同一个名称，则以最后一次为准，因此请在注册 `@vant/icons/all` 之后再替换内置图标。图标注册后对整个页面生效，而不是只对某一个 app 生效。

> 注册的图标应该是无状态的组件，如上面的示例所示，因为页面上的其他 app 也会渲染它们，而这些 app 可能使用了另一份 Vue。在服务端，请在启动时注册一次图标，而不是在每个请求中注册，因为所有请求共享已注册的图标。

### 自定义字体图标

如果需要使用第三方 iconfont，可以引入对应的字体文件和 CSS 文件，并通过 `class-prefix` 属性指定类名前缀。此时 Vant 只会添加对应的类名，图标由字体的 CSS 绘制。

```css
/* 引入第三方或自定义的字体图标样式 */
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
<!-- 通过 class-prefix 指定类名为 my-icon -->
<van-icon class-prefix="my-icon" name="extra" />
```

### 无障碍

内置图标默认对屏幕阅读器隐藏。如果图标本身带有含义，请同时添加 `role="img"` 和 `aria-label`：

```html
<van-icon name="cart-o" role="img" aria-label="购物车" />
```

## API

### Props

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| name | 图标名称、图片链接或图标组件 | _string \| Component_ | - |
| dot | 是否显示图标右上角小红点 | _boolean_ | `false` |
| badge | 图标右上角徽标的内容 | _number \| string_ | - |
| badge-props | 自定义徽标的属性，传入的对象会被透传给 [Badge 组件的 props](#/zh-CN/badge#props) | _BadgeProps_ | - |
| color | 图标颜色 | _string_ | `inherit` |
| size | 图标大小，如 `20px` `2em`，默认单位为 `px` | _number \| string_ | `inherit` |
| class-prefix | 类名前缀，用于使用自定义字体图标 | _string_ | `van-icon` |
| tag | 根节点对应的 HTML 标签名 | _string_ | `i` |

### Events

| 事件名 | 说明           | 回调参数            |
| ------ | -------------- | ------------------- |
| click  | 点击图标时触发 | _event: MouseEvent_ |

### 方法

Vant 中导出了以下函数和插件，用于注册图标名称：

| 名称 | 说明 | 参数 | 返回值 |
| --- | --- | --- | --- |
| registerIcons | 注册图标，key 为图标名称，或是 `@vant/icons` 的导出名称，比如 `IconCartO` | `Record<string, Component>` | `void` |
| AllIcons | 用于注册所有内置图标的插件，通过 `app.use(AllIcons)` 使用 | - | - |

### 图标组件

`@vant/icons` 中的图标组件支持以下属性，其他属性和事件会被透传给 `<svg>` 元素。

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| size | 图标大小，如 `20px` `2em`，默认单位为 `px` | _number \| string_ | `1em` |
| color | 图标颜色 | _string_ | `currentColor` |

`<svg>` 元素默认对屏幕阅读器隐藏，传入 `aria-label`、`aria-labelledby` 或 `role` 后不再隐藏。

### 类型定义

组件导出以下类型定义：

```ts
import type { IconProps, IconValue } from 'vant';
```

`IconValue` 是 `name` 属性的类型，也是其他组件中图标属性和选项的类型，可以是图标名称、图片链接或组件。

`@vant/icons` 导出以下类型定义：

```ts
import type { IconName, VantIcon, VantIconProps } from '@vant/icons';
```
