import { MarkdownProviderWithGenerateEffect } from "@/components/common/MarkdownProviderWithGenerateEffect";
import { GoogleGeminiIcon } from "@/components/icons";
import { formatMessageCreatedDate } from "@/lib/utils";
import type { IAgentMessage } from "@/types";
import { CaretLeftIcon, CaretRightIcon, ClockIcon } from "@phosphor-icons/react";
import { memo } from "react";

type MessageFieldType = Pick<IAgentMessage, "type" | "createdAt" | "message" | "isNewMessageAtRecent">

interface IMessageBlockProps {
    isLoading?: boolean
    message?: MessageFieldType,
    loadingMsgType?: "ai" | "human"
}

const MessageBlock = memo(({
    message,
    loadingMsgType = "ai",
    isLoading = false
}: IMessageBlockProps) => {
    if (isLoading) {
        return (
            <div className={`grid ${loadingMsgType === "ai" ? "gap-5 sm:gap-7 grid-cols-[auto_1fr]" : "gap-3 grid-cols-[auto] ms-auto"} w-[95%] xs:w-[90%] min-[500px]:w-[85%] md:w-[75%] lg:w-[60%] mx-2`}>
                {
                    loadingMsgType === "ai" &&
                    <div className='relative mb-auto z-0'>
                        <img src="/agent.png" className='outline-2 outline-primary  outline-offset-2 size-7 xs:size-9 md:size-12 object-cover object-top rounded-full -z-1' alt="" />
                        <GoogleGeminiIcon className="absolute -left-2 -bottom-2 bg-linear-to-br from-third/90 to-primary backdrop-blur-2xl text-white size-5 md:size-6 p-1 rounded-lg z-10" />
                    </div>
                }
                <div className="relative z-10 ">
                    {
                        loadingMsgType === "ai" ? (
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
                    <div className={`${loadingMsgType === "ai"
                        ? "shadow--primary bg-blue-50"
                        : "shadow-lg shadow-primary/20 bg-primary"
                        } p-3 rounded-xl space-y-2  shadow--primary bg-blue-50 `}
                    >
                        <div className={`animate-pulse ${loadingMsgType === "ai" ? "bg-foreground/10" : "bg-foreground/30"} h-3 rounded`} />
                        <div className={`animate-pulse ${loadingMsgType === "ai" ? "bg-foreground/10" : "bg-foreground/30"} h-3 rounded`} />
                        <div className={`animate-pulse ${loadingMsgType === "ai" ? "bg-foreground/10" : "bg-foreground/30"} h-3 rounded`} />
                    </div>
                    <div className={`flex items-center ${loadingMsgType === "ai" ? "ms-3" : "justify-end me-3"} gap-2  mt-1.5`}>
                        <ClockIcon size={15} />
                        <span className='text-sm text-foreground/70'>
                            <div className='animate-pulse bg-foreground/10 w-24 h-3 rounded ' />
                        </span>
                    </div>
                </div>

            </div>
        )
    }

    if (!message) {
        return null;
    }

    return (
        <div className={`grid ${message.type !== "human" ? "gap-5 sm:gap-7 grid-cols-[auto_1fr]" : "gap-3 grid-cols-[auto] ms-auto"} max-w-[95%] xs:max-w-[90%] min-[500px]:max-w-[85%] md:max-w-[75%] lg:max-w-[60%] mx-2`}>
            {
                message.type !== "human" &&
                <div className='relative mb-auto z-0'>
                    <img src="/agent.png" className='outline-2 outline-primary outline-offset-2 size-7 xs:size-9 md:size-12 object-cover object-top rounded-full' alt="Agent" />
                    <GoogleGeminiIcon className="absolute -left-2 -bottom-2 bg-linear-to-br from-third/90 to-primary backdrop-blur-2xl text-white size-5 md:size-6 p-1 rounded-lg z-10" />
                </div>
            }

            <div className="relative z-10">
                {message.type !== "human" ? (
                    <CaretLeftIcon className='absolute -left-[21.5px] scale-y-75 top-1 size-9 z-10  drop-shadow-[-1.1px_0px_0px_rgba(18,105,255,0.1)] text-blue-50' weight="fill" />
                ) : (
                    <CaretRightIcon className='text-primary absolute -right-[22px] scale-y-75 top-1 size-9 -z-10' weight="fill" />
                )}

                <div className={`${message.type !== "human"
                    ? "shadow--primary bg-blue-50 text-foreground/70 [&_span]:text-foreground/70"
                    : "shadow-lg shadow-primary/20 bg-primary text-white [&_span]:text-white ms-auto"
                    } p-3 rounded-xl text-sm md:text-base w-fit max-w-full min-h-12`}
                >
                    <MarkdownProviderWithGenerateEffect
                        animateText={message.type !== "human" && message.isNewMessageAtRecent}
                        content={message.message}
                    />
                </div>

                <div className={`flex items-center ${message.type !== "human" ? "ms-3" : "justify-end me-3"} gap-2 mt-1.5`}>
                    <ClockIcon size={15} />
                    <span className='text-sm text-foreground/70'>
                        {formatMessageCreatedDate(new Date(message.createdAt))}
                    </span>
                </div>
            </div>
        </div>
    );
})

export default MessageBlock;
