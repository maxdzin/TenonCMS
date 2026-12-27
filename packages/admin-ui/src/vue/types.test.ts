import { h } from "vue";
import { expectTypeOf, it } from "vitest";
import type { ConfirmQuestion, ToastFn } from "../../../core/src/admin/index.d.ts";
import {
  Button,
  createConfirm,
  createToaster,
  Dialog,
  MenuContent,
  MenuItem,
  Modal,
  Switch,
  Tabs,
} from "./index";

type Props = InstanceType<typeof Button>["$props"];

it("accepts the props of UI SDK's part, native attributes and the looks", () => {
  expectTypeOf<Props>().toExtend<{
    variant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link";
    disabled?: boolean;
    pendingAnnouncement?: string;
    formaction?: string;
  }>();
  h(Button, { variant: "ghost", size: "icon-sm", focusableWhenDisabled: true, form: "f" });
});

it("rejects unknown looks and wrong prop types", () => {
  // @ts-expect-error `loud` is not a variant.
  const variant: Props = { variant: "loud" };
  // @ts-expect-error `huge` is not a size.
  const size: Props = { size: "huge" };
  // @ts-expect-error `disabled` is a boolean.
  const disabled: Props = { disabled: "no" };
  void [variant, size, disabled];
});

it("keeps the types of UI SDK's parts, generic ones too", () => {
  type SwitchProps = InstanceType<typeof Switch>["$props"];
  expectTypeOf<SwitchProps["size"]>().toEqualTypeOf<"default" | "sm" | undefined>();
  h(Switch, { size: "sm", checked: true, onCheckedChange: (on, { reason }) => void [on, reason] });

  type View = "list" | "grid";
  type TabsProps = InstanceType<typeof Tabs<View>>["$props"];
  expectTypeOf<TabsProps["value"]>().toEqualTypeOf<View | null | undefined>();

  type Content = InstanceType<typeof MenuContent<{ id: string }>>["$slots"]["default"];
  expectTypeOf<Parameters<NonNullable<Content>>[0]["state"]["payload"]>().toEqualTypeOf<
    { id: string } | undefined
  >();
});

it("rejects wrong props on every kind of part", () => {
  // @ts-expect-error `lg` is not a size.
  const size: InstanceType<typeof Switch>["$props"] = { size: "lg" };
  // @ts-expect-error `other` is not one of the values.
  const value: InstanceType<typeof Tabs<"list" | "grid">>["$props"] = { value: "other" };
  // @ts-expect-error `disabled` is a boolean.
  const item: InstanceType<typeof MenuItem>["$props"] = { disabled: "no" };
  // @ts-expect-error `middle` is not a side.
  const content: InstanceType<typeof MenuContent>["$props"] = { side: "middle" };
  // @ts-expect-error `always` is not a mode.
  const modal: InstanceType<typeof Dialog>["$props"] = { modal: "always" };
  void [size, value, item, content, modal];
});

it("gives a modal the props of the dialog and its content, and needs a title", () => {
  h(Modal, { title: "Rename", dismissible: false, class: "sm:max-w-lg" });
  // @ts-expect-error A modal has a title, for screen readers too.
  const title: InstanceType<typeof Modal>["$props"] = { description: "No title" };
  // @ts-expect-error `closeButton` is a boolean.
  const close: InstanceType<typeof Modal>["$props"] = { title: "Rename", closeButton: "no" };
  void [title, close];
});

it("fits what `ctx.tenon` promises extensions", () => {
  expectTypeOf(createToaster<string>()).toExtend<ToastFn>();
  expectTypeOf(createConfirm<ConfirmQuestion>()).toExtend<
    (question: ConfirmQuestion) => Promise<boolean>
  >();
});
