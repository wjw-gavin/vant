import { defineComponent, type ExtractPropTypes, type InjectionKey } from 'vue';
import {
  iconProp,
  makeIconProp,
  makeStringProp,
  makeNumericProp,
  createNamespace,
} from '../utils';
import { useChildren } from '@vant/use';

const [name, bem] = createNamespace('steps');

export type StepsDirection = 'horizontal' | 'vertical';

export const stepsProps = {
  active: makeNumericProp(0),
  direction: makeStringProp<StepsDirection>('horizontal'),
  activeIcon: makeIconProp('checked'),
  iconPrefix: String,
  finishIcon: iconProp,
  activeColor: String,
  inactiveIcon: iconProp,
  inactiveColor: String,
};

export type StepsProps = ExtractPropTypes<typeof stepsProps>;

export type StepsProvide = {
  props: StepsProps;
  onClickStep: (index: number) => void;
};

export const STEPS_KEY: InjectionKey<StepsProvide> = Symbol(name);

export default defineComponent({
  name,

  props: stepsProps,

  emits: ['clickStep'],

  setup(props, { emit, slots }) {
    const { linkChildren } = useChildren(STEPS_KEY);

    const onClickStep = (index: number) => emit('clickStep', index);

    linkChildren({
      props,
      onClickStep,
    });

    return () => (
      <div class={bem([props.direction])}>
        <div class={bem('items')}>{slots.default?.()}</div>
      </div>
    );
  },
});
