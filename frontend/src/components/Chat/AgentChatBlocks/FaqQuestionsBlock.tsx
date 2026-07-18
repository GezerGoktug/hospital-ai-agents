import { FAQ_QUESTIONS } from "@/constants"
import { getRandomNumber, triggerAutosizeTextArea } from "@/lib/utils";
import { ArrowSquareRightIcon } from "@phosphor-icons/react";
import { memo, useState, type Dispatch, type SetStateAction } from "react";

const FaqQuestionsBlock = memo(({ setText }: { setText: Dispatch<SetStateAction<string>> }) => {
    const [randomQuestion] = useState(getRandomNumber(17));
    return (
        <div className="flex gap-7 mx-2">
            <div className="max-w-full min-[500px]:max-w-[85%]  md:max-w-[75%] lg:max-w-[60%] flex-1 relative z-10 min-[500px]:ms-17 md:ms-19">
                <div className="space-y-4">
                    {FAQ_QUESTIONS.slice(randomQuestion, randomQuestion + 3).map((question, index) => (
                        <div
                            key={`faq_question_` + index}
                            onClick={() => {
                                setText(question)
                                setTimeout(() => {
                                    triggerAutosizeTextArea()
                                }, 1)
                            }}
                            className="cursor-pointer shadow-sm flex justify-between items-center text-foreground/70 bg-linear-to-r from-foreground/4 text-xs xs:text-sm font-medium to-foreground/8 ps-5 py-1.5 rounded-xl pe-3">
                            <span className="flex-1">{question}</span>
                            <ArrowSquareRightIcon size={32} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
})

export default FaqQuestionsBlock