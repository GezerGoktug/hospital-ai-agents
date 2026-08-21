import { APPOINTMENT_PROGRESS_INFORMATIONS } from "@/constants";
import api from "@/lib/api";
import { progressCalculator } from "@/lib/utils";
import type { AppointmentProgressStateType, DoctorType } from "@/types";
import type { IResponse } from "@/types/common.types";
import { InfoIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";

interface IAppointmentInformationsBlockProps {
    isLoading?: boolean
}

const AppointmentInformationsBlock = ({ isLoading = false }: IAppointmentInformationsBlockProps) => {
    const params = useParams();

    const { data } = useQuery<IResponse<AppointmentProgressStateType>>({
        queryKey: ["appointment-progress", params.threadId],
        queryFn: () => api.get(`/ai/support-agent/state/thread/${params.threadId}`),
        enabled: params.threadId !== undefined,
        refetchOnWindowFocus: false
    });

    if (isLoading) {
        return (
            <div className="flex gap-7 mx-2">
                <div className="max-w-full min-[500px]:max-w-[85%]  md:max-w-[75%] lg:max-w-[60%] flex-1 relative z-10 min-[500px]:ms-17 md:ms-19">
                    <h4 className='flex items-center gap-3 mb-4 font-bold text-2xl text-third'>
                        <div className='size-8 p-2 bg-third flex items-center justify-center text-white rounded-lg'>
                            <InfoIcon />
                        </div>
                        Appointment Informations
                    </h4>
                    <div className='flex flex-col rounded-xl shadow--primary bg-blue-50 text-foreground/70'>
                        {APPOINTMENT_PROGRESS_INFORMATIONS.map((row, index) => {
                            const Icon = row.icon;

                            return (
                                <div key={"appointment_progress_info_row_skeleton_" + index} className='grid grid-cols-2 gap-x-3 xs:gap-x-5 gap-y-3 last:border-b-0 px-4 py-2 border-b border-primary/10 text-sm'>
                                    <div className='flex items-center gap-1 font-semibold'>
                                        <Icon className="size-4" />
                                        {row.label}:
                                    </div>
                                    <div className='animate-pulse bg-foreground/10 h-4 w-2/3 rounded' />
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
        )
    }

    if (!data?.data) {
        return null;
    }

    const progressPercentage = progressCalculator(data.data).toFixed(0);

    if (+progressPercentage === 0) {
        return null;
    }
    return (
        <div className="flex gap-7 mx-2">
            <div className="max-w-full min-[500px]:max-w-[85%]  md:max-w-[75%] lg:max-w-[60%] flex-1 relative z-10 min-[500px]:ms-17 md:ms-19">
                <h4 className='flex items-center gap-3 mb-4 font-bold text-2xl text-third'>
                    <div className='size-8 p-2 bg-third flex items-center justify-center text-white rounded-lg'>
                        <InfoIcon />
                    </div>
                    Appointment Informations
                </h4>
                <div className='flex flex-col rounded-xl shadow--primary bg-blue-50 text-foreground/70'>
                    {APPOINTMENT_PROGRESS_INFORMATIONS.map((row, index) => {
                        const rowValue = row.value(data.data);
                        const isDoctorObject = row.isDoctorField && typeof rowValue === "object";
                        const Icon = row.icon;

                        return (
                            <div key={"appointment_progress_info_row_" + index} className='grid grid-cols-2 gap-x-3 xs:gap-x-5 gap-y-3 last:border-b-0 px-4 py-2 border-b border-primary/10 text-sm'>
                                <div className='flex items-center gap-1 font-semibold'>
                                    <Icon className="size-4" />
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
            </div>
        </div>
    )
}

export default AppointmentInformationsBlock