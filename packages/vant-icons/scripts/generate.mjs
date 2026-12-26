// svg/*.svg + categories.json -> src/icons/*.ts, src/index.ts, src/all.ts, src/names.ts
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const svgDir = path.join(root, 'svg');
const srcDir = path.join(root, 'src');
const iconsDir = path.join(srcDir, 'icons');

const SVG_RE =
  /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 1024 1024" fill="currentColor"><path d="([MLHVCSQTAZ\d\s.,-]+)"\/><\/svg>\r?\n?$/i;

const exportName = (name) =>
  `Icon-${name}`.replace(/-([a-z])/g, (_, char) => char.toUpperCase());

const categories = JSON.parse(
  fs.readFileSync(path.join(root, 'categories.json'), 'utf8'),
);
const iconNames = Object.values(categories).flat();

const files = fs.readdirSync(svgDir).map((file) => path.basename(file, '.svg'));
const diff = [
  ...files.filter((name) => !iconNames.includes(name)),
  ...iconNames.filter((name) => !files.includes(name)),
];
if (diff.length) {
  throw new Error(`svg/ and categories.json do not match: ${diff.join(', ')}`);
}
const duplicates = iconNames.filter(
  (name, index) => iconNames.indexOf(name) !== index,
);
if (duplicates.length) {
  throw new Error(
    `categories.json contains duplicate names: ${duplicates.join(', ')}`,
  );
}
// `registerIcons` of vant turns `IconCartO` back into `cart-o`, digits and
// capitals would be ambiguous
const invalid = iconNames.filter((name) => !/^[a-z]+(-[a-z]+)*$/.test(name));
if (invalid.length) {
  throw new Error(
    `icon names must be lowercase words joined by hyphens: ${invalid.join(', ')}`,
  );
}

fs.rmSync(iconsDir, { recursive: true, force: true });
fs.mkdirSync(iconsDir, { recursive: true });

for (const name of iconNames) {
  const match = fs
    .readFileSync(path.join(svgDir, `${name}.svg`), 'utf8')
    .match(SVG_RE);
  if (!match) {
    throw new Error(
      `svg/${name}.svg must be exactly <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" fill="currentColor"><path d="..."/></svg>`,
    );
  }
  fs.writeFileSync(
    path.join(iconsDir, `${name}.ts`),
    `import { createIcon } from '../create-icon';

export const ${exportName(name)} = /*#__PURE__*/ createIcon(
  '${name}',
  '${match[1]}',
);
`,
  );
}

const sorted = [...iconNames].sort();

fs.writeFileSync(
  path.join(srcDir, 'index.ts'),
  `export type { VantIcon, VantIconProps } from './create-icon';
export type { IconName } from './names';
${sorted.map((name) => `export { ${exportName(name)} } from './icons/${name}';`).join('\n')}
`,
);

fs.writeFileSync(
  path.join(srcDir, 'all.ts'),
  `${sorted.map((name) => `import { ${exportName(name)} } from './icons/${name}';`).join('\n')}

export default {
${sorted.map((name) => `  ${/^[a-z]+$/.test(name) ? name : `'${name}'`}: ${exportName(name)},`).join('\n')}
};
`,
);

const names = Object.entries(categories).map(
  ([category, list]) =>
    `export const ${category} = ${JSON.stringify(list, null, 2)} as const;`,
);

fs.writeFileSync(
  path.join(srcDir, 'names.ts'),
  `${names.join('\n\n')}

export const iconNames = [...basic, ...outline, ...filled] as const;

export type IconName = (typeof iconNames)[number];

export default { basic, outline, filled } as unknown as Record<
  'basic' | 'outline' | 'filled',
  string[]
>;
`,
);
