import { renderToString } from 'vue/server-renderer';
import { IconCartO } from '@vant/icons';
import { Icon, registerIcons } from '..';
import { Tag } from '../../tag';

// Do not import `../../../test` here: it registers all icons.

test('should draw registered and built-in icons on the server', async () => {
  registerIcons({ IconCartO });
  const html = await renderToString(
    <div>
      <Icon name="cart-o" />
      <Tag closeable />
    </div>,
  );
  expect(html).toMatch(
    /van-icon-cart-o"[^>]*>(<!--\[-->)?<svg [^>]*><path d="M/i,
  );
  expect(html).toMatch(
    /van-icon-cross [^>]*>(<!--\[-->)?<svg [^>]*><path d="M/i,
  );
});

// Checked here because jsdom drops `color: inherit`
test('should protect the color prop of icon components from global styles', async () => {
  // `* { color: #333 }` also matches the path, an inline style wins over it
  expect(await renderToString(<IconCartO color="red" />)).toMatch(
    /<svg [^>]*style="color:red;"[^>]*><path [^>]*style="color:inherit"/,
  );
  expect(await renderToString(<IconCartO />)).not.toContain('color:');
});
