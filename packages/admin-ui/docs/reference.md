# UI kit reference

Import components from `tenoncms/admin/ui/vue` or `tenoncms/admin/ui/react`. Both have the same names. For custom elements, see [Elements](#elements).

Components come as **parts** that you put together, like `Menu`, `MenuTrigger` and `MenuContent`. They are the parts of [UI SDK](https://ui-sdk.dev) 0.1.0-beta.26 with the look of the admin, so its props and events work unchanged. This page lists the ones you need most. The types list all of them, and UI SDK describes them:

- Vue: `https://ui-sdk.dev/docs/vue/components/<name>.md`
- React: `https://ui-sdk.dev/docs/react/components/<name>.md`
- Elements: `https://ui-sdk.dev/docs/web-components/components/<name>.md`

`<name>` is the component in kebab case, like `alert-dialog` or `number-input`. These pages describe the newest version. If they and the types differ, the types are right. Some components are Tenon's own: cards, items, tables, panes and the like. For them, this page is the whole description.

## Conventions

| In Vue                               | In React                              | Meaning                                  |
| ------------------------------------ | ------------------------------------- | ---------------------------------------- |
| `v-model:open`, `v-model:value`      | `open` and `onOpenChange`, …          | Hold the state yourself                  |
| `default-open`, `default-value`      | `defaultOpen`, `defaultValue`         | Only set the first state                 |
| `@open-change="(open, details) =>…"` | `onOpenChange={(open, details) => …}` | `details.reason`, and `details.cancel()` |
| `class="…"`                          | `className="…"`                       | Added to the look, and wins over it      |
| `#render="{ props }"`                | `render={<a href="…" />}`             | Use another element for the part         |

Some parts have no look: triggers, close parts and the parts of a toolbar. Give them the class of a button: `class="tn-button" data-variant="outline"`.

## Button

`Button` takes `variant` and `size`, and everything a `<button>` takes.

- `variant`: `default`, `outline`, `secondary`, `ghost`, `destructive`, `link`
- `size`: `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`. The `icon` sizes are square and need an `aria-label`.
- `disabled`, and `type`, which is `button` by default. In a form, write `type="submit"`.
- A click handler that returns a promise keeps the button pending until it settles: `@click="save"`. A form's `@submit` does not. There, set `:disabled="saving"` and `focusable-when-disabled`, so that the button keeps the focus.

A link that looks like a button: `<a class="tn-button" data-variant="outline" data-size="sm" href="…">`.

## Switch

`Switch` needs a `SwitchThumb` inside. Props: `checked` (`v-model:checked`, `@checked-change`), `size` (`default`, `sm`), `disabled`, `readOnly`, `name`, `value`. Give it a label: put it in a `<label>`, or set `aria-label`.

## Tabs

`Tabs` holds `TabsList` with one `TabsTab` for each tab, and one `TabsPanel` for each `value`. Leave the panels out when the tabs only filter a list.

- `Tabs`: `value` (`v-model:value`, `@value-change`), `default-value`, `orientation`, `activation` (`automatic`, `manual`)
- `TabsTab`: `value`, `disabled`
- `TabsPanel`: `value`, `keep-mounted`
- Give `TabsList` an `aria-label`.

## Menu

```vue
<Menu>
  <MenuTrigger class="tn-button" data-variant="outline">View</MenuTrigger>
  <MenuContent align="start">
    <MenuItem @click="rename">Rename</MenuItem>
    <MenuSub>
      <MenuSubTrigger>Move to</MenuSubTrigger>
      <MenuSubContent><MenuItem @click="archive">Archive</MenuItem></MenuSubContent>
    </MenuSub>
    <MenuSeparator />
    <MenuCheckboxItem v-model:checked="drafts" value="drafts">Drafts <MenuItemIndicator /></MenuCheckboxItem>
    <MenuRadioGroup v-model:value="sort" aria-label="Sort by">
      <MenuGroupLabel>Sort by</MenuGroupLabel>
      <MenuRadioItem value="title" close-on-select>Title <MenuItemIndicator /></MenuRadioItem>
      <MenuRadioItem value="date" close-on-select>Date <MenuItemIndicator /></MenuRadioItem>
    </MenuRadioGroup>
  </MenuContent>
</Menu>
```

- `Menu`: `open` (`v-model:open`, `@open-change`), and `@action`, which gets the `value` of every plain item
- `MenuTrigger`: `disabled`. An icon as its content needs an `aria-label`.
- `MenuContent`: `side` (`bottom` by default), `align` (`start`, `center`, `end`), `side-offset` (8 by default)
- `MenuItem`: `value`, `disabled`, `destructive`, `shortcut` (like `mod+n`), `close-on-select`, and `@click`
- `MenuCheckboxItem` and `MenuRadioItem`: `value`, `disabled`. They keep the menu open. `close-on-select` closes it.
- `MenuItemIndicator` draws the check, and `MenuSubTrigger` draws its arrow.
- `MenuGroupLabel` goes inside a `MenuGroup` or `MenuRadioGroup`, and throws elsewhere.
- `MenuShortcut` shows keys next to an item.

A radio group that saves at once. The mark moves when the new value arrives:

```vue
<MenuRadioGroup :value="post.review" @value-change="(value) => void save(value)">
```

When a choice removes the row of its menu, the focus gets lost. Move it to the list: give the list `tabindex="-1"` and call `focus()` after `tenon.reload()`.

A menu renders in place, not at the end of the page:

- It gets the CSS of the elements around it. In a form, write `.field { … }` and not `form div { … }`.
- Inside a link or a clickable row, stop its clicks: `<MenuContent @click.stop.prevent>`.

An item whose handler returns a promise keeps the menu open until it settles. `@click="void run()"` closes it at once.

## Text fields

```vue
<Field name="email">
  <FieldLabel>Email</FieldLabel>
  <Input v-model="email" type="email" required />
  <FieldDescription>We only write when something breaks.</FieldDescription>
  <FieldError />
</Field>
```

- `Input` and `Textarea` take `v-model` in Vue, `value` and `onChange` in React, and everything the native elements take. `createInputController()` sets an `Input` from elsewhere.
- `Field` gives the control inside its name, description and error, without ids. `orientation`: `vertical`, `horizontal`, `responsive`. A control that is not from the kit goes into `FieldControl`, or calls `useFieldControl()`.
- A `Field` is for one control. It names every control inside, also in a dialog that opens from it. Put several controls into `<div role="group" class="tn-field" aria-labelledby="…">` with a `<div class="tn-field-label">`.
- `FieldError` shows what the browser finds wrong, or your own text when `Field` is `invalid`.
- `FieldGroup` stacks fields. `FieldSet` with a `FieldLegend` names several that belong together. `FieldContent`, `FieldTitle` and `FieldSeparator` arrange a field with more than a label.
- `Label` is a plain label for a control outside a `Field`.
- `InputGroup` puts icons, texts and buttons into the frame of an input: an `InputGroupAddon` with `align` (`inline-start`, `inline-end`, `block-start`, `block-end`) next to the `Input`. `InputClear` empties it.
- `NativeSelect` is the browser's own select, with `<option>` inside. `size`: `default`, `sm`.

## Choices and numbers

| Component      | Parts                                                                                                   | Props you need                                        |
| -------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Checkbox       | `Checkbox`, `CheckboxIndicator` inside                                                                  | `checked` (`v-model:checked`), also `"indeterminate"` |
| Checkbox group | `CheckboxGroup` with `Checkbox` inside                                                                  | `value` on the group and on each checkbox             |
| Radio group    | `RadioGroup`, `Radio`, `RadioIndicator` inside each                                                     | `value` on both                                       |
| Toggle         | `Toggle`, `ToggleIcon`                                                                                  | `pressed`, `variant` (`default`, `outline`), `size`   |
| Toggle group   | `ToggleGroup` with `Toggle` inside                                                                      | `value`, `multiple`, `variant`, `size`                |
| Slider         | `Slider`, `SliderControl`, `SliderTrack`, `SliderIndicator`, `SliderThumb`, `SliderValue`               | `value`, `min`, `max`, `step`                         |
| Number         | `NumberInput`, `NumberInputGroup`, `NumberInputControl`, `NumberInputDecrement`, `NumberInputIncrement` | `value`, `min`, `max`, `step`                         |
| One-time code  | `OTPInput`, `OTPInputGroup`, `OTPInputSlot`, `OTPInputSeparator`                                        | `value`, `max-length`                                 |

`NumberInputScrubArea` with `NumberInputScrubAreaCursor` changes a number by dragging its label.

## Combobox

A text field that filters a list. Items hide while they do not match.

```vue
<Combobox v-model:value="author">
  <ComboboxInput aria-label="Author" />
  <ComboboxContent>
    <ComboboxEmpty>No author</ComboboxEmpty>
    <ComboboxList>
      <ComboboxItem v-for="user in users" :key="user.id" :value="user.id" :label="user.name">
        {{ user.name }} <ComboboxItemIndicator />
      </ComboboxItem>
    </ComboboxList>
  </ComboboxContent>
</Combobox>
```

- `Combobox`: `value`, `query` and `open`, all with `v-model:`. `multiple` takes several values, `item-to-label` names a value whose item is not rendered, `auto-highlight="always"` marks the first match for Enter.
- A searchable select: a `ComboboxTrigger` with a `ComboboxValue` on the page, and the `ComboboxInput` inside `ComboboxContent`.
- Several values as chips: `ComboboxChips` around the input, with a `ComboboxChip` and its `ComboboxChipRemove` for each value. `ComboboxChipsOverflow` counts the ones that do not fit.
- Groups: `ComboboxGroup`, `ComboboxGroupLabel`, `ComboboxSeparator`.
- Also there: `ComboboxLabel`, `ComboboxClear`, `ComboboxCreate` (offers what was typed as a new item), `ComboboxSelectAll`, `ComboboxStatus`, `ComboboxItems`, `ComboboxItemIcon`, `ComboboxItemText`, `ComboboxValueIcon` and `ComboboxArrow`.

## Date

`Calendar` picks a day, as text like `2027-01-31`: `value` (`v-model:value`), `min`, `max`, `locale`, `time-zone`, `disabled`. For a date field, put it into a `Popover`. `isISODate(text)` tells whether a text is such a day. For a layout of your own, fill the calendar with its parts: `CalendarHeading`, `CalendarPrevious`, `CalendarNext`, `CalendarMonthSelect`, `CalendarYearSelect`, `CalendarGrid`, `CalendarWeekdays`, `CalendarWeekday`, `CalendarWeeks` and `CalendarDay`.

## Popover and tooltip

```vue
<Popover>
  <PopoverTrigger class="tn-button" data-variant="outline">Filter</PopoverTrigger>
  <PopoverContent align="start">
    <PopoverTitle>Filter by</PopoverTitle>
    <PopoverDescription>Pick a column.</PopoverDescription>
    <PopoverClose class="tn-button">Done</PopoverClose>
  </PopoverContent>
</Popover>

<Tooltip>
  <TooltipTrigger class="tn-button" data-variant="ghost" aria-label="Copy">⧉</TooltipTrigger>
  <TooltipContent><TooltipArrow />Copy <TooltipShortcut>⌘C</TooltipShortcut></TooltipContent>
</Tooltip>
```

- Both contents take `side`, `align` and `side-offset`. `PopoverArrow` and `PopoverShortcut` exist too.
- A tooltip is for pointer and keyboard only. Nothing that a person needs may be only there.
- They render in place, like a menu.

## Messages and questions

Use the admin's own. They look right, stay above every dialog and need no component. `tenon` comes from `useTenon()`, or from the context in plain JavaScript:

```ts
tenon.toast("Copied");
tenon.toast.success("Saved", { description: "The post is online." }); // also error, info, warning
tenon.toast.promise(save(), { loading: "Saving…", success: "Saved", error: "Not saved" });

const yes = await tenon.confirm({
  title: "Delete the report?",
  description: "This cannot be undone.",
  confirmLabel: "Delete",
  cancelLabel: "Keep",
  destructive: true,
});
```

`confirm()` answers `false` for everything but a yes. `useTenon()` comes from `tenoncms/admin/vue` or `tenoncms/admin/react`. The admin bar has neither `toast` nor `confirm`.

`tenon` also has `base` (the admin path, like `/admin`), `locale`, `navigate(path)` and `reload()`. The path of `navigate` starts after `base`: `tenon.navigate("/content/settings")`.

## Modal

A dialog with its title, close button and footer in place. It takes the props and events of `Dialog` too.

- `title` (required), `description`
- `open` (`v-model:open`, `@open-change`)
- `close-button` (`true` by default) and `close-label` (`Close` by default)
- `dismissible`: `false` keeps Escape and a press outside from closing it, for unsaved work
- `initial-focus` and `final-focus`: a CSS selector
- Slots in Vue, props in React: `trigger` (a `DialogTrigger` next to it) and `footer`

A failed save keeps the dialog open: close it only after the write worked. Show the error with `tenon.toast.error()`, or in the form: `<p role="alert" style="color: var(--destructive)">`. To keep the dialog open while it saves, set `:dismissible="!saving"` and disable the `DialogClose`.

Put `DialogClose` into the footer for a button that closes it. A `Button` with `type="submit"` in the footer needs `form="<id of the form>"`.

## Dialog

The parts of `Modal`, for a dialog of your own: `Dialog`, `DialogTrigger`, `DialogBackdrop`, `DialogContent`, `DialogTitle`, `DialogDescription` and `DialogClose`. `Dialog` holds the trigger, the backdrop and the content. The title and the buttons sit in elements with the classes `tn-dialog-header` and `tn-dialog-footer`.

## Sheet

A dialog at the edge of the screen: `Sheet`, `SheetTrigger`, `SheetBackdrop`, `SheetContent` with `side` (`right` by default, `left`, `top`, `bottom`), `SheetTitle`, `SheetDescription` and `SheetClose`. It takes the props and events of `Dialog`. There is no element for it.

## Show and arrange

These are only markup with a look. In plain HTML, use the class: `tn-` and the name in kebab case, like `<div class="tn-card-header">`. Look props become `data-*`. Every part takes another element through `#render` in Vue and `render` in React.

| Component                | Parts                                                                                                                      | Looks                                                                                                                                  |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Card                     | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`                            | `size`: `default`, `sm`                                                                                                                |
| Item, a row with a title | `ItemGroup`, `Item`, `ItemMedia`, `ItemContent`, `ItemTitle`, `ItemDescription`, `ItemActions`, `ItemHeader`, `ItemFooter` | `Item`: `variant` (`default`, `outline`, `muted`), `size` (`default`, `sm`, `xs`). `ItemMedia`: `variant` (`default`, `icon`, `image`) |
| Table                    | `TableContainer`, `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption` |                                                                                                                                        |
| Breadcrumb               | `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`                |                                                                                                                                        |
| Button group             | `ButtonGroup`, `ButtonGroupText`, `ButtonGroupSeparator`                                                                   | `orientation`                                                                                                                          |
| Avatar                   | `Avatar`, `AvatarImage`, `AvatarFallback`                                                                                  | `size`: `default`, `sm`, `lg`                                                                                                          |
| Progress                 | `Progress`, `ProgressTrack`, `ProgressIndicator`, `ProgressLabel`, `ProgressValue`                                         |                                                                                                                                        |
| Loading                  | `Skeleton`, `Spinner`                                                                                                      |                                                                                                                                        |
| Line                     | `Separator`                                                                                                                | `orientation`                                                                                                                          |

Two that do something:

- **Collapsible:** `Collapsible`, `CollapsibleTrigger` and `CollapsiblePanel`, with `open`.
- **Scroll area:** `ScrollArea` with a `ScrollAreaViewport`, its `ScrollAreaContent`, and a `ScrollAreaScrollbar` that holds a `ScrollAreaThumb`. `ScrollAreaCorner` fills the corner between two scrollbars.

## Pane

The columns of the admin, in Vue. A page makes its own row:

```vue
<script setup lang="ts">
import { ref } from "vue";
import { Pane, PaneMenu, PaneMenuItem, providePanes } from "tenoncms/admin/ui/vue";

const row = ref<HTMLElement>();
providePanes(row);
</script>

<template>
  <div ref="row" class="row">
    <Pane title="Reports" storage-key="reports">
      <PaneMenu>
        <PaneMenuItem active>Sales</PaneMenuItem>
      </PaneMenu>
    </Pane>
    <Pane title="Sales" grow :collapsible="false">…</Pane>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  height: 100%;
}
</style>
```

- `Pane`: `title` (required), `min` (300) and `max` (400) in pixels, `width`, `grow`, `collapsible`, `handle` (`right`, `left`), `hide-header`, `storage-key` to remember the width, and `labels` for another language
- Slots: `header`, `title`, `actions`, `footer`. `actions` gets `expanded`, `toggleExpand` and `stacked`.
- When the panes do not fit, the left ones fold. Below 640 pixels, one shows at a time with a way back.
- `providePanes(row)` returns `showLast()`, which opens the last pane again. Call it after you navigate.
- Inside a pane, `usePaneExpansion()` expands it over the row, and `usePaneElement()` is its element.
- The list in a pane is only markup, also in React: `PaneMenu` with `layout` (`compact`, `normal`, `detailed`), `PaneMenuLabel`, and `PaneMenuItem` with `active`. In an item: `PaneMenuItemIcon`, then `PaneMenuItemContent` with `PaneMenuItemLabel` and `PaneMenuItemSubtitle`, then `PaneMenuItemEnd`. `PaneMenuSkeleton` holds a `Skeleton` while the list loads, and `PaneSearch` is a bar for an `Input` that stays on top.

## Data table

A table with order, selection and pages, in Vue. You load the rows.

```vue
<DataTable
  v-model:sort="sort"
  v-model:selected="selected"
  :columns="[
    { key: 'title', label: 'Title', sortable: true },
    { key: 'views', label: 'Views' },
  ]"
  :rows="posts"
  :row-label="(post) => post.title"
  selectable
  clickable
  @open="(post) => tenon.navigate(`/content/collections/posts/${post.id}`)"
>
  <template #cell-views="{ value }">{{ value.toLocaleString() }}</template>
  <template #empty>No posts yet</template>
</DataTable>
<DataTablePagination v-model:page="page" :total="total" />
```

- `sort` is a column's `key`, or `-key` for the other direction. A press on a header goes through both and back to `default-sort`. `nextSort()` is that rule.
- `selected` holds the `row-key` of each row, `id` by default.
- `loading` shows placeholders, or dims the rows that are there.
- `reorderable` moves columns by drag and drop or with Alt and an arrow key. `@reorder` gets the keys in their new order.
- Slots: `cell-<key>`, `menu` for controls at the end of a row, `empty`
- `DataTablePagination`: `total`, `page`, `page-size` (50) and `sizes` to choose from. `pageItems()` gives the page numbers of a pagination of your own.
- `labels` translates both, and `part-attrs` adds attributes to the elements inside, like a test id.

## Rarely needed

- **Alert dialog:** `AlertDialog`, `AlertDialogTrigger`, `AlertDialogBackdrop`, `AlertDialogContent`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogClose` and `createConfirm()`. Use `tenon.confirm` first.
- **Toast:** `ToastRegion`, `Toast`, `ToastTitle`, `ToastDescription`, `ToastAction`, `ToastClose` and `createToaster()`. Use `tenon.toast` first.
- **Toolbar:** `Toolbar`, `ToolbarButton`, `ToolbarLink`, `ToolbarGroup` and `ToolbarSeparator`. One stop for the Tab key, and arrow keys between the items. No look of its own.
- **Controllers** open, close or set a component from elsewhere, through its `controller` prop: `createAlertDialogController()`, `createCalendarController()`, `createCheckboxController()`, `createCheckboxGroupController()`, `createCollapsibleController()`, `createComboboxController()`, `createDialogController()`, `createMenuController()`, `createNumberInputController()`, `createOTPInputController()`, `createPopoverController()`, `createRadioGroupController()`, `createScrollAreaController()`, `createSheetController()`, `createSliderController()`, `createSwitchController()`, `createTabsController()`, `createToggleController()`, `createToggleGroupController()`, `createToolbarController()` and `createTooltipController()`.

## What the kit does not have

- **Icons:** use an inline `<svg>` or a character. Buttons and menu items size an SVG.
- **A command palette,** and the admin's parts that know its content: document forms, the rich text editor and the media picker.
- **Pane and DataTable in React.** Their lists and tables are there as markup.

## Style your own parts

The admin resets the browser's styles: headings have no size and lists have no bullets. Write scoped CSS with the admin's colors. They follow light and dark:

`--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`, `--muted-foreground`, `--accent`, `--destructive`, `--success`, `--warning`, `--border`, `--input`, `--ring` and `--radius`. Each surface, like `--card` or `--primary`, has a matching text color: `--card-foreground`.

Sizes that match the admin: `1.5rem` of padding around a page, `1rem` between its blocks, text at `0.875rem`. A list is a box with `border: 1px solid var(--border)`, `border-radius: var(--radius)` and `background: var(--card)`, and rows with `0.5rem 1rem` of padding and a border between them. Secondary text has `color: var(--muted-foreground)`.

Do not use the admin's own Tailwind classes, like `flex` or `p-4`: only those that the admin uses exist. For Tailwind 4 of your own, set a prefix and import the colors:

```css
@import "tailwindcss/theme" layer(theme) prefix(tw);
@import "tailwindcss/utilities" layer(utilities) source(none);
@import "tenoncms/admin/ui/theme.css";
@source "./";
```

Then write `tw:flex tw:bg-primary`. A class on a component also wins over its states: a ghost button with `tw:text-muted-foreground` keeps that color on hover, unless you add `tw:hover:text-foreground`.

## Elements

Importing an element defines it: `import "tenoncms/admin/ui/web/menu"`. The files are `alert-dialog`, `calendar`, `checkbox`, `collapsible`, `combobox`, `dialog`, `field`, `input`, `menu`, `number-input`, `otp-input`, `popover`, `progress`, `radio`, `slider`, `switch`, `tabs`, `toast`, `toggle`, `toolbar` and `tooltip`. Whatever is only markup, like a button or a card, needs only its class.

- The tags are the names of the parts with `tenon-`: `tenon-menu-content`, `tenon-switch-thumb`. The kit's classes are already on them.
- `tenon-tabs-tab`, `tenon-menu-trigger`, `tenon-dialog-trigger`, `tenon-dialog-close` and `tenon-toolbar-button` wrap a button of yours.
- Props are attributes in kebab case. Write `side-offset="8"` on `tenon-menu-content` for the gap of the admin.
- Events are lowercase and do not bubble, so listen on the element itself: `openchange`, `valuechange`, `checkedchange`, `action`. The values are in `event.detail`.
- An element keeps its own state. To hold it yourself, call `event.preventDefault()` on the change and set the property.
- There is no `tenon-modal`. Write the parts of a dialog. For the cross in the corner, put a button with the class `tn-dialog-x` in a `tenon-dialog-close`, last in the content.

In Vue and React, use their components instead: templates do not know the types of these tags.

## Good to know

- **Size:** a button adds 16 kB (gzip) to an extension, tabs 28 kB, a dialog 62 kB, a menu 76 kB, a combobox 84 kB, and all components together 208 kB. They share most of it.
- **Several extensions:** popups of extensions and of the admin work together, although each has its own copy of the kit.
- **UI SDK of your own:** a whole component from `@ui-sdk/*` works next to the kit, and looks right with the kit's classes. Do not put its single parts into a component of the kit.
- **Other libraries:** they keep their look. In a field inside a list item, a dialog of another library closes the sheet of the item. Use `Modal` there.
- **Strict Vue templates:** with `strictTemplates`, add `"dataAttributes": ["data-*"]` to `vueCompilerOptions`.
- **Agents:** `data-agent-confirm="Deletes the report"` tells an agent that uses the page through UI SDK to leave the control to a person. It does not protect the API. The admin does not offer agents this way yet.
