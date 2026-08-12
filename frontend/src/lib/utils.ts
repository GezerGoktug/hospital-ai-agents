import type { AppointmentProgressStateType } from "@/types";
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

export const progressCalculator = (state: AppointmentProgressStateType) => {
  let progress_value = 0;
  const step = 100 / 6;

  if (state.appointmentDepartment) progress_value += step;
  if (state.appointmentData?.fullname.firstName && state.appointmentData?.fullname.lastName) progress_value += step;
  if (state.appointmentData?.email) progress_value += step;
  if (state.appointmentData?.phoneNumber) progress_value += step;
  if (state.appointmentData?.appointmentDoctor) progress_value += step;
  if (state.appointmentData?.appointmentDate) progress_value += step;

  return progress_value;
}

export const triggerAutosizeTextArea = () => {
  const el = document.getElementById("chatbotInput");
  el?.dispatchEvent(new Event("input", { bubbles: true }))
}