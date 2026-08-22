import { FAQ_QUESTIONS } from '@/constants';
import useMediaQuery from '@/hooks/use-media-query';
import { cn, getRandomNumber, triggerAutosizeChatInputTextArea } from '@/lib/utils';
import { ArrowCircleLeftIcon, ArrowCircleRightIcon, ArrowSquareRightIcon } from '@phosphor-icons/react';
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from "framer-motion"
import ChatInput from '@/components/common/ChatInput';
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';

const HeroAgentChat = () => {
    const isMobile = useMediaQuery({ maxWidth: 768 });
    const navigate = useNavigate();

    const [randomQuestion] = useState(getRandomNumber(17));
    const [activeRandomQuestion, setActiveRandomQuestion] = useState(1);
    const [text, setText] = useState("")
    const [searchParams, setSearchParams] = useSearchParams();

    const isInputPositionToBottomOfScreen = isMobile && (text.length > 0);

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        if (isMobile) {
            if (isInputPositionToBottomOfScreen)
                urlParams.set("isTypingViewAtAgentChatbot", "1");
            else
                urlParams.delete("isTypingViewAtAgentChatbot");

        }
        else {
            urlParams.delete("isTypingViewAtAgentChatbot");
        }
        setSearchParams(urlParams)

    }, [isInputPositionToBottomOfScreen, isMobile])

    const isTyping = Number(searchParams.get("isTypingViewAtAgentChatbot")) === 1;

    return (
        <div className=" z-10 max-md:mb-6 flex-1  min-w-0 w-full my-auto transition-all   ">
            <h2 className="text-3xl line md:text-4xl  font-semibold text-third">
                Hi, I am your <span className="font-bold bg-clip-text text-transparent bg-linear-to-r from-third/90 to-primary">Hospital Assistant</span>. <br /> How can I help you?
            </h2>
            <motion.div
                layout
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
                className={cn(isTyping ? "fixed bottom-2 left-[2.5%] w-[95%]" : "relative bottom-auto left-auto")}
            >
                <ChatInput
                    setText={setText}
                    text={text}
                    id='chatbotInput'
                    value={text}
                    onSend={() => {
                        if (text.trim().length < 2) {
                            toast.error("Text field must be least 2 character length.", { position: "bottom-right" })
                            return;
                        }
                        navigate(`chat/${uuidv4()}`, { state: { text } })
                    }}
                />
            </motion.div>
            <div className="mt-4 xs:mt-6 space-y-4">
                {FAQ_QUESTIONS.slice(
                    isMobile ? randomQuestion + activeRandomQuestion - 1 : randomQuestion,
                    isMobile ? randomQuestion + activeRandomQuestion : randomQuestion + 3
                ).map((question, index) => (
                    <div
                        key={`faq_question_${index}`}
                        onClick={() => {
                            setText(question)
                            setTimeout(() => {
                                triggerAutosizeChatInputTextArea()
                            }, 1)
                        }}
                        className="cursor-pointer shadow-sm flex justify-between items-center text-foreground/70 bg-linear-to-r from-foreground/4 text-xs xs:text-sm font-medium to-foreground/8 ps-5 py-1.5 rounded-xl pe-3">
                        <span className="flex-1">{question}</span>
                        <ArrowSquareRightIcon size={32} />
                    </div>
                ))}
            </div>
            <div className="flex items-center justify-center gap-3 mt-3 xs:mt-7 md:hidden">
                <ArrowCircleLeftIcon onClick={() => setActiveRandomQuestion(prv => prv === 1 ? 3 : prv - 1)} className="size-10 text-foreground/70" />
                <ArrowCircleRightIcon onClick={() => setActiveRandomQuestion(prv => prv === 3 ? 1 : prv + 1)} className="size-10 text-foreground/70" />
            </div>
        </div>
    )
}

export default HeroAgentChat