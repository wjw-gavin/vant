import { VantResolver } from '../../../../vant-auto-import-resolver/src';

test('should only resolve icon components when the icons option is enabled', () => {
  const icon = { name: 'IconFire', from: '@vant/icons' };
  expect(VantResolver({ icons: true }).resolve('IconFire')).toEqual(icon);
  expect(VantResolver({ icons: true }).resolve('Iconic')).toBeUndefined();
  expect(VantResolver().resolve('IconFire')).toBeUndefined();
  expect(
    VantResolver({ icons: true, exclude: ['IconFire'] }).resolve('IconFire'),
  ).toBeUndefined();
});
