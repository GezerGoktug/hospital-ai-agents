import { useParams } from 'react-router-dom'

const AgentChat = () => {
  const params = useParams();

  return (
    <div className="bg-radial-[at_50%_100%]  from-primary/15 overflow-x-hidden to-white h-screen  w-screen  flex   justify-center">
      <div className='w-[95%] md:w-[760px] lg:w-250 xl:w-270 relative z-10'>
        {params.threadId}
      </div>
    </div>
  )
}

export default AgentChat