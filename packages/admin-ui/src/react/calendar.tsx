import * as Part from "@ui-sdk/react/calendar";
import type { ComponentProps, JSX } from "react";
import { styled } from "./styled";

export { isISODate } from "@ui-sdk/react/date";
export { createCalendarController } from "@ui-sdk/react/calendar";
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
} from "@ui-sdk/react/calendar";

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

/** One month. Without children it renders its weekdays and weeks. */
export function CalendarGrid({
  children,
  ...props
}: ComponentProps<typeof Part.CalendarGrid>): JSX.Element {
  return (
    <StyledGrid {...props}>
      {children ?? (
        <>
          <CalendarWeekdays>{(index) => <CalendarWeekday index={index} />}</CalendarWeekdays>
          <CalendarWeeks>{(cell) => <CalendarDay value={cell.date} />}</CalendarWeeks>
        </>
      )}
    </StyledGrid>
  );
}

/** Months of days. Without children it renders a header with the buttons to turn months, and a grid for each month. */
export function Calendar({
  children,
  ...props
}: ComponentProps<typeof Part.Calendar>): JSX.Element {
  return (
    <StyledCalendar {...props}>
      {children ?? (
        <>
          <div className="tn-calendar-header">
            <CalendarPrevious />
            <CalendarHeading />
            <CalendarNext />
          </div>
          <div className="tn-calendar-months">
            {Array.from({ length: props.months ?? 1 }, (_, offset) => (
              <CalendarGrid key={offset} offset={offset} />
            ))}
          </div>
        </>
      )}
    </StyledCalendar>
  );
}
