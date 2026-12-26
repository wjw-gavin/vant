import { readdirSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { defineComponent, h, nextTick } from 'vue';
import * as allIcons from '@vant/icons';
import AddressEditDetail from '../../address-edit/AddressEditDetail';
import { DropdownMenu } from '../../dropdown-menu';
import { DropdownItem } from '../../dropdown-item';
import { ActionSheet } from '../../action-sheet';
import { BackTop } from '../../back-top';
import { Calendar } from '../../calendar';
import { Cascader } from '../../cascader';
import { Cell } from '../../cell';
import { Checkbox } from '../../checkbox';
import { ContactCard } from '../../contact-card';
import { ContactList } from '../../contact-list';
import { AddressList } from '../../address-list';
import { Field } from '../../field';
import { Image } from '../../image';
import { ImagePreview } from '../../image-preview';
import { NavBar } from '../../nav-bar';
import { NoticeBar } from '../../notice-bar';
import { Popup } from '../../popup';
import { Radio } from '../../radio';
import { Rate } from '../../rate';
import { Search } from '../../search';
import { ShareSheet } from '../../share-sheet';
import { SkeletonImage } from '../../skeleton-image';
import { Step } from '../../step';
import { Steps } from '../../steps';
import { Tag } from '../../tag';
import { Toast } from '../../toast';
import { TreeSelect } from '../../tree-select';
import { Uploader } from '../../uploader';

import '../../../test/dom';

// Do not import `../../../test` here: it registers all icons.

const dropdownOptions = [{ text: 'a', value: 1 }];

// The key starts with the name of the file that imports the icons.
const cases: Record<string, [any, string[], (() => void)?]> = {
  Popup: [() => <Popup show closeable teleport={null as any} />, ['cross']],
  ActionSheet: [() => <ActionSheet show title="t" />, ['cross']],
  Cascader: [
    () => (
      <Cascader
        title="t"
        modelValue="1"
        options={[{ text: 'a', value: '1' }]}
      />
    ),
    ['cross', 'success'],
  ],
  ImagePreview: [
    () => <ImagePreview show closeable images={['a.png']} />,
    ['clear'],
  ],
  Field: [
    () => <Field modelValue="1" clearable clearTrigger="always" />,
    ['clear'],
  ],
  'Image (loading)': [() => <Image src="x.png" />, ['photo']],
  Rate: [
    () => <Rate modelValue={1.5} allowHalf readonly />,
    ['star', 'star-o'],
  ],
  Search: [() => <Search modelValue="" />, ['search']],
  Step: [
    () => (
      <Steps active={1}>
        <Step />
        <Step />
      </Steps>
    ),
    ['checked'],
  ],
  TreeSelect: [
    () => (
      <TreeSelect
        activeId={1}
        mainActiveIndex={0}
        items={[{ text: 'a', children: [{ text: 'b', id: 1 }] }]}
      />
    ),
    ['success'],
  ],
  Uploader: [() => <Uploader />, ['photograph']],
  UploaderPreviewItem: [
    () => (
      <Uploader
        modelValue={[
          { file: { name: 'a.txt' } as File },
          { url: 'b.png', status: 'failed' },
        ]}
      />
    ),
    ['cross', 'description', 'close'],
  ],
  AddressEditDetail: [
    () => (
      <AddressEditDetail
        show
        rows={1}
        value=""
        focused
        maxlength={1}
        searchResult={[{ name: 'a', address: 'b' }]}
        showSearchResult
      />
    ),
    ['location-o'],
  ],
  DropdownItem: [
    () => (
      <DropdownMenu>
        <DropdownItem modelValue={1} options={dropdownOptions} />
      </DropdownMenu>
    ),
    ['success'],
    () =>
      document.querySelector<HTMLElement>('.van-dropdown-menu__item')!.click(),
  ],
  'Image (error)': [
    () => <Image src="x.png" />,
    ['photo-fail'],
    () => document.querySelector('img')!.dispatchEvent(new Event('error')),
  ],
  AddressListItem: [
    () => <AddressList list={[{ id: 1, name: 'a', tel: '1', address: 'b' }]} />,
    ['edit'],
  ],
  CalendarHeader: [
    () => <Calendar poppable={false} show switchMode="year-month" />,
    ['arrow', 'arrow-left', 'arrow-double-left', 'arrow-double-right'],
  ],
  Cell: [
    () => [
      <Cell isLink />,
      <Cell isLink arrowDirection="up" />,
      <Cell isLink arrowDirection="down" />,
      <Cell isLink arrowDirection="left" />,
    ],
    ['arrow', 'arrow-up', 'arrow-down', 'arrow-left'],
  ],
  'Checker (Checkbox)': [
    () => [<Checkbox modelValue />, <Checkbox modelValue indeterminate />],
    ['success', 'minus'],
  ],
  'Checker (Radio)': [() => <Radio modelValue="1" name="1" />, ['success']],
  ContactCard: [
    () => [<ContactCard type="edit" />, <ContactCard type="add" />],
    ['contact', 'add-square'],
  ],
  ContactList: [
    () => <ContactList list={[{ id: 1, name: 'a', tel: '1' }]} />,
    ['edit'],
  ],
  NavBar: [() => <NavBar leftArrow />, ['arrow-left']],
  NoticeBar: [
    () => [<NoticeBar mode="closeable" />, <NoticeBar mode="link" />],
    ['cross', 'arrow'],
  ],
  ShareSheet: [
    () => (
      <ShareSheet
        show
        options={[
          'qq',
          'link',
          'weibo',
          'qrcode',
          'poster',
          'wechat',
          'weapp-qrcode',
          'wechat-moments',
        ].map((icon) => ({ name: icon, icon }))}
      />
    ),
    [
      'qq',
      'link-o',
      'weibo',
      'qr',
      'photo-o',
      'wechat',
      'miniprogram-o',
      'wechat-moments',
    ],
  ],
  SkeletonImage: [() => <SkeletonImage />, ['photo']],
  Tag: [() => <Tag closeable />, ['cross']],
  Toast: [
    () => [<Toast show type="success" />, <Toast show type="fail" />],
    ['success', 'fail'],
  ],
  BackTop: [() => <BackTop teleport={null as any} />, ['back-top']],
};

// The cases query the whole document
enableAutoUnmount(afterEach);

for (const [name, [render, icons, act]] of Object.entries(cases)) {
  test(`${name} should render its own icons without registration`, async () => {
    const error = rs.spyOn(console, 'error').mockImplementation(() => {});
    mount(defineComponent({ render: () => h('div', render()) }), {
      attachTo: document.body,
      global: { stubs: { teleport: true } },
    });
    await nextTick();
    act?.();
    await new Promise((resolve) => setTimeout(resolve, 20));
    for (const icon of icons) {
      const roots = Array.from(document.querySelectorAll(`.van-icon-${icon}`));
      expect([
        icon,
        roots.length > 0,
        roots.every((r) => r.querySelector('svg path')),
      ]).toEqual([icon, true, true]);
    }
    expect(error).not.toHaveBeenCalled();
  });
}

test('should have a case for every icon that a component imports', () => {
  const covered: Record<string, string[]> = {};
  Object.entries(cases).forEach(([name, [, icons]]) => {
    const file = name.split(' ')[0];
    covered[file] = [...new Set([...(covered[file] || []), ...icons])].sort();
  });

  const imported: Record<string, string[]> = {};
  (readdirSync('src', { recursive: true }) as string[])
    .filter((file) => file.endsWith('.tsx') && !/demo|test/.test(file))
    .forEach((file) => {
      const ids = readFileSync(`src/${file}`, 'utf8')
        .match(/import \{([^}]*)\} from '@vant\/icons'/)?.[1]
        .match(/Icon[A-Z]\w+/g);
      if (ids) {
        imported[basename(file, '.tsx')] = ids
          .map((id) => allIcons[id as keyof typeof allIcons].iconName)
          .sort();
      }
    });

  expect(covered).toEqual(imported);
});
