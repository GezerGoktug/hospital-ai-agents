import { CursorIcon, EyeIcon, StethoscopeIcon } from "@phosphor-icons/react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { memo } from "react";
import type { DoctorType } from "@/types";

interface IAgentChatSelectDoctorBlockProps {
    doctors: DoctorType[];
    onSelectDoctor: (doctor: DoctorType) => void;
    isLoading?: boolean
}

const AgentChatSelectDoctorBlock = memo(({ doctors = [], onSelectDoctor = f => f, isLoading = false }: IAgentChatSelectDoctorBlockProps) => {

    if (isLoading) {
        return (
            <div className="flex gap-7 mx-2 mb-20  ">
                <div className="max-w-full min-[500px]:max-w-[85%]  md:max-w-[85%] lg:max-w-[60%] flex-1 relative z-10 min-[500px]:ms-19 md:ms-21 ">
                    <h4 className='flex items-center gap-3 mb-3 font-bold text-2xl text-third'>
                        <div className='size-8 p-2 bg-third flex items-center justify-center text-white rounded-lg'>
                            <StethoscopeIcon />
                        </div>
                        Select Doctor
                    </h4>
                    <Carousel >
                        <CarouselContent className='py-1 -ml-1 xs:-ml-2 pe-1'>
                            {
                                [0, 1, 2, 3, 4, 5].map((item) => (
                                    <CarouselItem key={`select_doctor_item_skeleton_` + item} className='basis-1/2 md:basis-1/3 pl-2 xs:pl-3 pe-1'>
                                        <div className='shadow--primary p-3 rounded-lg bg-blue-50'>
                                            <div className='rounded-lg outline-2 outline-primary/20 outline-offset-2 w-full h-40 animate-pulse bg-foreground/10' />
                                            <div className='animate-pulse my-3 w-[90%] rounded-lg h-4 bg-foreground/10' />

                                            <div className='animate-pulse w-[70%] mb-3 rounded-lg h-4 bg-foreground/10' />
                                            <div className='animate-pulse w-[75%] rounded-lg h-4 bg-foreground/10' />

                                            <div className='flex items-center mt-2'>
                                                <Tooltip>
                                                    <TooltipTrigger>
                                                        <Button size="icon-lg" className='bg-third hover:bg-third/90'>
                                                            <EyeIcon />
                                                        </Button>
                                                    </TooltipTrigger>
                                                    <TooltipContent side='bottom'>
                                                        <p>View Details</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                                <Button size="lg" className='flex-1 font-semibold items-center'>
                                                    <CursorIcon className='size-4' />
                                                    <span className='leading-0 text-base'>
                                                        Select
                                                    </span>
                                                </Button>
                                            </div>
                                        </div>
                                    </CarouselItem>
                                ))
                            }
                        </CarouselContent>
                        <CarouselPrevious size="icon-lg" className='size-10 text-white hover:text-white bg-third hover:bg-third/90 rounded-lg   left-1/24 xs:left-1/2 -bottom-[120%]' />
                        <CarouselNext size="icon-lg" className='size-10 text-white hover:text-white bg-third hover:bg-third/90  rounded-lg translate-x-12 left-1/24 xs:left-1/2 -bottom-[120%]' />
                    </Carousel>
                </div>
            </div >
        )
    }

    return (
        <div className="flex gap-7 mx-2 mb-20  ">
            <div className="max-w-full min-[500px]:max-w-[85%]  md:max-w-[85%] lg:max-w-[60%] flex-1 relative z-10 min-[500px]:ms-19 md:ms-21 ">
                <h4 className='flex items-center gap-3 mb-3 font-bold text-2xl text-third'>
                    <div className='size-8 p-2 bg-third flex items-center justify-center text-white rounded-lg'>
                        <StethoscopeIcon />
                    </div>
                    Select Doctor
                </h4>
                {doctors.length > 0 ?
                    <Carousel >
                        <CarouselContent className='py-1 -ml-1 xs:-ml-2 pe-1'>
                            {
                                doctors.map((doctor) => (
                                    <CarouselItem key={`select_doctor_item_` + doctor._id} className='basis-1/2 md:basis-1/3 pl-2 xs:pl-3 pe-1'>
                                        <div className='shadow--primary p-3 rounded-lg bg-blue-50'>
                                            <img
                                                src={doctor.image}
                                                className='rounded-lg outline-2 outline-primary/20 outline-offset-2 object-cover w-full' alt={doctor.firstName + " " + doctor.lastName}
                                            />
                                            <h6 className='mt-3 font-semibold'>
                                                {doctor.firstName} {doctor.lastName}
                                            </h6>
                                            <p className='text-sm'>
                                                {doctor.jobTitle}
                                            </p>
                                            <div className='italic text-sm font-semibold text-third'>
                                                {doctor.sessionDuration} minutes
                                            </div>
                                            <div className='flex items-center mt-2'>
                                                <Tooltip>
                                                    <TooltipTrigger>
                                                        <Button size="icon-lg" className='bg-third hover:bg-third/90'>
                                                            <EyeIcon />
                                                        </Button>
                                                    </TooltipTrigger>
                                                    <TooltipContent side='bottom'>
                                                        <p>View Details</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                                <Button onClick={() => onSelectDoctor(doctor)} size="lg" className='flex-1 font-semibold items-center'>
                                                    <CursorIcon className='size-4' />
                                                    <span className='leading-0 text-base'>
                                                        Select
                                                    </span>
                                                </Button>
                                            </div>
                                        </div>
                                    </CarouselItem>
                                ))
                            }
                        </CarouselContent>
                        <CarouselPrevious size="icon-lg" className='size-10 text-white hover:text-white bg-third hover:bg-third/90 rounded-lg   left-1/24 xs:left-1/2 -bottom-[120%]' />
                        <CarouselNext size="icon-lg" className='size-10 text-white hover:text-white bg-third hover:bg-third/90  rounded-lg translate-x-12 left-1/24 xs:left-1/2 -bottom-[120%]' />
                    </Carousel>
                    : <div>
                        Not found anything doctor
                    </div>
                }
            </div>
        </div >
    );
});

export default AgentChatSelectDoctorBlock;
