import { CaretLeftIcon, CaretRightIcon, ClockIcon, PlusCircleIcon } from '@phosphor-icons/react';
import { useParams } from 'react-router-dom'
import ChatInput from '../common/ChatInput';
import { useState } from 'react';
import { GoogleGeminiIcon } from '../icons';

const AgentChat = () => {
  const params = useParams();

  const [text, setText] = useState("")

  return (
    <div className="bg-radial-[at_50%_100%]  from-primary/15 to-white h-screen  w-screen  flex   justify-center">
      <div className='w-[95%] md:w-[760px] lg:w-250 xl:w-270'>
        <div className='relative h-screen md:ps-4 w-full'>
          <div className='sticky z-40 mb-6 top-3 left-0 right-0 px-4 py-4 flex items-center justify-between shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),0px_1px_0px_0px_rgba(3,95,255,0.02),0px_0px_0px_1px_rgba(18,105,255,0.08)] bg-blue-50 rounded-4xl'>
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
            className='flex flex-col pt-12 pb-32 gap-4 w-full max-h-[calc(100vh-154px)] overflow-y-auto pe-2 xs:pe-4 hidden-scroll xs:custom-scroll masking-bottom
          '>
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
                          "shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),0px_1px_0px_0px_rgba(3,95,255,0.02),0px_0px_0px_1px_rgba(18,105,255,0.08)] bg-blue-50 text-foreground/70"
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
                <p className="space-y-2  shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),0px_1px_0px_0px_rgba(3,95,255,0.02),0px_0px_0px_1px_rgba(18,105,255,0.08)] bg-blue-50 text-foreground/70 p-3 rounded-xl">
                  <div className='animate-pulse bg-foreground/10 h-3 rounded ' />
                  <div className='animate-pulse bg-foreground/10 h-3 rounded ' />
                  <div className='animate-pulse bg-foreground/10 h-3 rounded ' />

                </p>
              </div>

            </div>
          </div>
          <div className='absolute bottom-5 left-0 right-0 px-0 md:px-4 w-full z-10'>
            <ChatInput onChange={(e) => setText(e.target.value)} value={text} inputGroupClassname='ps-6 mt-0' />
          </div>
        </div>

      </div>
    </div>
  )
}

export default AgentChat