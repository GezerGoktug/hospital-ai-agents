import { CalendarIcon, CalendarXIcon, CaretLeftIcon, CaretRightIcon, ClockIcon, CursorIcon, DotOutlineIcon, EyeIcon, PlusCircleIcon, StethoscopeIcon } from '@phosphor-icons/react';
import { useParams } from 'react-router-dom'
import ChatInput from '../common/ChatInput';
import { useState } from 'react';
import { GoogleGeminiIcon } from '../icons';
import { Button } from '../ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '../ui/carousel';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { Calendar } from '../ui/calendar';
import { Badge } from '../ui/badge';
import useMediaQuery from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { AnimatePresence, motion } from "framer-motion"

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

const AgentChat = () => {
  const params = useParams();

  const [text, setText] = useState("");
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [time, setTime] = useState(null);
  const isNotMobilePhone = useMediaQuery({ minWidth: 640 });
  const [tabValue, setTabValue] = useState({ tab: "date", tabId: 1, direction: 0 });

  const switchTab = async (newTabValue: "date" | "time", tabId: number) => {
    const newDirection = tabId > tabValue.tabId ? 1 : -1; // right / left
    setTabValue({ direction: newDirection, tabId, tab: newTabValue });
  }

  return (
    <div className="bg-radial-[at_50%_100%]  from-primary/15 to-white h-screen  w-screen  flex   justify-center">
      <div className='w-[95%] md:w-[760px] lg:w-250 xl:w-270'>
        <div className='relative h-screen w-full'>
          <div className='sticky z-40 mb-6 top-3 left-0 right-0 px-4 py-4 flex items-center justify-between shadow--primary bg-blue-50 rounded-4xl'>
            <div className='flex items-center gap-2'>
              <GoogleGeminiIcon className="bg-linear-to-br from-third/90 to-primary backdrop-blur-2xl text-white size-6 xs:size-8 p-1 xs:p-1.5 rounded-lg xs:rounded-xl" />
              <span className='font-bold text-lg xs:text-xl bg-clip-text text-transparent bg-linear-to-r from-third/90 to-primary'>
                Hospital Agent
              </span>
            </div>
            <div className='flex items-center gap-2 cursor-pointer'>
              <PlusCircleIcon className='text-foreground/90' size={32} weight="fill" />
              <span className='max-xs:hidden font-medium'>New Chat</span>
            </div>

          </div>
          <div
            onScroll={(e) => {
              if (e.currentTarget.scrollTop < 5) {
                e.currentTarget.classList.remove("masking-top")
              }
              else {
                e.currentTarget.classList.add("masking-top")
              }
            }}
            className='flex flex-col pt-12 pb-32 gap-4 w-full max-h-[calc(100vh-154px)] overflow-y-auto max-xs:overflow-x-hidden  -me-2 xs:-me-4 pe-2 xs:pe-4 hidden-scroll xs:custom-scroll masking-bottom'
          >
            {/* Agent and Human Messages */}
            {
              Array.from({ length: 7 }, (_, i) => i).map((item) => {
                const evenNum = item % 2 === 0;
                return (
                  <div className={`flex ${evenNum ? "gap-7" : "gap-3"} mx-2`}>
                    {
                      evenNum &&
                      <div className='relative mb-auto z-0'>
                        <img src="/agent.png" className='outline-2 outline-primary  outline-offset-2 size-7 xs:size-9 md:size-12 object-cover object-top rounded-full -z-1' alt="" />
                        <GoogleGeminiIcon className="absolute -left-2 -bottom-2 bg-linear-to-br from-third/90 to-primary backdrop-blur-2xl text-white size-5 md:size-6 p-1 rounded-lg z-10" />
                      </div>
                    }
                    <div className={`${evenNum ? "" : "ms-auto"} max-w-[95%] xs:max-w-[85%] md:max-w-[75%] lg:max-w-[60%] flex-1 relative z-10`}>
                      {
                        evenNum ? (
                          <CaretLeftIcon
                            className='absolute -left-[21.5px] scale-y-75 top-1 size-9 -z-10 drop-shadow-[-1.1px_0px_0px_rgba(18,105,255,0.1)] text-blue-50 z-10'
                            weight="fill"
                          />
                        ) : (
                          <CaretRightIcon
                            className='text-primary absolute -right-[22px] scale-y-75 top-1 size-9 -z-10 '
                            weight="fill" />
                        )
                      }
                      <p className={`
                        ${evenNum ?
                          "shadow--primary bg-blue-50 text-foreground/70"
                          : "shadow-lg shadow-primary/20 bg-primary text-white"
                        }
                         p-3 rounded-xl text-sm md:text-base
                         `}>
                        Lorem ipsum dolor sit amet consectetur adipisicing elit. Molestiae unde iusto corrupti beatae odio, aliquam, facere voluptate, qui facilis at alias. Quam, reiciendis maxime ab molestiae adipisci consequatur voluptatibus dolorem!
                      </p>
                      <div className={`flex items-center ${evenNum ? "ms-3" : "justify-end me-3"} gap-2  mt-1.5`}>
                        <ClockIcon size={15} />
                        <span className='text-sm text-foreground/70'>
                          a seconds ago
                        </span>
                      </div>
                    </div>

                  </div>
                )
              })
            }
            {/* Loading Message */}
            <div className="flex gap-7 mx-2">
              <div className='relative mb-auto z-0'>
                <img src="/agent.png" className='outline-2 outline-primary  outline-offset-2 size-7 xs:size-9 md:size-12 object-cover object-top rounded-full -z-1' alt="" />
                <GoogleGeminiIcon className="absolute -left-2 -bottom-2 bg-linear-to-br from-third/90 to-primary backdrop-blur-2xl text-white size-5 md:size-6 p-1 rounded-lg z-10" />
              </div>
              <div className="max-w-[95%] xs:max-w-[85%] md:max-w-[75%] lg:max-w-[60%] flex-1 relative z-10">
                <CaretLeftIcon
                  className='absolute -left-[21.5px] scale-y-75 top-1 size-9 -z-10 drop-shadow-[-1.1px_0px_0px_rgba(18,105,255,0.1)]   text-blue-50 z-10'
                  weight="fill"
                />
                <p className="space-y-2  shadow--primary bg-blue-50 text-foreground/70 p-3 rounded-xl">
                  <div className='animate-pulse bg-foreground/10 h-3 rounded ' />
                  <div className='animate-pulse bg-foreground/10 h-3 rounded ' />
                  <div className='animate-pulse bg-foreground/10 h-3 rounded ' />
                </p>
              </div>

            </div>
            {/* Doctor Select  */}
            <div className="flex gap-7 mx-2 mb-20  ">
              <div className="max-w-full min-[500px]:max-w-[85%]  md:max-w-[85%] lg:max-w-[60%] flex-1 relative z-10 min-[500px]:ms-19 md:ms-21 ">
                <h4 className='flex items-center gap-3 mb-3 font-bold text-2xl text-third'>
                  <div className='size-8 p-2 bg-third flex items-center justify-center text-white rounded-lg'>
                    <StethoscopeIcon />
                  </div>
                  Select Doctor
                </h4>
                <Carousel>
                  <CarouselContent className='py-1 -ml-1 xs:-ml-2 pe-1'>
                    {
                      [0, 1, 2, 3, 4, 5].map(() => (
                        <CarouselItem className='basis-1/2 md:basis-1/3 pl-2 xs:pl-3 pe-1'>
                          <div className='shadow--primary p-3 rounded-lg bg-blue-50'>
                            <img src="https://randomuser.me/api/portraits/men/32.jpg" className='rounded-lg outline-2 outline-primary/20 outline-offset-2 object-cover w-full' alt="" />
                            <h6 className='mt-3 font-semibold'>
                              James Wilson
                            </h6>
                            <p className='text-sm'>
                              Senior Orthodontist
                            </p>
                            <div className='italic text-sm font-semibold text-third'>
                              30 minutes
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

            </div>
            {/* Select Appointment Date  */}
            <div className="flex gap-7 mx-2">
              <div className="max-w-full min-[500px]:max-w-[95%]  md:max-w-[85%] lg:max-w-[60%] flex-1 relative z-10 min-[500px]:ms-19 md:ms-21">
                <h4 className='flex items-center gap-3 mb-9 font-bold text-2xl text-third'>
                  <div className='size-8 p-2 bg-third flex items-center justify-center text-white rounded-lg'>
                    <CalendarIcon />
                  </div>
                  Select Appointment Date
                </h4>
                <div className='max-sm:flex mx-4 gap-5 hidden items-center  sm:hidden'>
                  <div
                    onClick={async () => await switchTab("date", 1)}
                    className={cn(
                      "transition-all calendar-tab relative flex-1 py-2 cursor-pointer rounded-t-lg flex items-center justify-center gap-2 font-medium",
                      (tabValue.tab === "date") ? "bg-primary/20 text-third selected-tab" : "bg-blue-50 border-t border-x border-primary/10"
                    )}>
                    <CalendarIcon size={20} />
                    Date
                  </div>
                  <div
                    onClick={async () => await switchTab("time", 2)}
                    className={cn(
                      "transition-all calendar-tab relative flex-1 py-2 cursor-pointer rounded-t-lg flex items-center justify-center gap-2 font-medium",
                      (tabValue.tab === "time") ? "bg-primary/20 text-third selected-tab" : "bg-blue-50 border-t border-x border-primary/10"
                    )}>
                    <ClockIcon size={20} />
                    Times
                  </div>
                </div>
                <div className='overflow-x-hidden grid max-sm:grid-rows-[1fr_auto] grid-cols-1 sm:grid-cols-2 bg-blue-50 shadow--primary rounded-b-lg rounded-lg'>
                  <AnimatePresence initial={false} custom={tabValue.direction}>
                    {(isNotMobilePhone || tabValue.tab === "date") &&
                      <motion.div
                        key="date-tab"
                        custom={tabValue.direction}
                        variants={isNotMobilePhone ? {} : variants}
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
                          selected={date}
                          captionLayout="dropdown"
                          onSelect={(e) => {
                            setDate(e);
                            switchTab("time", 2);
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
                    {(isNotMobilePhone || tabValue.tab === "time") &&
                      <div className='max-sm:row-start-1 max-sm:col-start-1 sm:border-s border-primary/20  w-full relative'>
                        <motion.div
                          key="time-tab"
                          custom={tabValue.direction}
                          variants={isNotMobilePhone ? {} : variants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          transition={{
                            x: { ease: "linear", duration: 0.3 }
                          }}
                        >
                          <div className='px-4 flex justify-between items-center  sm:sticky top-0 left-0 right-0 bg-blue-50 max-sm:rounded-t-lg rounded-se-lg border-b border-primary/20'>
                            <h4 className='flex items-center gap-3 mb-3 font-bold mt-3 text-third'>
                              <ClockIcon />
                              Times
                            </h4>
                            {date &&
                              <Badge className='text-sm font-semibold'>
                                {format(date, 'yyyy.MM.dd')}
                              </Badge>
                            }
                          </div>
                          {date &&
                            <div className=' px-4 pt-2 sm:overflow-y-auto custom-scroll sm:max-h-72 sm:min-h-72 pb-6'>
                              <div className='text-sm flex items-center text-third  '>
                                <DotOutlineIcon />
                                Morning
                              </div>
                              <div className='grid grid-cols-3 justify-between gap-4 mt-2'>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  9.00
                                </Button>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  9.30
                                </Button>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  10.00
                                </Button>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  10.30
                                </Button>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  11.00
                                </Button>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  11.30
                                </Button>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  12.00
                                </Button>
                              </div>
                              <div className='text-sm flex items-center text-third mt-2'>
                                <DotOutlineIcon />
                                Afternoon
                              </div>
                              <div className='grid grid-cols-3 justify-between gap-4 mt-2'>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  12.00
                                </Button>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  12.30
                                </Button>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  13.00
                                </Button>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  13.30
                                </Button>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  14.00
                                </Button>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  14.30
                                </Button>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  15.00
                                </Button>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  15.30
                                </Button>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  16.00
                                </Button>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  16.30
                                </Button>
                                <Button className='bg-primary/10 border-none w-full hover:bg-primary/20 text-third rounded-lg p-4 text-sm tracking-wide cursor-pointer shadow--primary font-medium'>
                                  17.00
                                </Button>
                              </div>
                            </div>
                          }
                          {/* No Time Selected  */}
                          {!date && <div className='flex items-center justify-center h-72 sm:h-full'>
                            <div className='flex flex-col items-center text-center gap-2'>
                              <CalendarXIcon size={50} className='text-third' />
                              <h6 className='text-third font-semibold'>No Date Selected</h6>
                              <p className='text-sm'>Please select a date from the left side.</p>

                            </div>

                          </div>}

                        </motion.div>
                      </div>
                    }

                  </AnimatePresence>
                  <AnimatePresence initial={false}>
                    {(isNotMobilePhone || tabValue.tab === "date") &&
                      <motion.div className='sm:col-span-2 border-t px-6 py-4  border-primary/20 z-50'>
                        <div className='flex flex-wrap gap-4'>
                          <Button className='text-sm px-3 py-3 rounded-base cursor-pointer bg-third hover:bg-third/90 hover:text-white text-white'>
                            Today
                          </Button>
                          <Button className='text-sm px-3 py-3 rounded-base cursor-pointer bg-third hover:bg-third/90 hover:text-white text-white'>
                            Tomorrow
                          </Button>
                          <Button className='text-sm px-3 py-3 rounded-base cursor-pointer bg-third hover:bg-third/90 hover:text-white text-white'>
                            In 3 Days
                          </Button>
                          <Button className='text-sm px-3 py-3 rounded-base cursor-pointer bg-third hover:bg-third/90 hover:text-white text-white'>
                            In a week
                          </Button>
                          <Button className='text-sm px-3 py-3 rounded-base cursor-pointer bg-third hover:bg-third/90 hover:text-white text-white'>
                            In 2 week
                          </Button>
                        </div>
                      </motion.div>
                    }
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
          <div className='absolute bottom-5 left-0 right-0 px-0 md:px-4 w-full z-10'>
            <ChatInput onChange={(e) => setText(e.target.value)} value={text} inputGroupClassname='ps-6 mt-0' />
          </div>
        </div>

      </div>
    </div >
  )
}

export default AgentChat