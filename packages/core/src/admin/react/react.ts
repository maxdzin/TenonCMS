import { createContext, createElement, useContext, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import type { Mount, TenonContext } from "../index";

export type { FieldContext, TenonContext, Mount, PageContext } from "../index";

const Tenon = createContext<TenonContext | undefined>(undefined);

/**
 * The `tenon` of the context, in any component below {@link renderReact}.
 * On the admin bar it has only `locale` and `reload`.
 * @example const tenon = useTenon();
 */
export function useTenon(): TenonContext {
  const tenon = useContext(Tenon);
  if (!tenon) throw new Error("useTenon() needs a component that renderReact() renders.");
  return tenon;
}

/**
 * Turns a React component into a {@link Mount}.
 *
 * The context arrives as props. The component re-renders on every context change, e.g. a new route.
 * @example
 * // stats.ts, registered with clientRef('./stats.ts#mountStats')
 * export const mountStats = renderReact(Stats)
 *
 * // admin.tsx
 * export function Stats({ params, tenon }: PageContext) { … }
 */
export function renderReact<Ctx extends object>(Component: ComponentType<Ctx>): Mount<Ctx> {
  return (el, ctx) => {
    const root = createRoot(el);
    const render = (ctx: Ctx & { tenon?: TenonContext }) =>
      root.render(
        createElement(Tenon.Provider, { value: ctx.tenon }, createElement(Component, ctx)),
      );
    render(ctx);
    return {
      update: render,
      unmount: () => root.unmount(),
    };
  };
}
