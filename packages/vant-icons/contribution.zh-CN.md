# 图标贡献指南

## 图标源文件

从 4.0 版本开始，Vant 图标库不再使用 iconfont.cn 和字体文件，仓库中的文件就是图标的唯一来源：

- `svg/<图标名称>.svg`：图标的 SVG 文件，每个图标一个文件。
- `categories.json`：图标的分类。文档站点按照该文件中的顺序展示图标。

图标组件、名称列表和类型定义都由 `scripts/generate.mjs` 根据以上文件生成。除 `src/create-icon.ts` 以外，`src` 目录下的文件都是自动生成的，不需要修改，也不会提交到仓库中。

仓库中还保留了一份 Sketch 设计稿 `assets/icons.sketch`，用于绘制图标，不参与构建。

## 更新流程

新增/更新图标的标准流程如下：

### 1. 绘制图标

在 Sketch 中绘制所需的图标，并更新到 `assets/icons.sketch` 文件中。

绘制图标，请遵循以下图标规范：

- 建议采用 `18x18` 规格绘制图标，图标的四周留出 `1px` 空隙，绘制完成后放大至 `1024x1024`。
- 绘制线框风格图标时，线条的标准宽度为 `1px`（放大后约为 `57px`）。
- 图标只能有一种颜色。导出之前，需要将描边和文字转换为轮廓，并将所有图形合并为一个路径。

### 2. 添加 SVG 文件

从 Sketch 中导出图标对应的 SVG 文件，保存为 `svg/<图标名称>.svg`，并整理为以下格式：

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" fill="currentColor"><path d="..."/></svg>
```

文件内容必须与该格式完全一致，只有 `d` 属性的内容不同：`viewBox` 固定为 `0 0 1024 1024`，只包含一个 `path`，不包含 `transform`、`fill-rule`、`stroke` 等其他属性。

> 图标使用默认的 `nonzero` 规则填充。如果导出的文件带有 `fill-rule="evenodd"`，删除该属性后镂空的部分可能会被填满，此时需要反转内部路径的方向。

图标名称请遵循以下规范：

- 只使用小写英文字母，多个单词之间用 `-` 连接，比如 `arrow-left`。不要使用数字，否则构建时会报错。
- 线框风格图标如果有对应的实底风格图标，需要为名称添加 `-o` 后缀，比如 `star-o` 和 `star` 为一组对应的图标。

组件名称由图标名称转换而来，比如 `arrow-left` 对应的组件为 `IconArrowLeft`。

### 3. 更新 categories.json

如果是新增图标，需要将图标名称添加到 `categories.json` 的其中一个分类中：

- `basic`：基础图标，比如箭头、加号。
- `outline`：线框风格图标。
- `filled`：实底风格图标。

如果只是更新已有图标的图形，可以跳过这一步。

### 4. 检查图标

在 `packages/vant-icons` 目录下执行构建命令：

```shell
pnpm build
```

如果 SVG 文件的格式不正确，或 `svg` 目录与 `categories.json` 不一致，构建会失败，并提示对应的图标名称。

构建成功后，在仓库根目录下执行 `pnpm dev`，即可在 Icon 组件的示例中查看图标的效果。

最后，在 `CHANGELOG.md` 中添加更新记录，并提交 Pull Request。

### 5. 发布图标库

> 此步骤由 Vant 维护者完成。

执行 `pnpm run release` 命令，发布 `@vant/icons` 到 npm。

发布完成后，在对应仓库中进行升级，即可使用新图标。
