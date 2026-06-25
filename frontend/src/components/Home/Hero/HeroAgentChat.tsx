import { Button } from '@/components/ui/button';
import { InputGroup, InputGroupAddon, InputGroupTextarea } from '@/components/ui/input-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { FAQ_QUESTIONS } from '@/constants/faq_questions';
import useMediaQuery from '@/hooks/use-media-query';
import { getRandomNumber } from '@/lib/utils';
import { ArrowCircleLeftIcon, ArrowCircleRightIcon, ArrowSquareRightIcon, MicrophoneIcon, PaperPlaneRightIcon } from '@phosphor-icons/react';
import { useRef, useState, type ChangeEvent } from 'react'

const HeroAgentChat = () => {
    const isMobile = useMediaQuery({ maxWidth: 768 });

    const [randomQuestion] = useState(getRandomNumber(17));
    const [activeRandomQuestion, setActiveRandomQuestion] = useState(1);


    const inputGroupRef = useRef<HTMLDivElement | null>(null);

    // sadece 1 satr iken
    // 2 satırdan fazla ikn => group: items-end flex-col h-değişmeli ona göre paddingde 1 olmalı , input : padding eklenmeli
    const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        const input = e.target;
        const contentHeight = input.scrollHeight;

        console.log(contentHeight);

        if (inputGroupRef.current) {
            if (contentHeight > 28) {
                console.log("aa");

                // if(contentHeight < 140){
                console.log("kkkkk");
                // input.style.height = `auto`;


                input.style.height = `${contentHeight}px`;
                input.style.maxHeight = `${28 + contentHeight}px`
                inputGroupRef.current.style.height = `160px`;
                inputGroupRef.current.classList.add("items-end!", "flex-col!", "pb-1!")
                // }
                console.log("sdsdd");

            }
            // else {
            //   console.log("bbbb");
            //   inputGroupRef.current.style.height = "64px"
            //   // input.style.height ="64px"
            //   // input.style.maxHeight = "140px"
            //   inputGroupRef.current.classList.remove("items-end!", "flex-col!", "pb-1!")
            // }
        }
    }
    return (
        <div className=" z-10 max-md:mb-6 flex-1 w-full my-auto ">
            <h2 className="text-3xl md:text-4xl  font-semibold text-third">
                Hi, I am your <span className="font-bold bg-clip-text text-transparent bg-linear-to-r from-third/90 to-primary">Hospital Asistant</span>. <br /> How can I help you?
            </h2>
            <InputGroup
                ref={inputGroupRef}
                className=" mt-6 bg-foreground/5 py-3 lg:py-4  ps-4 rounded-[32px]! h-12! lg:h-14! border-foreground/3 shadow-lg ">
                <InputGroupTextarea
                    onInput={handleInputChange}
                    rows={1}
                    style={{ maxHeight: "28 px" }}
                    placeholder="I want to appointment at Dentist Department"
                    className="text-lg! lg:text-xl! min-h-0  py-0! resize-none placeholder:text-nowrap placeholder:line-clamp-1 placeholder:text-lg lg:placeholder:text-xl placeholder:text-foreground/40 ps-0"
                />
                <InputGroupAddon align="inline-end" className="z-1 py-0 pe-1!"  >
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
            </InputGroup>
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