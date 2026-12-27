import * as Part from "@ui-sdk/vue/calendar";
import { defineComponent, h } from "vue";
import { styled } from "./styled";

export { isISODate } from "@ui-sdk/vue/date";
export { createCalendarController } from "@ui-sdk/vue/calendar";
export type {
  CalendarAnchorChangeReason,
  CalendarController,
  CalendarDayState,
  CalendarFocusedChangeReason,
  CalendarGridState,
  CalendarHeadingState,
  CalendarMonthChangeReason,
  CalendarSelectState,
  CalendarState,
  CalendarStepState,
  CalendarValueChangeReason,
  CalendarWeekdayState,
} from "@ui-sdk/vue/calendar";

export const CalendarDay: typeof Part.CalendarDay = /* @__PURE__ */ styled(
  Part.CalendarDay,
  "tn-calendar-day",
);
export const CalendarHeading: typeof Part.CalendarHeading = /* @__PURE__ */ styled(
  Part.CalendarHeading,
  "tn-calendar-heading",
);
export const CalendarMonthSelect: typeof Part.CalendarMonthSelect = /* @__PURE__ */ styled(
  Part.CalendarMonthSelect,
  "tn-calendar-month-select",
);
export const CalendarNext: typeof Part.CalendarNext = /* @__PURE__ */ styled(
  Part.CalendarNext,
  "tn-calendar-next",
);
export const CalendarPrevious: typeof Part.CalendarPrevious = /* @__PURE__ */ styled(
  Part.CalendarPrevious,
  "tn-calendar-previous",
);
export const CalendarWeekday: typeof Part.CalendarWeekday = /* @__PURE__ */ styled(
  Part.CalendarWeekday,
  "tn-calendar-weekday",
);
export const CalendarWeekdays: typeof Part.CalendarWeekdays = /* @__PURE__ */ styled(
  Part.CalendarWeekdays,
  "tn-calendar-weekdays",
);
export const CalendarWeeks: typeof Part.CalendarWeeks = /* @__PURE__ */ styled(
  Part.CalendarWeeks,
  "tn-calendar-weeks",
);
export const CalendarYearSelect: typeof Part.CalendarYearSelect = /* @__PURE__ */ styled(
  Part.CalendarYearSelect,
  "tn-calendar-year-select",
);

const StyledGrid = /* @__PURE__ */ styled(Part.CalendarGrid, "tn-calendar-grid");
const StyledCalendar = /* @__PURE__ */ styled(Part.Calendar, "tn-calendar", [], {
  weekdayFormat: "narrow",
});

/** One month. Without a slot it renders its weekdays and weeks. */
export const CalendarGrid: typeof Part.CalendarGrid = /* @__PURE__ */ defineComponent({
  name: "CalendarGrid",
  inheritAttrs: false,
  setup:
    (_, { attrs, slots }) =>
    () =>
      h(StyledGrid, attrs, {
        ...slots,
        default:
          slots.default ??
          (() => [
            h(CalendarWeekdays, null, {
              default: ({ index }: { index: number }) => h(CalendarWeekday, { index }),
            }),
            h(CalendarWeeks, null, {
              default: ({ cell }: { cell: { date: string } }) =>
                h(CalendarDay, { value: cell.date }),
            }),
          ]),
      }),
}) as never;

/** Months of days. Without a slot it renders a header with the buttons to turn months, and a grid for each month. */
export const Calendar: typeof Part.Calendar = /* @__PURE__ */ defineComponent({
  name: "Calendar",
  inheritAttrs: false,
  setup:
    (_, { attrs, slots }) =>
    () =>
      h(StyledCalendar, attrs, {
        ...slots,
        default:
          slots.default ??
          (() => [
            h("div", { class: "tn-calendar-header" }, [
              h(CalendarPrevious),
              h(CalendarHeading),
              h(CalendarNext),
            ]),
            h(
              "div",
              { class: "tn-calendar-months" },
              Array.from({ length: Number(attrs.months ?? 1) }, (_, offset) =>
                h(CalendarGrid, { key: offset, offset }),
              ),
            ),
          ]),
      }),
}) as never;
