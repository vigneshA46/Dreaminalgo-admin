// settings for nifty_bearish_breakout_option_buying: only the weekday filter
export const BEARISH_DEFAULT_OPTIONS = { skipWeekdays: [] };
export const bearishOptionsValid = (o) => !(Array.isArray(o.skipWeekdays) && o.skipWeekdays.length >= 5);
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
