import { ClipboardTextIcon, EyeIcon, InfoIcon } from '@phosphor-icons/react';
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from '../ui/popover';
import type { AppointmentProgressStateType, DoctorType } from '@/types';
import { memo, type CSSProperties } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation, useParams } from 'react-router-dom';
import type { IResponse } from '@/types/common.types';
import api from '@/lib/api';
import { APPOINTMENT_PROGRESS_INFORMATIONS } from '@/constants';
import { progressCalculator } from '@/lib/utils';

const AppointmentProgressPopover = memo(() => {
    const params = useParams();
    const { state } = useLocation();

    const { data } = useQuery<IResponse<AppointmentProgressStateType>>({
        queryKey: ["appointment-progress", params.threadId],
        queryFn: () => api.get(`/ai/support-agent/state/thread/${params.threadId}`),
        enabled: params.threadId !== undefined && state?.text === undefined,
        refetchOnWindowFocus: false
    });

    if (!data?.data) {
        return null;
    }

    const progressPercentage = progressCalculator(data.data).toFixed(0);

    if (+progressPercentage === 0) {
        return null;
    }

    return (
        <div className='absolute bottom-25 right-3 md:right-6'>
            <Popover>
                <PopoverTrigger asChild>
                    <div className="w-max sm:w-72 md:w-84 flex items-center gap-5 rounded-xl p-4 shadow--primary bg-blue-50 cursor-pointer">
                        <ClipboardTextIcon className='size-11 sm:hidden' />
                        <div className="absolute max-sm:bg-blue-50 max-sm:rounded-full max-sm:bottom-1.5 max-sm:right-1.5 sm:sticky size-9 sm:size-11 grid grid-cols-1 grid-rows-1">
                            <div className="absolute size-full rounded-full border-4 border-gray-200"></div>

                            <div className='absolute text-xs sm:text-sm -translate-1/2 top-1/2 left-1/2 font-medium'>
                                {progressPercentage}%
                            </div>

                            <div
                                style={{ "--progress": `${progressPercentage}%` } as CSSProperties}
                                className="transition-all absolute size-full rounded-full border-4 border-amber-500 mask-conic-from-[var(--progress)] mask-conic-to-[var(--progress)]">
                            </div>
                        </div>
                        <div className="flex-1 max-sm:hidden">
                            <p className="font-medium text-base">Appointment Progress</p>
                            <div className='flex items-center gap-2 text-sm'>
                                <EyeIcon />
                                Tap to view details
                            </div>
                        </div>
                    </div>
                </PopoverTrigger>
                <PopoverContent align="end" side='top' className='w-[calc(100vw-8px)] sm:min-w-84 xs:w-max rounded-xl p-0 shadow--primary ring-0 gap-0 bg-blue-50'>
                    <PopoverHeader>
                        <PopoverTitle className='border-b px-4 py-3 border-primary/10 flex items-center gap-2 text-lg'>
                            <InfoIcon />
                            Appointment Informations
                        </PopoverTitle>
                    </PopoverHeader>
                    <div className='flex flex-col pb-3'>
                        {APPOINTMENT_PROGRESS_INFORMATIONS.map((row, index) => {
                            const rowValue = row.value(data.data);
                            const isDoctorObject = row.isDoctorField && typeof rowValue === "object";
                            const Icon = row.icon;

                            return (
                                <div key={"appointment_progress_info_row_" + index} className='grid grid-cols-2 gap-x-3 xs:gap-x-5 gap-y-3 px-4 py-2 border-b border-primary/10 text-sm'>
                                    <div className='flex items-center gap-1 font-medium'>
                                        <Icon className='size-4' />
                                        {row.label}:
                                    </div>

                                    {isDoctorObject ? (
                                        <div className='flex items-center gap-3 xs:-translate-x-3'>
                                            <img
                                                src={(rowValue as Omit<DoctorType, "sessionDuration">).image}
                                                className='max-xs:hidden size-8 rounded-full outline-2 outline-offset-2 outline-primary'
                                                alt="Doctor"
                                            />
                                            <div>
                                                <p className='font-semibold'>
                                                    {(rowValue as Omit<DoctorType, "sessionDuration">).firstName} {(rowValue as Omit<DoctorType, "sessionDuration">).lastName}
                                                </p>
                                                <p>
                                                    {(rowValue as Omit<DoctorType, "sessionDuration">).jobTitle}
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div>
                                            {rowValue as string}
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    )
})

export default AppointmentProgressPopover;