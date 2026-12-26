import * as icons from '@vant/icons';
import { registerMissingIcons } from '../icon/registry';

/** Makes every built-in icon available by name. */
export const AllIcons = {
  install: () => registerMissingIcons(icons),
};

export default AllIcons;
