## Changelog

## 4.0.0

The icon font is replaced by SVG components for Vue 3. The names and shapes of the icons are unchanged.

`@vant/icons` 4 is made for Vant 5. Vant 2 to 4 and Vant Weapp do not need this version, 3.x stays available for them.

### Breaking Changes

- remove the icon font and all Less files: `src/index.less`, `src/encode-woff2.less` and `src/common.less`
- remove the `van-icon-*` CSS classes, the `vant-icon` font family and the `--van-icon-font-family` CSS var
- move the lists of icon names from the default export of `@vant/icons` to `@vant/icons/names`, and remove the `name` field
- add `vue` 3 as a peer dependency
- only the entry points in the README can be imported, deep imports such as `@vant/icons/src/config` no longer work

```diff
- import icons from '@vant/icons';
+ import icons from '@vant/icons/names';

  icons.basic;
  icons.outline;
  icons.filled;
```

```diff
- @import '@vant/icons/src/index.less';
- <i class="van-icon van-icon-cart-o"></i>
+ import { IconCartO } from '@vant/icons';
+ <IconCartO />
```

### Features

- add a tree-shakable Vue component for every icon, such as `IconCartO` for `cart-o`, with `size` and `color` props
- add `@vant/icons/all`, an object with all icons by name
- add `@vant/icons/icons/<name>`, a single icon component
- add `@vant/icons/svg/<name>.svg`, the source file of an icon
- add `npx @vant/icons`, a command that finds the icon names in a project and prints the code to register them
- add types: `VantIcon`, `VantIconProps` and `IconName`
- add `arrow-double-left` and `arrow-double-right` icons

## 3.0.2

- compatible with the browser range of Vant 2

## 3.0.1

- add `--van-icon-font-family` CSS var

## 3.0.0

- rename the previous `records` icon to `records-o`
- rename the previous `contact` icon to `contact-o`
- rename the previous `discount` icon to `discount-o`
- rename the previous `completed` icon to `completed-o`
- rename the previous `description` icon to `description-o`
- rename the previous `cash-back-record` icon to `cash-back-record-o`
- add a filled `records` icon
- add a filled `contact` icon
- add a filled `discount` icon
- add a filled `completed` icon
- add a filled `description` icon
- add a filled `cash-back-record` icon
- add new `user` icon
- add new `notes` icon
- add new `newspaper` icon
- add new `list-switch` icon
- add new `list-switching` icon

## 2.0.1

- add woff format back to be compatible with some special webview

## 2.0.0

- no longer support woff/ttf format
- fix delete / delete-o icon

## 1.8.0

- add qq icon
- add weibo icon
- add link-o icon
- add miniprogram-o icon
- add wechat-moments icon

## 1.7.3

- complete https protocol

## 1.7.2

- add cash-o icon

## 1.7.1

- add guide-o icon
- config.js now is esmodule

## 1.7.0

- add shield-o icon
- fix invitation typo
- deprecate encode.less

## 1.6.0

- migrate all icons to iconfont.cn

## 1.5.3

- add config type definition

## 1.5.2

- update CDN URL

## 1.5.1

- add new wechat icon, rename old wechat icon to wechat-pay

## 1.5.0

- add sort icon
- add font icon
- add font-o icon
- add revoke icon
- add delete-o icon

## 1.4.0

- add encode-woff2.less

## 1.3.2

- fix incomplete after-sale icon
- fix incomplete cash-back-record icon

## 1.3.1

- add minus icon

## 1.3.0

- add share-o icon
- fix calendar-o typo

## 1.2.5

- add back-top icon

## 1.2.4

- add photo-fail icon

## 1.2.3

- fix enlarge icon align

## 1.2.2

- add enlarge icon

## 1.2.1

- update share icon

## 1.2.0

- fix medal、medal-o typo

## 1.1.14

- add down、wap-home-o icon

## 1.1.13

- fix gift-o、refund-o icon incomplete

## 1.1.12

- fix service-o icon incomplete

## 1.1.11

- add smile、music、thumb-circle、phone-circle icon

## 1.1.10

- add warning、good-job、good-job-o icon

## 1.1.9

- update checked、comment、comment-o icon

## 1.1.8

- update location-o icon

## 1.1.7

- fix new incomplete display
- fix question incomplete display

## 1.1.6

- update new icon & hot icon

## 1.1.5

- update share icon & edit icon

## 1.1.4

- update shop icons

## 1.1.3

- fix missing new icon

## 1.1.2

- optimize icon round corders

## 1.0.9

- add weapp-nav icon

## 1.0.8

- add more icons
- fix icon round lines
- fix align of comment icon

## 1.0.7

- add new-o icon

## 1.0.6

- add cart-circle icon
