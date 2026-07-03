import { CalendarCheckIcon, CalendarIcon, ClockIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { format, setHours, setMinutes } from "date-fns";
import useMediaQuery from "@/hooks/use-media-query";
import { memo, useState} from "react";
import type { ScheduleAppointmentType } from "@/types";
import CustomDateOptions from "./CustomDateOptions";
import TimeSection from "./TimeSection";
import CalendarSection from "./CalendarSection";

interface IAgentChatSelectAppointmentDateBlockProps {
    sessionDuration: number,
    scheduledAppointmentDates: ScheduleAppointmentType[],
    onSelectAppointmentDate: (date: Date) => void
}

export type TabType = "date" | "time";

export type SessionTimeOptionType = {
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

const SelectTimeSection = motion.create(TimeSection);
const SelectCalendarSection = motion.create(CalendarSection);

const AgentChatSelectAppointmentDateBlock = memo(({
    sessionDuration = 30,
    scheduledAppointmentDates = [],
    onSelectAppointmentDate = f => f
}: IAgentChatSelectAppointmentDateBlockProps) => {
    const [appointmentDate, setAppointmentDate] = useState<Date | undefined>(setHours(setMinutes(new Date(), 0), 0));
    const isTabletOrLarger = useMediaQuery({ minWidth: 640 });
    const [activeTab, setActiveTab] = useState<{ value: TabType, tabId: number, direction: number }>({ value: "date", tabId: 1, direction: 0 });

    const handleSwitchTab = (newTabValue: TabType, tabId: number) => {
        const newDirection = tabId > activeTab.tabId ? 1 : -1;
        setActiveTab({ direction: newDirection, tabId, value: newTabValue });
    }

    const handleSetDate = (date: Date | undefined) => {
        setAppointmentDate(date);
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
                            <SelectCalendarSection
                                key="date-tab"
                                custom={activeTab.direction}
                                variants={isTabletOrLarger ? {} : variants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{
                                    x: { ease: "linear", duration: 0.3 }
                                }}
                                appointmentDate={appointmentDate}
                                handleSetDate={(date) => handleSetDate(date)}
                            />
                        }
                        {(isTabletOrLarger || activeTab.value === "time") &&
                            <SelectTimeSection
                                key="time-tab"
                                custom={activeTab.direction}
                                variants={isTabletOrLarger ? {} : variants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{
                                    x: { ease: "linear", duration: 0.3 }
                                }}
                                sessionDuration={sessionDuration}
                                appointmentDate={appointmentDate}
                                setAppointmentDate={setAppointmentDate}
                                scheduledAppointmentDates={scheduledAppointmentDates}

                            />
                        }
                    </AnimatePresence>
                    {(isTabletOrLarger || activeTab.value === "date") &&
                        <CustomDateOptions handleSelectCustomOption={date => handleSetDate(date)} />
                    }
                </div>
            </div>
        </div>
    )
});

export default AgentChatSelectAppointmentDateBlock;