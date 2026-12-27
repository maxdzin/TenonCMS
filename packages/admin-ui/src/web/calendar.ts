import { calendar } from "@ui-sdk/core/calendar";
import type { UiCalendarElement } from "@ui-sdk/web/calendar";
import "@ui-sdk/web/calendar";
import { giveClasses } from "./classes";

giveClasses(calendar, "calendar");

export { createCalendarController } from "@ui-sdk/core/calendar";
export type { CalendarController } from "@ui-sdk/core/calendar";
export type {
  CalendarEvents,
  UiCalendarElement as TenonCalendarElement,
} from "@ui-sdk/web/calendar";

declare global {
  interface HTMLElementTagNameMap {
    "tenon-calendar": UiCalendarElement;
  }
}
