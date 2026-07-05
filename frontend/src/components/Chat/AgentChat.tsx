import { PlusCircleIcon } from '@phosphor-icons/react';
import { useLocation, useParams } from 'react-router-dom'
import ChatInput from '../common/ChatInput';
import { useState } from 'react';
import { GoogleGeminiIcon } from '../icons';
import { doctors, messages, scheduledAppointments } from '@/mocks';
import AgentChatSelectAppointmentDateBlock from './AgentChatBlocks/SelectAppointmentDateBlock/SelectAppointmentDateBlock';
import AgentChatSelectDoctorBlock from './AgentChatBlocks/SelectDoctorBlock';
import AgentChatMessageBlock from './AgentChatBlocks/MessageBlock';

const AgentChat = () => {
  const params = useParams();
  const { state } = useLocation();
  const [text, setText] = useState("");

  console.log(state.text);
  console.log(params.threadId);

  return (
    <div className="bg-radial-[at_50%_100%]  from-primary/15 to-white h-screen  w-screen  flex   justify-center">
      <div className='w-[95%] md:w-[760px] lg:w-250 xl:w-270'>
        <div className='relative h-screen w-full'>
          <header className='sticky z-40 mb-6 top-3 left-0 right-0 px-4 py-4 flex items-center justify-between shadow--primary bg-blue-50 rounded-4xl'>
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

          </header>
          <main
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
            {messages.map((msg, index) => (
              <AgentChatMessageBlock key={`agent_chat_msg_` + index} msg={msg} />
            ))}
            {/* Loading Message */}
            <AgentChatMessageBlock isLoading={true} />
            {/* Doctor Select  */}
            <AgentChatSelectDoctorBlock doctors={doctors} onSelectDoctor={(dt) => console.log(dt)} />
            {/* Select Appointment Date  */}
            <AgentChatSelectAppointmentDateBlock scheduledAppointmentDates={scheduledAppointments} onSelectAppointmentDate={(date) => console.log(date)} sessionDuration={20} />
          </main>
          <div className='absolute bottom-5 left-0 right-0 px-0 md:px-4 w-full z-10'>
            <ChatInput onChange={(e) => setText(e.target.value)} value={text} inputGroupClassname='ps-6 mt-0' />
          </div>
        </div>

      </div>
    </div >
  )
}

export default AgentChat