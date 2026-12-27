import { createAgent } from "@ui-sdk/web/agent";
import type { Adapter, PartNode } from "../contract/adapter";

// The property that each event reports.
const STATE: Record<string, string> = {
  checkedchange: "checked",
  openchange: "open",
  pressedchange: "pressed",
  valuechange: "value",
};

type Child = PartNode | string;

// These elements wrap a native button, which gets the names and classes.
const WRAPPERS = new Set([
  "TabsTab",
  "MenuTrigger",
  "DialogTrigger",
  "DialogClose",
  "ToolbarButton",
  "AlertDialogClose",
  "ToastAction",
  "CollapsibleTrigger",
  "Toggle",
  "TooltipTrigger",
  "PopoverTrigger",
  "PopoverClose",
]);
const kebab = (name: string) =>
  name
    .replace("OTP", "Otp")
    .replace(/\B[A-Z]/g, "-$&")
    .toLowerCase();

/** The markup an author writes for a part. */
function toMarkup({ part, props, children }: PartNode): PartNode {
  if (!/^[A-Z]/.test(part)) return { part, props, children };

  const { key, render, size, variant, ...rest } = props;
  const own: Record<string, unknown> = { key };
  const native: Record<string, unknown> = {};
  if (size) native["data-size"] = size;
  if (variant) native["data-variant"] = variant;
  for (const [name, value] of Object.entries(rest))
    (/^(className|aria-|data-)/.test(name) ? native : own)[name] = value;

  const tag = `tenon-${kebab(part)}`;
  if (WRAPPERS.has(part)) {
    const button = { part: "button", props: { type: "button", ...native }, children };
    return { part: tag, props: own, children: [button] };
  }
  if (part === "ComboboxInput")
    return { part: tag, props: own, children: [{ part: "input", props: native, children }] };
  // A region copies its template for each toast.
  if (part === "ToastRegion")
    return {
      part: tag,
      props: { ...own, ...native },
      children: [{ part: "template", props: {}, children }],
    };
  if (render) {
    const inner = { part: render.part, props: { ...render.props, ...native }, children };
    return { part: tag, props: { ...own, "as-child": "" }, children: [inner] };
  }
  return { part: tag, props: { ...own, ...native }, children };
}

const written = new WeakMap<Node, PartNode>();
const current = new WeakMap<Element, Record<string, unknown>>();
const handlers = new WeakMap<Element, Record<string, (event: CustomEvent) => void>>();

/** Changes only what differs on the page, as an author does by hand. */
function patch(parent: Element | DocumentFragment, children: Child[]): void {
  // Some elements add an input of their own, which is not the author's to remove.
  const old = [...parent.childNodes].filter((node) => written.has(node) || node instanceof Text);
  const next = children.map((child, index): [Node, PartNode?] => {
    if (typeof child === "string") {
      const node = old[index]?.nodeType === Node.TEXT_NODE ? old[index] : new Text();
      if (node.textContent !== child) node.textContent = child;
      return [node];
    }
    const markup = toMarkup(child);
    const { key } = markup.props;
    const matches = (node?: Node) => {
      const before = node && written.get(node);
      return before?.part === markup.part && before.props.key === key;
    };
    const found = key ? old.find(matches) : [old[index]].find(matches);
    return [found ?? document.createElement(markup.part), markup];
  });

  for (const node of old) if (!next.some(([kept]) => kept === node)) node.remove();
  next.forEach(([node, markup], index) => {
    const place = () => {
      if (parent.childNodes[index] !== node) parent.insertBefore(node, parent.childNodes[index]);
    };
    if (markup) setProps(node as Element, markup.props);
    // A toast region adds a list of its own on the page, so it gets its template before. A wrapper warns without its
    // native element.
    const early = markup?.children.some(
      (child) => typeof child === "object" && /^(template|button|input)$/.test(child.part),
    );
    if (!early) place();
    if (!markup) return;
    written.set(node, markup);
    patch(node instanceof HTMLTemplateElement ? node.content : (node as Element), markup.children);
    place();
  });
}

function setProps(el: Element, props: Record<string, any>): void {
  const before = written.get(el)?.props ?? {};
  current.set(el, props);
  for (const [name, value] of Object.entries(props)) {
    if (name === "key" || value === before[name]) continue;
    if (name === "className") el.className = value;
    else if (name.startsWith("on")) listen(el, name.slice(2).toLowerCase(), value);
    else if (name.startsWith("default") || !(name in el))
      el.setAttribute(kebab(name), value === true ? "" : value);
    else Object.assign(el, { [name]: value });
  }
}

function listen(el: Element, type: string, handler: (value: unknown, details: object) => void) {
  const own = handlers.get(el) ?? {};
  if (!own[type]) el.addEventListener(type, (event) => own[type](event as CustomEvent));
  own[type] = (event) => {
    const { value } = event.detail;
    handler(value, { ...event.detail, cancel: () => event.preventDefault() });
    // An element keeps its own state. An owner that wants to hold it cancels every other value.
    const held = current.get(el)?.[STATE[type]];
    if (held !== undefined && held !== value) event.preventDefault();
  };
  handlers.set(el, own);
}

export const web: Adapter = {
  createAgent,
  wrapsNative: true,
  settle: () => new Promise((resolve) => setTimeout(resolve, 40)),
  async render(el, tree) {
    patch(el, [tree]);
    return {
      update: async (next) => patch(el, [next]),
      unmount: () => el.replaceChildren(),
    };
  },
};
