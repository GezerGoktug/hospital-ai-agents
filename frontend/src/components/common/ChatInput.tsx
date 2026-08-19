import { useEffect, useRef, type ChangeEvent, type Dispatch, type KeyboardEvent, type SetStateAction, type TextareaHTMLAttributes } from 'react'
import { InputGroup, InputGroupAddon, InputGroupTextarea } from '../ui/input-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { Button } from '../ui/button';
import { MicrophoneIcon, PaperPlaneRightIcon, SquareIcon } from '@phosphor-icons/react';
import { cn, triggerAutosizeChatInputTextArea } from '@/lib/utils';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { toast } from 'sonner';

interface IChatInputProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    inputGroupClassname?: string,
    onSend?: () => void,
    isLoading?: boolean,
    setText?: Dispatch<SetStateAction<string>>
    text?: string
}

const ChatInput = ({ isLoading = false, text, setText, inputGroupClassname, className, onInput, onSend = () => { }, ...props }: IChatInputProps) => {
    const { startListening, stopListening, speechData, isListening, error } = useSpeechRecognition(text || "");
    const inputGroupRef = useRef<HTMLDivElement | null>(null);

    const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        const input = e.target;
        const inputGroup = inputGroupRef.current;
        if (!inputGroup) return;

        input.style.height = '28px';
        inputGroup.classList.remove("items-end!", "flex-col!", "pb-1.5!", "py-3");
        inputGroup.classList.add("items-center", "py-1");
        input.classList.remove("pe-4.5");

        const wrappedInSingleLine = input.scrollHeight > 36;

        if (wrappedInSingleLine) {
            inputGroup.classList.add("items-end!", "flex-col!", "pb-1.5!", "py-3");
            inputGroup.classList.remove("items-center", "py-1");
            input.classList.add("pe-4.5");
        }

        const finalHeight = input.scrollHeight;

        input.style.height = `${finalHeight}px`;

        if (onInput)
            onInput(e);

    }

    const handleClickEnterKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {

        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            onSend();
        }
        if (e.key === 'Enter' && e.shiftKey) {
            e.preventDefault();

            const start = e.currentTarget.selectionStart;
            const end = e.currentTarget.selectionEnd;
            const value = e.currentTarget.value;

            e.currentTarget.value = value.substring(0, start) + "\n" + value.substring(end);
            e.currentTarget.selectionStart = e.currentTarget.selectionEnd = start + 1;
            triggerAutosizeChatInputTextArea();
        }
    }

    useEffect(() => {
        if (speechData && isListening && setText) {
            setText(speechData)
        }
    }, [speechData, isListening])

    useEffect(() => {
        if (error)
            toast.error(error)

    }, [error])

    useEffect(() => {
        if (speechData !== undefined && isListening) {
            setTimeout(() => {
                triggerAutosizeChatInputTextArea()
            }, 10)
        }
    }, [speechData, isListening]);

    const handleClickVoiceButton = () => {
        if (isListening) {
            stopListening();
        }
        else {
            startListening();
        }
    }

    return (
        <InputGroup
            ref={inputGroupRef}
            className={cn(
                "mt-6 bg-blue-50 w-full py-1 ps-4 rounded-[24px]! lg:rounded-[32px]! h-auto! min-h-12! items-center border-foreground/3 shadow-lg",
                inputGroupClassname
            )}
        >
            <div className='contents'>
                <InputGroupTextarea
                    disabled={isLoading}
                    onInput={handleInputChange}
                    onKeyDown={handleClickEnterKey}
                    onChange={(e) => {
                        if (setText)
                            setText(e.target.value);
                    }}
                    value={text}
                    rows={1}
                    placeholder="I want to appointment at Dental Department"
                    className={
                        cn(
                            "text-lg! lg:text-xl! min-h-[28px] max-h-[84px]! py-0! resize-none placeholder:text-nowrap placeholder:line-clamp-1 placeholder:text-lg lg:placeholder:text-xl placeholder:text-foreground/40 ps-0 flex-1 custom-scroll",
                            className
                        )
                    }
                    {...props}
                />
                <InputGroupAddon align="inline-end" className="z-10 py-0 pe-1!"  >
                    <div>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button onClick={() => handleClickVoiceButton()} disabled={isLoading} variant="default" size="icon" className="bg-transparent hover:bg-transparent rounded-full size-10 lg:size-12   cursor-pointer">
                                    {isListening ? <SquareIcon weight='fill' className="text-foreground size-5 lg:size-6" /> : <MicrophoneIcon className="text-foreground/70 size-5 lg:size-6" />}
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom">
                                <p>Voice</p>
                            </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button disabled={isLoading} onClick={() => onSend()} variant="default" size="icon" className="rounded-full size-10 lg:size-12 cursor-pointer">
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
        </InputGroup>
    )
}

export default ChatInput