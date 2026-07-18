import { Button } from "@/components/ui/button";
import { ArrowCounterClockwiseIcon, ChatTeardropDotsIcon, XCircleIcon } from "@phosphor-icons/react";

const ErrorBlock = ({ error, refetch }: { error: string, refetch: () => void }) => {
    return (
        <div className='flex flex-col gap-1 items-center mt-8 shadow--primary w-3/4 mx-auto py-10 px-5 rounded-xl'>
            <div className='relative'>
                <ChatTeardropDotsIcon weight='fill' className='size-18' />
                <XCircleIcon weight='fill' className='size-8 -right-2 bottom-0 text-destructive absolute' />
            </div>
            <h6 className='text-2xl font-bold'>Error</h6>
            <p className='text-foreground/70'>
                {error || "An error occurred while send message to agent."}
            </p>
            <Button onClick={() => refetch()} variant="destructive" className='mt-2 text-base py-5 px-6'>
                <ArrowCounterClockwiseIcon className='size-4' />
                Refresh
            </Button>
        </div>
    )
}

export default ErrorBlock