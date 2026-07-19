import { Calendar } from '@/components/ui/calendar';
import { forwardRef } from 'react';
import { toast } from 'sonner';

interface ICalendarSectionProps {
    appointmentDate: Date
    handleSetDate: (date: Date | undefined) => void
}
const CalendarSection = forwardRef<HTMLDivElement, ICalendarSectionProps>(({ handleSetDate, appointmentDate }, ref) => {
    return (
        <div ref={ref} className='max-sm:row-start-1 max-sm:col-start-1'>
            <Calendar
                mode="single"
                selected={appointmentDate}
                captionLayout="dropdown"
                onSelect={(e) => handleSetDate(e)}
                disabled={(date) => date.getTime() < (new Date()).getTime() || date.getDay() === 0 || date.getDay() === 6}
                onDisableDayClick={(configs, e) => {
                    const { day } = configs
                    e.stopPropagation();
                    e.preventDefault();

                    const isWeekend = day.date.getDay() === 0 || day.date.getDay() === 6
                    const isPast = day.date < new Date(new Date().setHours(0, 0, 0, 0))

                    let message = "This date cannot be selected"
                    if (isWeekend) message = "We cannot serve on weekends"
                    else if (isPast) message = "Appointments cannot be scheduled for past days"

                    toast.error(message);
                }}
                className="border-none! bg-transparent! w-full! flex-1"
                classNames={{
                    today: "bg-primary/15",
                    day_button: "hover:bg-primary/25 text-base",
                    month_caption: "text-lg!",
                    button_next: "hover:bg-primary/25 p-1 rounded-md",
                    button_previous: "hover:bg-primary/25 p-1 rounded-md",
                }}
            />
        </div>
    )
})

export default CalendarSection