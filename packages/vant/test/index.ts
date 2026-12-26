import { createSSRApp } from 'vue';
import { renderToString } from 'vue/server-renderer';
import './plugin';
import Locale from '../src/locale';
import { AllIcons } from '../src/all-icons';
import enUS from '../src/locale/lang/en-US';
// @ts-expect-error
import toDiffableHtml from 'diffable-html';

Locale.use('en-US', enUS);
AllIcons.install();

expect.addSnapshotSerializer({
  serialize(val) {
    return toDiffableHtml(val).trim();
  },
  test(val) {
    return (
      typeof val === 'string' &&
      (val.includes('<div') || val.includes('<span') || val.includes('<button'))
    );
  },
});

const iconSvgRE = /<svg[^>]*van-icon__svg[^>]*>[^]*?<\/svg>/g;

// The root class already identifies the icon, the path data is only noise.
// `src/icon/test/builtin.spec.tsx` checks that the icons are rendered.
// The serializer added last runs first, and passes the rest on to the others.
expect.addSnapshotSerializer({
  serialize: (val, config, indentation, depth, refs, printer) =>
    printer(val.replace(iconSvgRE, ''), config, indentation, depth, refs),
  test: (val) => typeof val === 'string' && val.search(iconSvgRE) >= 0,
});

// promisify setTimeout
export function later(delay = 0): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, delay);
  });
}

export const renderComponentToString = async (
  ...args: Parameters<typeof createSSRApp>
) => {
  const app = createSSRApp(...args);
  const html = await renderToString(app);
  return html;
};

export * from './dom';
export * from './event';
export { mount } from '@vue/test-utils';
