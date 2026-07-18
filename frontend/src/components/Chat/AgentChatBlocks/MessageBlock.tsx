import { GoogleGeminiIcon } from "@/components/icons";
import { formatMessageCreatedDate } from "@/lib/utils";
import type { MessageType } from "@/types";
import { CaretLeftIcon, CaretRightIcon, ClockIcon } from "@phosphor-icons/react";
import { memo } from "react";
import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';

interface IAgentChatMessageBlockProps {
    isLoading?: boolean
    msg?: MessageType,
    loadingMsgSkeletonConfig?: {
        variant: "waiting_ai_message" | "all_messages_loading",
        type?: "ai" | "human"
    }
}


const AgentChatMessageBlock = memo(({
    msg,
    loadingMsgSkeletonConfig = {
        variant: "waiting_ai_message",
    },
    isLoading = false
}: IAgentChatMessageBlockProps) => {
    if (isLoading) {
        if (loadingMsgSkeletonConfig.variant === "all_messages_loading") {
            return (
                <div className={`flex ${loadingMsgSkeletonConfig.type === "ai" ? "gap-7" : "gap-3"} mx-2`}>
                    {
                        loadingMsgSkeletonConfig.type === "ai" &&
                        <div className='relative mb-auto z-0'>
                            <img src="/agent.png" className='outline-2 outline-primary  outline-offset-2 size-7 xs:size-9 md:size-12 object-cover object-top rounded-full -z-1' alt="" />
                            <GoogleGeminiIcon className="absolute -left-2 -bottom-2 bg-linear-to-br from-third/90 to-primary backdrop-blur-2xl text-white size-5 md:size-6 p-1 rounded-lg z-10" />
                        </div>
                    }
                    <div className={`${loadingMsgSkeletonConfig.type === "ai" ? "" : "ms-auto"} max-w-[95%] xs:max-w-[85%] md:max-w-[75%] lg:max-w-[60%] flex-1 relative z-10`}>
                        {
                            loadingMsgSkeletonConfig.type === "ai" ? (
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
                        <div className={`${loadingMsgSkeletonConfig.type === "ai"
                            ? "shadow--primary bg-blue-50"
                            : "shadow-lg shadow-primary/20 bg-primary"
                            } p-3 rounded-xl space-y-2  shadow--primary bg-blue-50 `}
                        >
                            <div className={`animate-pulse ${loadingMsgSkeletonConfig.type === "ai" ? "bg-foreground/10" : "bg-foreground/30"} h-3 rounded`} />
                            <div className={`animate-pulse ${loadingMsgSkeletonConfig.type === "ai" ? "bg-foreground/10" : "bg-foreground/30"} h-3 rounded`} />
                            <div className={`animate-pulse ${loadingMsgSkeletonConfig.type === "ai" ? "bg-foreground/10" : "bg-foreground/30"} h-3 rounded`} />
                        </div>
                        <div className={`flex items-center ${loadingMsgSkeletonConfig.type === "ai" ? "ms-3" : "justify-end me-3"} gap-2  mt-1.5`}>
                            <ClockIcon size={15} />
                            <span className='text-sm text-foreground/70'>
                                <div className='animate-pulse bg-foreground/10 w-24 h-3 rounded ' />
                            </span>
                        </div>
                    </div>

                </div>
            )
        }
        else if (loadingMsgSkeletonConfig.variant === "waiting_ai_message") {
            return (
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
                        <div className="space-y-2  shadow--primary bg-blue-50 text-foreground/70 p-3 rounded-xl">
                            <div className='animate-pulse bg-foreground/10 h-3 rounded ' />
                            <div className='animate-pulse bg-foreground/10 h-3 rounded ' />
                            <div className='animate-pulse bg-foreground/10 h-3 rounded ' />
                        </div>
                    </div>
                </div>
            )
        }

    }

    if (!msg) {
        return null
    }

    return (
        <div className={`grid ${msg.type !== "human" ? "gap-7 grid-cols-[auto_100%]" : "gap-3 grid-cols-[auto]"} mx-2`}>
            {
                msg.type !== "human" &&
                <div className='relative mb-auto z-0 size-7 xs:size-9 md:size-12'>
                    <img src="/agent.png" className='outline-2 outline-primary  outline-offset-2 size-full object-cover object-top rounded-full -z-1' alt="" />
                    <GoogleGeminiIcon className="absolute -left-2 -bottom-2 bg-linear-to-br from-third/90 to-primary backdrop-blur-2xl text-white size-5 md:size-6 p-1 rounded-lg z-10" />
                </div>
            }
            <div className={`${msg.type !== "human" ? "" : "ms-auto"} max-w-[95%] xs:max-w-[85%] md:max-w-[75%] lg:max-w-[60%] flex-1 relative z-10`}>
                {
                    msg.type !== "human" ? (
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
                <div className={`${msg.type !== "human"
                    ? "shadow--primary bg-blue-50 text-foreground/70"
                    : "shadow-lg shadow-primary/20 bg-primary text-white ms-auto "
                    } p-3 rounded-xl text-sm md:text-base w-max flex-1 max-w-full `}
                >
                    <ReactMarkdown
                        rehypePlugins={[rehypeSanitize]}
                    >
                        {msg.content}
                    </ReactMarkdown>
                </div>
                <div className={`flex items-center ${msg.type !== "human" ? "ms-3" : "justify-end me-3"} gap-2  mt-1.5`}>
                    <ClockIcon size={15} />
                    <span className='text-sm text-foreground/70'>
                        {formatMessageCreatedDate(msg.createdAt)}
                    </span>
                </div>
            </div>

        </div>
    );
})

export default AgentChatMessageBlock;