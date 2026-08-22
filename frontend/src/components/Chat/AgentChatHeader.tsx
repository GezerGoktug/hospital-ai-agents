import { Link } from 'react-router-dom'
import { GoogleGeminiIcon } from '../icons'
import { PlusCircleIcon } from '@phosphor-icons/react'
import { v4 as uuidv4 } from "uuid";

const AgentChatHeader = () => {
    return (
        <header className='sticky z-40 mb-6 top-3 left-0 right-0 px-4 py-4 flex items-center justify-between shadow--primary bg-blue-50 rounded-4xl'>
            <Link to="/support-agent">
                <div className='flex items-center gap-2'>
                    <GoogleGeminiIcon className="bg-linear-to-br from-third/90 to-primary backdrop-blur-2xl text-white size-6 xs:size-8 p-1 xs:p-1.5 rounded-lg xs:rounded-xl" />
                    <span className='font-bold text-lg xs:text-xl bg-clip-text text-transparent bg-linear-to-r from-third/90 to-primary'>
                        Hospital Agent
                    </span>
                </div>
            </Link>
            <Link to={`/support-agent/chat/${uuidv4()}`}>
                <div className='flex items-center gap-2 cursor-pointer'>
                    <PlusCircleIcon className='text-foreground/90' size={32} weight="fill" />
                    <span className='max-xs:hidden font-medium'>New Chat</span>
                </div>
            </Link>

        </header>
    )
}

export default AgentChatHeader