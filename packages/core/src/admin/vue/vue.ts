import {
  createApp,
  h,
  inject,
  reactive,
  shallowReactive,
  Suspense,
  type Component,
  type InjectionKey,
} from "vue";
import type { Mount, TenonContext } from "../index";

export type { FieldContext, TenonContext, Mount, PageContext } from "../index";

const tenonKey: InjectionKey<TenonContext> = Symbol("tenon");

/**
 * The `tenon` of the context, in any component below {@link renderVue}. Its `locale` stays current.
 * On the admin bar it has only `locale` and `reload`.
 * @example const tenon = useTenon();
 */
export function useTenon(): TenonContext {
  const tenon = inject(tenonKey, undefined);
  if (!tenon) throw new Error("useTenon() needs a component that renderVue() renders.");
  return tenon;
}

/**
 * Turns a Vue component into a {@link Mount}.
 *
 * The context arrives as props and stays reactive: watch `params.id` to refetch on route changes.
 * The component runs in its own Vue app inside `<Suspense>`, so top-level `await` works.
 * @example
 * // stats.ts, registered with clientRef('./stats.ts#mountStats')
 * export const mountStats = renderVue(Stats)
 *
 * // Stats.vue
 * const props = defineProps<PageContext>()
 */
export function renderVue<Ctx extends object>(component: Component): Mount<Ctx> {
  return (el, ctx) => {
    const props = reactive({ ...ctx });
    const app = createApp({ render: () => h(Suspense, null, () => h(component, props)) });
    // One object for the life of the app, because `inject` runs once.
    const tenon = shallowReactive({ ...tenonOf(ctx) });
    app.provide(tenonKey, tenon as TenonContext).mount(el);
    return {
      update: (ctx) => {
        Object.assign(props, ctx);
        Object.assign(tenon, tenonOf(ctx));
      },
      unmount: () => app.unmount(),
    };
  };
}

const tenonOf = (ctx: { tenon?: Partial<TenonContext> }) => ctx.tenon;
