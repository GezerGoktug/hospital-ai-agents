import { Calendar } from '@/components/ui/calendar';
import { forwardRef } from 'react';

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
                className="border-none! bg-transparent! w-full! flex-1"
                classNames={{
                    today: "bg-primary/15",
                    day_button: "hover:bg-primary/25 text-base",
                    month_caption: "text-lg!",
                    button_next: "hover:bg-primary/25 p-1 rounded-md",
                    button_previous: "hover:bg-primary/25 p-1 rounded-md"
                }}
            />
        </div>
    )
})

export default CalendarSection