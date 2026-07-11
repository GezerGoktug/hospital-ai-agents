import { Badge } from '@/components/ui/badge'
import { cn, formatClockAndMinutesTimeFormat, formatDecimalHourToTime, getHoursFromDecimalHour, getMinutesFromDecimalHour } from '@/lib/utils';
import { CalendarXIcon, CheckCircleIcon, ClockIcon, DotOutlineIcon } from '@phosphor-icons/react'
import { format, isSameDay, setHours, setMinutes } from 'date-fns'
import { useMemo, type Dispatch, type SetStateAction } from 'react'
import type { SessionTimeOptionType } from './SelectAppointmentDateBlock';
import { Button } from '@/components/ui/button';
import { TIME_OPTION_SETTINGS } from '@/constants';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { IResponse } from '@/types/common.types';

interface IScheduledAppointment {
    _id: string,
    appointmentDate: string,
}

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

interface ITimeSectionProps {
    appointmentDate: Date
    setAppointmentDate: Dispatch<SetStateAction<Date | undefined>>
    sessionDuration: number,
    doctorId: string
}

const TimeSection = ({ appointmentDate, setAppointmentDate, sessionDuration, doctorId }: ITimeSectionProps) => {
    console.log(doctorId);

    const { data } = useQuery<IResponse<IScheduledAppointment[]>>({
        queryKey: ["appointments-by-id-with-filter", appointmentDate.toDateString(), doctorId, sessionDuration],
        queryFn: () => api.get(`/appointments/list/${doctorId}?date=${appointmentDate ? format(appointmentDate, "dd-MM-yyyy") : ''}`),
        enabled: (doctorId !== null && sessionDuration > 0 && appointmentDate !== undefined)
    })

    console.log(data);
    console.log(appointmentDate);


    const formattedTimeOptions = useMemo(() => {
        if (!data) {
            return {
                morningTimeOptions: [],
                afternoonTimeOptions: []
            };
        }
        const timeOptionDurationInHours = sessionDuration / 60;

        const timeOptionCount = Math.floor(
            (TIME_OPTION_SETTINGS.endTime - TIME_OPTION_SETTINGS.startTime) / timeOptionDurationInHours
        );

        const isScheduledTime = (formattedTime: string) => {
            if (!appointmentDate) return false;

            return data.data.some(appointment => {
                const appointmentDateItem = new Date(appointment.appointmentDate);
                const isSameAppointmentDay = isSameDay(appointmentDateItem, appointmentDate);

                if (!isSameAppointmentDay) return false;

                const formattedAppointmentTime = formatClockAndMinutesTimeFormat(
                    appointmentDateItem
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
    }, [sessionDuration, appointmentDate, data]);
    return (
        <div className='max-sm:row-start-1 max-sm:col-start-1 sm:border-s border-primary/20  w-full relative'>
            <div className="sm:h-full">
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
            </div>
        </div>
    )
}

export default TimeSection