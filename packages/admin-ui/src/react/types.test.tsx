import { expectTypeOf, it } from "vitest";
import {
  Button,
  type ButtonProps,
  Dialog,
  MenuContent,
  MenuItem,
  Modal,
  Switch,
  Tabs,
} from "./index";

it("accepts the props of UI SDK's part, native attributes and the looks", () => {
  void (
    <Button variant="ghost" size="icon-sm" focusableWhenDisabled form="f" render={<a href="/" />} />
  );
  void (<Button className={(state) => (state.pending ? "busy" : undefined)} />);
  expectTypeOf<ButtonProps["variant"]>().toEqualTypeOf<
    "default" | "outline" | "secondary" | "ghost" | "destructive" | "link" | undefined
  >();
});

it("rejects unknown looks and wrong prop types", () => {
  // @ts-expect-error `loud` is not a variant.
  void (<Button variant="loud" />);
  // @ts-expect-error `huge` is not a size.
  void (<Button size="huge" />);
  // @ts-expect-error `disabled` is a boolean.
  void (<Button disabled="no" />);
});

it("keeps the types of UI SDK's parts, generic ones too", () => {
  void (<Switch size="sm" checked onCheckedChange={(on, { reason }) => void [on, reason]} />);
  void (
    <Tabs<"list" | "grid">
      onValueChange={(value) => expectTypeOf(value).toEqualTypeOf<"list" | "grid" | null>()}
    />
  );
  void (
    <MenuContent<{ id: string }>
      className={({ payload }) => {
        expectTypeOf(payload).toEqualTypeOf<{ id: string } | undefined>();
        return "";
      }}
    />
  );
});

it("rejects wrong props on every kind of part", () => {
  // @ts-expect-error `lg` is not a size.
  void (<Switch size="lg" />);
  // @ts-expect-error `other` is not one of the values.
  void (<Tabs<"list" | "grid"> value="other" />);
  // @ts-expect-error `disabled` is a boolean.
  void (<MenuItem disabled="no" />);
  // @ts-expect-error `middle` is not a side.
  void (<MenuContent side="middle" />);
  // @ts-expect-error `always` is not a mode.
  void (<Dialog modal="always" />);
});

it("gives a modal the props of the dialog and its content, and needs a title", () => {
  void (<Modal title="Rename" dismissible={false} className="sm:max-w-lg" footer="Done" />);
  // @ts-expect-error A modal has a title, for screen readers too.
  void (<Modal description="No title" />);
  // @ts-expect-error `closeButton` is a boolean.
  void (<Modal title="Rename" closeButton="no" />);
});
