import { Button } from '@/components/ui/button';
import { InputGroup, InputGroupAddon, InputGroupTextarea } from '@/components/ui/input-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { FAQ_QUESTIONS } from '@/constants/faq_questions';
import useMediaQuery from '@/hooks/use-media-query';
import { cn, getRandomNumber } from '@/lib/utils';
import { ArrowCircleLeftIcon, ArrowCircleRightIcon, ArrowSquareRightIcon, MicrophoneIcon, PaperPlaneRightIcon } from '@phosphor-icons/react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useSearchParams } from 'react-router-dom';
import { motion } from "framer-motion"

const MotionInputGroup = motion.create(InputGroup);

const HeroAgentChat = () => {
    const isMobile = useMediaQuery({ maxWidth: 768 });

    const [randomQuestion] = useState(getRandomNumber(17));
    const [activeRandomQuestion, setActiveRandomQuestion] = useState(1);
    const [text, setText] = useState("")
    const [searchParams, setSearchParams] = useSearchParams();

    const inputGroupRef = useRef<HTMLDivElement | null>(null);

    const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        const input = e.target;
        const inputGroup = inputGroupRef.current;
        if (!inputGroup) return;

        input.style.height = '28px';
        inputGroup.classList.remove("items-end!", "flex-col!", "pb-1.5!","py-3");
        inputGroup.classList.add("items-center","py-1");
        input.classList.remove("pe-4.5");

        const wrappedInSingleLine = input.scrollHeight > 36;

        if (wrappedInSingleLine) {
            inputGroup.classList.add("items-end!", "flex-col!", "pb-1.5!","py-3");
            inputGroup.classList.remove("items-center","py-1");
            input.classList.add("pe-4.5");
        }

        const finalHeight = input.scrollHeight;

        input.style.height = `${finalHeight}px`;

    }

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
            <h2 className="text-3xl md:text-4xl  font-semibold text-third">
                Hi, I am your <span className="font-bold bg-clip-text text-transparent bg-linear-to-r from-third/90 to-primary">Hospital Asistant</span>. <br /> How can I help you?
            </h2>
            <MotionInputGroup
                ref={inputGroupRef}
                layout
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
                className={cn(
                    "mt-6 bg-blue-50 py-1 ps-4 rounded-[24px]! lg:rounded-[32px]! h-auto! min-h-12! items-center border-foreground/3 shadow-lg",
                    isTyping ? "fixed bottom-2 left-[2.5%] w-[95%]" : "relative bottom-auto left-auto"
                )}
            >
                <div className='contents'>
                    <InputGroupTextarea
                        onInput={handleInputChange}
                        onChange={(e) => setText(e.target.value)}
                        value={text}
                        rows={1}
                        placeholder="I want to appointment at Dentist Department"
                        className="text-lg! lg:text-xl! min-h-[28px] max-h-[84px]! py-0! resize-none placeholder:text-nowrap placeholder:line-clamp-1 placeholder:text-lg lg:placeholder:text-xl placeholder:text-foreground/40 ps-0 flex-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-foreground/15 hover:[&::-webkit-scrollbar-thumb]:bg-foreground/25 [&::-webkit-scrollbar-thumb]:rounded-full"
                    />
                    <InputGroupAddon align="inline-end" className="z-10 py-0 pe-1!"  >
                        <div>
                            <Tooltip>
                                <TooltipTrigger>
                                    <Button variant="default" size="icon" className="bg-transparent hover:bg-transparent rounded-full size-10 lg:size-12   cursor-pointer">
                                        <MicrophoneIcon className="text-foreground/70 size-5 lg:size-6" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="bottom">
                                    <p>Voice</p>
                                </TooltipContent>
                            </Tooltip>
                            <Tooltip>
                                <TooltipTrigger>
                                    <Button variant="default" size="icon" className="rounded-full size-10 lg:size-12 cursor-pointer">
                                        <PaperPlaneRightIcon className="text-background  size-5 lg:size-6" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="bottom">
                                    <p>Send</p>
                                </TooltipContent>
                            </Tooltip>
                        </div>
                    </InputGroupAddon>
                </div>
            </MotionInputGroup>
            <div className="mt-4 xs:mt-6 space-y-4">
                {FAQ_QUESTIONS.slice(
                    isMobile ? randomQuestion + activeRandomQuestion - 1 : randomQuestion,
                    isMobile ? randomQuestion + activeRandomQuestion : randomQuestion + 3
                ).map((question) => (
                    <div className="cursor-pointer shadow-sm flex justify-between items-center text-foreground/70 bg-linear-to-r from-foreground/4 text-xs xs:text-sm font-medium to-foreground/8 ps-5 py-1.5 rounded-xl pe-3">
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