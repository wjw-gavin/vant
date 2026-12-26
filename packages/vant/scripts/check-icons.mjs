// Checks the built `es/` and `lib/`: an app only bundles the icons it uses, no
// icon font is left, and the icon styles and types hold. Run `pnpm build` first.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { rolldown } from 'rolldown';
import { rspack } from '@rsbuild/core';
import ts from 'typescript';

const MAX_ICON_GZIP = 700;

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL('..', import.meta.url));
const svgDir = path.join(
  path.dirname(require.resolve('@vant/icons/package.json')),
  'svg',
);

const nameByPath = new Map(
  fs.readdirSync(svgDir).map((file) => {
    const svg = fs.readFileSync(path.join(svgDir, file), 'utf8');
    return [svg.match(/ d="([^"]+)"/)[1], path.basename(file, '.svg')];
  }),
);
const allIcons = [...nameByPath.values()];

// Compares whole string literals: the path of `circle` is also a part of the
// path of `more-o`.
const findIcons = (code) => {
  const literals = code.match(/(?<=["'`])m[^"'`]+/gi) || [];
  return [...new Set(literals.map((text) => nameByPath.get(text)))].filter(
    Boolean,
  );
};

const formatList = (names) =>
  names.length > 12
    ? `${names.slice(0, 12).join(', ')} and ${names.length - 12} more`
    : names.join(', ');

const assertIcons = (where, code, expected) => {
  const actual = findIcons(code);
  const extra = actual.filter((name) => !expected.includes(name));
  const missing = expected.filter((name) => !actual.includes(name));

  if (extra.length || missing.length) {
    throw new Error(
      [
        `${where}: expected ${expected.length} icons, found ${actual.length}`,
        extra.length && `unexpected: ${formatList(extra)}`,
        missing.length && `missing: ${formatList(missing)}`,
      ]
        .filter(Boolean)
        .join('\n'),
    );
  }
};

// `vant` resolves through its package.json, as in an app
const resolve = {
  alias: { vant: root },
  modules: ['node_modules', path.join(root, 'node_modules')],
};

const runRolldown = async (inputOptions, outputOptions) => {
  const bundle = await rolldown({
    resolve,
    external: ['vue'],
    transform: { define: { 'process.env.NODE_ENV': '"production"' } },
    ...inputOptions,
  });
  const { output } = await bundle.generate({ minify: true, ...outputOptions });
  await bundle.close();
  return output;
};

// Each bundler returns the code that loads with the entry, and all code.
const bundlers = {
  async rolldown(input) {
    const output = await runRolldown({ input });
    const chunks = output.filter((item) => item.type === 'chunk');
    const initial = new Set(chunks.filter((chunk) => chunk.isEntry));
    // the set grows while it is iterated
    for (const { imports } of initial) {
      chunks
        .filter((chunk) => imports.includes(chunk.fileName))
        .forEach((chunk) => initial.add(chunk));
    }

    const join = (list) => list.map((chunk) => chunk.code).join('\n');
    return { initial: join([...initial]), all: join(chunks) };
  },

  async rspack(entry) {
    const outDir = `${entry}.rspack`;
    const compiler = rspack({
      mode: 'production',
      entry,
      resolve,
      output: { path: outDir },
      externals: { vue: 'Vue' },
      performance: false,
    });
    const stats = await promisify(compiler.run.bind(compiler))();
    await promisify(compiler.close.bind(compiler))();

    if (stats.hasErrors()) {
      throw new Error(stats.toString({ all: false, errors: true }));
    }

    const { entrypoints } = stats.toJson({ all: false, entrypoints: true });
    const join = (files) =>
      files
        .map((file) => fs.readFileSync(path.join(outDir, file), 'utf8'))
        .join('\n');
    return {
      initial: join(entrypoints.main.assets.map((asset) => asset.name)),
      all: join(fs.readdirSync(outDir)),
    };
  },
};

const arrows = ['arrow', 'arrow-down', 'arrow-left', 'arrow-up'];
const routeA = 'add aim alipay audio bag bars bell bill bulb-o brush-o';
const routeB = 'card cart chat clock coupon eye fire gem gift hot';

const toExportName = (name) =>
  `Icon-${name}`.replace(/-(\w)/g, (_, char) => char.toUpperCase());

const useIcons = (names) => {
  const list = names.split(' ').map(toExportName).join(', ');
  return `import { ${list} } from '@vant/icons'; console.log(${list});`;
};

// `initial` defaults to `all`
const cases = [
  {
    name: 'Button',
    code: `import { Button } from 'vant'; console.log(Button);`,
    all: [],
  },
  {
    name: 'Icon',
    code: `import { Icon } from 'vant'; console.log(Icon);`,
    all: [],
  },
  {
    name: 'Popup',
    code: `import { Popup } from 'vant'; console.log(Popup);`,
    all: ['cross'],
  },
  {
    name: 'Cell',
    code: `import { Cell } from 'vant'; console.log(Cell);`,
    all: arrows,
  },
  {
    name: 'showToast',
    code: `import { showToast } from 'vant'; showToast('text');`,
    all: ['cross', 'fail', 'success'],
  },
  {
    name: 'a single icon',
    code: useIcons('cart-o'),
    all: ['cart-o'],
    maxGzip: MAX_ICON_GZIP,
  },
  {
    name: 'Button + AllIcons',
    code: `import { Button, AllIcons } from 'vant'; console.log(Button, AllIcons);`,
    all: allIcons,
  },
  {
    name: 'Cell + lazy @vant/icons/all',
    code: `import { Cell, registerIcons } from 'vant';
console.log(Cell);
import('@vant/icons/all').then((m) => registerIcons(m.default));`,
    initial: arrows,
    all: allIcons,
  },
  {
    name: 'three routes with 1, 10 and 10 icons',
    code: `${useIcons('plus')} import('./route-a.mjs'); import('./route-b.mjs');`,
    initial: ['plus'],
    all: ['plus', ...routeA.split(' '), ...routeB.split(' ')],
  },
];

let failed = 0;

const check = async (label, run) => {
  try {
    const detail = await run();
    console.log(`ok    ${label}${detail ? `: ${detail}` : ''}`);
  } catch (error) {
    failed++;
    console.error(
      `FAIL  ${label}\n${error.message.trim().replace(/^/gm, '      ')}`,
    );
  }
};

const checkBundles = async (appDir) => {
  fs.writeFileSync(path.join(appDir, 'route-a.mjs'), useIcons(routeA));
  fs.writeFileSync(path.join(appDir, 'route-b.mjs'), useIcons(routeB));

  for (const [index, item] of cases.entries()) {
    const { name, code, all, initial = all, maxGzip } = item;
    const entry = path.join(appDir, `case-${index}.mjs`);
    fs.writeFileSync(entry, code);

    for (const [bundler, bundle] of Object.entries(bundlers)) {
      await check(`${bundler}, ${name}`, async () => {
        const result = await bundle(entry);
        assertIcons('entry', result.initial, initial);
        assertIcons('whole build', result.all, all);

        const gzip = gzipSync(result.initial).length;
        if (gzip > maxGzip) {
          throw new Error(`${gzip} B gzip, the limit is ${maxGzip} B`);
        }
        const lazy = all.length - initial.length;
        return `icons ${initial.length}${lazy ? ` + ${lazy} lazy` : ''}, entry ${gzip} B gzip`;
      });
    }
  }
};

const checkNoFont = (dir) => {
  const files = fs
    .readdirSync(path.join(root, dir), { recursive: true, withFileTypes: true })
    .filter((item) => item.isFile())
    .map((item) => path.join(item.parentPath ?? item.path, item.name));

  const matches = files.flatMap((file) => {
    const found = fs
      .readFileSync(file, 'utf8')
      // word boundaries, because of `rowOffset`
      .match(/@font-face|\bwoff2?\b|alicdn/gi);
    return found
      ? `${path.relative(root, file)}: ${[...new Set(found)].join(', ')}`
      : [];
  });

  if (matches.length) {
    throw new Error(matches.join('\n'));
  }
  return `${files.length} files`;
};

// Runs code in a page that has loaded Vue
const runInPage = async (code, assert) => {
  const { window } = new JSDOM('<div id="app"></div>', {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });

  try {
    const vueFile = require.resolve('vue/dist/vue.global.prod.js');
    window.eval(fs.readFileSync(vueFile, 'utf8'));
    window.eval(code);
    await window.eval('Vue.nextTick()');
    assert(window.document);
  } finally {
    // also stops the timer of the toast
    window.close();
  }
};

const checkUmd = () =>
  runInPage(
    `${fs.readFileSync(path.join(root, 'lib/vant.min.js'), 'utf8')}
vant.showToast({ icon: 'like-o' });`,
    ({ body }) => {
      const svgPath = body.querySelector('.van-toast .van-icon-like-o path');
      if (nameByPath.get(svgPath?.getAttribute('d')) !== 'like-o') {
        throw new Error(
          `no svg of like-o in the page: ${body.innerHTML || '(empty)'}`,
        );
      }
    },
  );

// Tracking a registration only reads a property. Some apps tell their bundler
// that such reads have no side effects.
const checkLateRegistration = async (appDir) => {
  const input = path.join(appDir, 'late.mjs');
  fs.writeFileSync(
    input,
    `import { createApp, h } from 'vue';
import { Icon, registerIcons } from 'vant';
createApp(() => h(Icon, { name: 'logo' })).mount('#app');
registerIcons({ logo: () => h('svg') });`,
  );
  const [{ code }] = await runRolldown(
    { input, treeshake: { propertyReadSideEffects: false } },
    { format: 'iife', globals: { vue: 'Vue' } },
  );
  await runInPage(code, ({ body }) => {
    if (!body.querySelector('.van-icon-logo svg')) {
      throw new Error(`the icon does not show up: ${body.innerHTML}`);
    }
  });
};

const checkStyle = () => {
  const css = fs.readFileSync(path.join(root, 'lib/index.css'), 'utf8');
  const { document } = new JSDOM(`<style>${css}</style>
<div class="van-back-top__icon">
  <svg class="van-icon__svg" viewBox="0 0 1024 1024"><path /></svg>
  <svg class="van-icon__svg" viewBox="0 0 24 24" id="custom"></svg>
</div>
<div class="van-collapse-item__title">
  <i class="van-cell__right-icon"><svg class="van-icon__svg" id="collapsed"></svg></i>
</div>
<div class="van-collapse-item__title van-collapse-item__title--expanded">
  <i class="van-cell__right-icon"><svg class="van-icon__svg" id="expanded"></svg></i>
</div>
<div class="van-circle"><svg id="ring"></svg><svg id="bare"></svg></div>
<div class="van-circle">
  <svg></svg><i class="van-icon"><svg class="van-icon__svg" id="in-circle"></svg></i>
</div>`).window;

  const rules = [...document.styleSheets[0].cssRules].filter((rule) =>
    /van-icon__svg|van-circle/.test(rule.selectorText),
  );
  const assertStyle = (selector, name, expected, ruleSelector) => {
    const element = document.querySelector(selector);
    const rule = rules
      .filter(
        ({ selectorText, style }) =>
          element.matches(selectorText) && style.getPropertyValue(name),
      )
      .pop();
    const actual = rule?.style.getPropertyValue(name);
    if (actual !== expected) {
      throw new Error(`${name} of ${selector}: ${actual}, not ${expected}`);
    }
    if (ruleSelector && !ruleSelector.test(rule.selectorText)) {
      throw new Error(`${name} of ${selector} is set by ${rule.selectorText}`);
    }
  };

  // Global styles such as `* { color: #333 }` must not reach the svg. A class
  // alone would lose to `.page * { color: #333 }`.
  assertStyle('svg', 'color', 'inherit', /^svg\.van-icon__svg/);
  assertStyle('path', 'color', 'inherit', /^svg\.van-icon__svg/);
  assertStyle('svg', 'font-size', 'inherit', /^svg\.van-icon__svg/);
  assertStyle('svg', 'line-height', 'inherit', /^svg\.van-icon__svg/);
  assertStyle('svg', 'max-width', 'none');
  // the root is the event target, as it was with the icon font
  assertStyle('svg', 'pointer-events', 'none');
  // the bold stroke only fits the grid of the built-in icons
  assertStyle('svg', 'stroke-width', '32');
  assertStyle('#custom', 'stroke-width', undefined);
  if (
    !/@supports \(font: ?-apple-system-body\) ?\{[^}]*stroke-width/.test(css)
  ) {
    throw new Error('no stroke-width of the BackTop icon for Safari');
  }
  // Circle only stretches its ring, not the icons in its slot
  assertStyle('#ring', 'width', '100%');
  assertStyle('#bare', 'width', undefined);
  assertStyle('#in-circle', 'width', '1em');
  // the arrow of Collapse
  assertStyle('#collapsed', 'transform', 'rotate(90deg) translateZ(0)');
  assertStyle('#expanded', 'transform', 'rotate(-90deg)');
};

const checkTypes = () => {
  const { resolveModuleName, ModuleResolutionKind, sys } = ts;
  const missing = ['', '/all', '/names', '/icons/cart-o'].filter((entry) => {
    const { resolvedModule } = resolveModuleName(
      `@vant/icons${entry}`,
      path.join(root, 'index.ts'),
      { moduleResolution: ModuleResolutionKind.Node10 },
      sys,
    );
    return !resolvedModule?.resolvedFileName.endsWith('.d.ts');
  });
  if (missing.length) {
    throw new Error(`no types for @vant/icons${missing.join(', @vant/icons')}`);
  }
};

for (const file of ['es/index.mjs', 'lib/vant.min.js']) {
  if (!fs.existsSync(path.join(root, file))) {
    console.error(`${file} does not exist, run \`pnpm build\` first.`);
    process.exit(1);
  }
}

const appDir = fs.mkdtempSync(
  path.join(fs.realpathSync(os.tmpdir()), 'vant-check-icons-'),
);
try {
  await checkBundles(appDir);
  await check('rolldown, icon registered after the first render', () =>
    checkLateRegistration(appDir),
  );
} finally {
  fs.rmSync(appDir, { recursive: true, force: true });
}

await check('no icon font in es/', () => checkNoFont('es'));
await check('no icon font in lib/', () => checkNoFont('lib'));
await check(`lib/vant.min.js, showToast({ icon: 'like-o' })`, checkUmd);
await check('lib/index.css, styles of the svg', checkStyle);
await check('types of @vant/icons with `moduleResolution: node`', checkTypes);

if (failed) {
  console.error(`\n${failed} icon checks failed.`);
  process.exitCode = 1;
} else {
  console.log('\nAll icon checks passed.');
}
