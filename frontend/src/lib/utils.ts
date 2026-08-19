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

export const triggerAutosizeChatInputTextArea = () => {
  const el = document.getElementById("chatbotInput");
  el?.dispatchEvent(new Event("input", { bubbles: true }))
}

export const getDataWithStreamReader = async <T>({ stream, onFinishedStream, onChunkToParsedData, onStreamStart }: { stream: ReadableStream; onFinishedStream: () => void; onChunkToParsedData: (parsedData: T) => void, onStreamStart: () => void }): Promise<
  Partial<
    {
      isFinishedRead: boolean,
      error: string;
    }>
  | null
  | undefined
> => {
  const reader = stream?.getReader();
  const decoder = new TextDecoder("utf-8");
  if (!reader)
    return { error: "Reader not found" };

  let isFinishedRead = false;

  onStreamStart();
  while (true) {
    const { done, value } = await reader.read();

    if (done) {
      console.log("Connection closed.");
      isFinishedRead = true;
      onFinishedStream();
      break;
    }

    const chunkString = decoder.decode(value, { stream: true });

    const lines = chunkString.split('\n\n');

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const dataStr = line.replace('data: ', '').trim();

        if (dataStr === '[DONE]') {
          console.log("Stream completed!");
          break;
        }

        try {
          const parsedData = JSON.parse(dataStr);
          console.log(parsedData);

          onChunkToParsedData(parsedData as T);
        } catch (e) {
          console.error("JSON parse Error:", e);
        }
      }
    }
  }

  return { isFinishedRead };
}

export const scrollToEndOfChatHistory = () => document.getElementById("chatMessageHistoryEnd")?.scrollIntoView({ behavior: "smooth" }); 
export const focusChatInput = () => document.getElementById("chatbotInput")?.focus();