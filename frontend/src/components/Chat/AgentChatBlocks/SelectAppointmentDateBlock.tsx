import { CalendarCheckIcon, CalendarIcon, CalendarXIcon, CheckCircleIcon, ClockIcon, DotOutlineIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { cn, formatClockAndMinutesTimeFormat, formatDecimalHourToTime, getHoursFromDecimalHour, getMinutesFromDecimalHour } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { format, isSameDay, setHours, setMinutes } from "date-fns";
import useMediaQuery from "@/hooks/use-media-query";
import { memo, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import type { ScheduleAppointmentType } from "@/types";
import { CUSTOM_DATE_OPTIONS, TIME_OPTION_SETTINGS } from "@/constants";

interface IAgentChatSelectAppointmentDateBlockProps {
    sessionDuration: number,
    scheduledAppointmentDates: ScheduleAppointmentType[],
    onSelectAppointmentDate: (date: Date) => void
}

type TabType = "date" | "time";

type SessionTimeOptionType = {
    time: number,
    isScheduledTime: boolean
}

const variants = {
    enter: (direction: number) => ({
        x: direction > 0 ? "100%" : "-100%",
        opacity: 1,
    }),
    center: {
        x: 0,
        opacity: 1,
    },
    exit: (direction: number) => ({
        x: direction < 0 ? "100%" : "-100%",
        opacity: 1,
    }),
};

const TAB_VALUES = [
    { value: "date", id: 1, label: "Date", icon: <CalendarIcon size={20} /> },
    { value: "time", id: 2, label: "Times", icon: <ClockIcon size={20} /> },
];

const TimeOption = ({ option, date, setDate }: { option: SessionTimeOptionType, date: Date, setDate: Dispatch<SetStateAction<Date | undefined>> }) => (
    <Button
        disabled={option.isScheduledTime}
        onClick={() => {
            if (formatClockAndMinutesTimeFormat(date) === formatDecimalHourToTime(option.time))
                setDate(setHours(setMinutes(date, 0), 0))
            else
                setDate(setHours(
                    setMinutes(date, getMinutesFromDecimalHour(option.time)),
                    getHoursFromDecimalHour(option.time)
                ));
        }}
        className={cn(
            "relative transition-colors border-none  bg-primary/10 w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium",
            formatClockAndMinutesTimeFormat(date) === formatDecimalHourToTime(option.time) ? "bg-primary/30" : ""
        )}>
        {formatDecimalHourToTime(option.time)}
        {
            formatClockAndMinutesTimeFormat(date) === formatDecimalHourToTime(option.time) &&
            <CheckCircleIcon weight="fill" className="size-5 fill-third  absolute -right-1.5 -top-1.5" />
        }
    </Button>
);

const AgentChatSelectAppointmentDateBlock = memo(({
    sessionDuration = 30,
    scheduledAppointmentDates = [],
    onSelectAppointmentDate = f => f
}: IAgentChatSelectAppointmentDateBlockProps) => {
    const [appointmentDate, setAppointmentDate] = useState<Date | undefined>(setHours(setMinutes(new Date(), 0), 0));
    const isTabletOrLarger = useMediaQuery({ minWidth: 640 });
    const [activeTab, setActiveTab] = useState<{ value: TabType, tabId: number, direction: number }>({ value: "date", tabId: 1, direction: 0 });

    const formattedTimeOptions = useMemo(() => {
        const timeOptionDurationInHours = sessionDuration / 60;

        const timeOptionCount = Math.floor(
            (TIME_OPTION_SETTINGS.endTime - TIME_OPTION_SETTINGS.startTime) / timeOptionDurationInHours
        );

        const isScheduledTime = (formattedTime: string) => {
            if (!appointmentDate) return false;

            return scheduledAppointmentDates.some(appointment => {
                const isSameAppointmentDay = isSameDay(appointment.appointmentDate, appointmentDate);

                if (!isSameAppointmentDay) return false;

                const formattedAppointmentTime = formatClockAndMinutesTimeFormat(
                    appointment.appointmentDate
                );

                return formattedAppointmentTime === formattedTime;
            });
        };

        const sessionTimeOptions: SessionTimeOptionType[] = Array.from(
            { length: timeOptionCount },
            (_, index) => {
                const time = TIME_OPTION_SETTINGS.startTime + index * timeOptionDurationInHours;

                return {
                    time,
                    isScheduledTime: isScheduledTime(formatDecimalHourToTime(time)),
                };
            }
        );

        const splitIndex = sessionTimeOptions.findIndex(({ time }) => time >= 12);

        const morningTimeOptions = sessionTimeOptions.slice(0, splitIndex);
        const afternoonTimeOptions = sessionTimeOptions.slice(splitIndex);

        return { morningTimeOptions, afternoonTimeOptions };
    }, [sessionDuration, appointmentDate, scheduledAppointmentDates]);

    const handleSwitchTab = (newTabValue: TabType, tabId: number) => {
        const newDirection = tabId > activeTab.tabId ? 1 : -1;
        setActiveTab({ direction: newDirection, tabId, value: newTabValue });
    }

    const handleSelectCustomOption = (customOptionDate: Date) => {
        setAppointmentDate(customOptionDate);
        handleSwitchTab("time", 2);
    }

    return (
        <div className="flex gap-7 mx-2">
            <div className="max-w-full min-[500px]:max-w-[95%]  md:max-w-[85%] lg:max-w-[60%] flex-1 relative z-10 min-[500px]:ms-19 md:ms-21">
                <h4 className='flex items-center gap-3 mb-9 font-bold text-2xl text-third'>
                    <div className='size-8 p-2 bg-third flex items-center justify-center text-white rounded-lg'>
                        <CalendarIcon />
                    </div>
                    Select Appointment Date
                </h4>
                {(appointmentDate && !(appointmentDate.getHours() === 0 && appointmentDate.getMinutes() === 0)) &&
                    <div className="relative flex items-center mb-9 px-4 py-4 rounded-xl bg-blue-50 overflow-hidden shadow--primary">
                        <div className="absolute content-[''] left-0 bottom-0 top-0 w-1.5  rounded-s-xl bg-primary/20 " />
                        <div className="flex items-center gap-2  font-semibold">
                            <CalendarIcon className="size-6 sm:size-8" />
                            <div className="flex gap-2 text-sm sm:text-base">
                                <span>Current Date:</span>
                                {format(appointmentDate, 'dd MMMM yyyy HH:mm')}
                            </div>
                        </div>
                        <Button onClick={() => onSelectAppointmentDate(appointmentDate)} size="lg" className="ms-auto px-2 sm:px-4 py-4 border-none text-base bg-green-600 hover:bg-green-600/90">
                            <CalendarCheckIcon className="size-5" />
                            <span className="max-sm:hidden">Confirm</span>
                        </Button>
                    </div>}
                <div className='max-sm:flex mx-4 gap-5 hidden items-center  sm:hidden'>
                    {
                        TAB_VALUES.map((tabVal) => (
                            <div
                                key={`tab_item_` + tabVal.id}
                                onClick={() => handleSwitchTab(tabVal.value as TabType, tabVal.id)}
                                className={cn(
                                    "transition-colors calendar-tab relative flex-1 py-2 cursor-pointer rounded-t-lg flex items-center justify-center gap-2 font-medium",
                                    (activeTab.value === tabVal.value) ? "bg-primary/20 text-third selected-tab" : "bg-blue-50 border-t border-x border-primary/10"
                                )}>
                                {tabVal.icon}
                                {tabVal.label}
                            </div>
                        ))
                    }
                </div>
                <div className='overflow-x-hidden grid max-sm:grid-rows-[1fr_auto] grid-cols-1 sm:grid-cols-2 bg-blue-50 shadow--primary rounded-b-lg rounded-lg'>
                    <AnimatePresence initial={false} custom={activeTab.direction}>
                        {(isTabletOrLarger || activeTab.value === "date") &&
                            <motion.div
                                key="date-tab"
                                custom={activeTab.direction}
                                variants={isTabletOrLarger ? {} : variants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{
                                    x: { ease: "linear", duration: 0.3 }
                                }}
                                className='max-sm:row-start-1 max-sm:col-start-1'
                            >
                                <Calendar
                                    mode="single"
                                    selected={appointmentDate}
                                    captionLayout="dropdown"
                                    onSelect={(e) => {
                                        setAppointmentDate(e);
                                        handleSwitchTab("time", 2);
                                    }}
                                    className="border-none! bg-transparent! w-full! flex-1"
                                    classNames={{
                                        today: "bg-primary/15",
                                        day_button: "hover:bg-primary/25 text-base",
                                        month_caption: "text-lg!",
                                        button_next: "hover:bg-primary/25 p-1 rounded-md",
                                        button_previous: "hover:bg-primary/25 p-1 rounded-md"
                                    }}
                                />
                            </motion.div>
                        }
                        {(isTabletOrLarger || activeTab.value === "time") &&
                            <div className='max-sm:row-start-1 max-sm:col-start-1 sm:border-s border-primary/20  w-full relative'>
                                <motion.div
                                    key="time-tab"
                                    custom={activeTab.direction}
                                    variants={isTabletOrLarger ? {} : variants}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{
                                        x: { ease: "linear", duration: 0.3 }
                                    }}
                                    className="sm:h-full"
                                >
                                    <div className='px-4 flex justify-between items-center  sm:sticky top-0 left-0 right-0 bg-blue-50 max-sm:rounded-t-lg rounded-se-lg border-b border-primary/20'>
                                        <h4 className='flex items-center gap-3 mb-3 font-bold mt-3 text-third'>
                                            <ClockIcon />
                                            Times
                                        </h4>
                                        {appointmentDate &&
                                            <Badge className='text-sm font-semibold'>
                                                {format(appointmentDate, 'yyyy.MM.dd')}
                                            </Badge>
                                        }
                                    </div>
                                    {appointmentDate &&
                                        <div className=' px-4 pt-2 sm:overflow-y-auto custom-scroll sm:max-h-72 sm:min-h-72 pb-6'>
                                            <div className='text-sm flex items-center text-third  '>
                                                <DotOutlineIcon />
                                                Morning
                                            </div>
                                            <div className='grid grid-cols-3 justify-between gap-4 mt-2'>
                                                {
                                                    formattedTimeOptions.morningTimeOptions.map((opt, index) => (
                                                        <TimeOption key={`morning_${index}`} option={opt} date={appointmentDate} setDate={setAppointmentDate} />
                                                    ))
                                                }
                                            </div>
                                            <div className='text-sm flex items-center text-third mt-2'>
                                                <DotOutlineIcon />
                                                Afternoon
                                            </div>
                                            <div className='grid grid-cols-3 justify-between gap-4 mt-2'>
                                                {
                                                    formattedTimeOptions.afternoonTimeOptions.map((opt, index) => (
                                                        <TimeOption key={`afternoon_${index}`} option={opt} date={appointmentDate} setDate={setAppointmentDate} />
                                                    ))
                                                }
                                            </div>
                                        </div>
                                    }
                                    {/* No Time Selected  */}
                                    {!appointmentDate &&
                                        <div className='flex items-center justify-center h-72 sm:h-full'>
                                            <div className='flex flex-col items-center text-center gap-2'>
                                                <CalendarXIcon size={50} className='text-third' />
                                                <h6 className='text-third font-semibold'>No Date Selected</h6>
                                                <p className='text-sm'>Please select a date from the left side.</p>
                                            </div>
                                        </div>
                                    }
                                </motion.div>
                            </div>
                        }

                    </AnimatePresence>
                    <AnimatePresence initial={false}>
                        {(isTabletOrLarger || activeTab.value === "date") &&
                            <motion.div className='sm:col-span-2 border-t px-6 py-4  border-primary/20 z-50'>
                                <div className='flex flex-wrap gap-4'>
                                    {
                                        CUSTOM_DATE_OPTIONS.map((customDateOption) => (
                                            <Button
                                                key={`option_${customDateOption.value}`}
                                                onClick={() => handleSelectCustomOption(customDateOption.generator())}
                                                className='text-sm px-3 py-3 rounded-base cursor-pointer bg-third hover:bg-third/90 hover:text-white text-white'
                                            >
                                                {customDateOption.label}
                                            </Button>
                                        ))
                                    }
                                </div>
                            </motion.div>
                        }
                    </AnimatePresence>
                </div>
            </div>
        </div>
    )
});

export default AgentChatSelectAppointmentDateBlock;