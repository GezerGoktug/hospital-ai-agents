import { clsx, type ClassValue } from "clsx"
import { differenceInDays, format, formatDistanceToNow } from "date-fns";
import { enUS } from "date-fns/locale";
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getRandomNumber = (max: number) => Math.floor(Math.random() * max);

export const formatMessageCreatedDate = (date: Date) => {
  const now = new Date();
  const diffDay = differenceInDays(now, date);

  if (diffDay < 7) {
    return formatDistanceToNow(date, { addSuffix: true, locale: enUS });
  }
  else {
    return format(date, 'd MMMM yyyy HH:mm', { locale: enUS });
  }
}

export const getMinutesFromDecimalHour = (time: number) => (time % 1 * 0.6) * 100;
export const getHoursFromDecimalHour = (time: number) => Math.floor(time);

export const formatDecimalHourToTime = (time: number) => {
  const hours = getHoursFromDecimalHour(time);
  const minutes = getMinutesFromDecimalHour(time);

  return `${hours.toString().padStart(2, "0")}:${minutes.toFixed(0).toString().padStart(2, "0")}`;
};

export const formatClockAndMinutesTimeFormat = (date: Date) => format(date, "HH:mm");


export const triggerAutosizeTextArea = () => {
  const el = document.getElementById("chatbotInput");

  el?.dispatchEvent(new Event("input", { bubbles: true }))

}