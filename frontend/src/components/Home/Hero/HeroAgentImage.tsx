import { Button } from "@/components/ui/button"
import useUiFlags from "@/hooks/use-ui-flags";
import { CalendarIcon, HeadsetIcon, InfoIcon } from "@phosphor-icons/react"
import { AnimatePresence, motion } from "framer-motion";

const HeroAgentImage = () => {
    const flags = useUiFlags<{ isTypingViewAtAgentChatbot: number }>({ isTypingViewAtAgentChatbot: 0 });
    return (
        <AnimatePresence>
            {
                !flags.isTypingViewAtAgentChatbot &&
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.1 }}
                    className="h-[35vh] xs:h-[40vh] relative md:h-screen aspect-28/36 md:-ms-30 md:translate-x-27 md:aspect-20/36 -z-1"
                >
                    <img src="/agent.png" className="size-full object-cover md:object-contain md:object-bottom" alt="agent" />
                    <Button size="icon" className="animate-bounce backdrop-blur-2xl animation-duration-[3s] -rotate-10 absolute top-[30%] -left-[8%] md:top-[35%] md:left-[18%] size-12 md:size-16 bg-transparent bg-linear-to-r from-primary/50 to-primary/75">
                        <CalendarIcon className="size-6 md:size-8 " />
                    </Button>
                    <Button size="icon" className="animate-bounce backdrop-blur-2xl animation-duration-[3s] rotate-10 absolute  top-0 -left-[4%] md:top-[35%] md:right-[18%] md:left-auto size-12 md:size-16 bg-transparent bg-linear-to-r from-cyan-700/50 to-cyan-700/75">
                        <InfoIcon className="size-6 md:size-8 " />
                    </Button>
                    <Button size="icon" className="animate-bounce backdrop-blur-2xl animation-duration-[3s] -rotate-20  absolute top-[0%] -right-[12%] md:top-[49%] md:left-[14%] md:right-auto size-12 md:size-16 bg-transparent bg-linear-to-r from-amber-500/50 to-amber-500/75">
                        <HeadsetIcon className="size-6 md:size-8 " />
                    </Button>
                </motion.div>
            }
        </AnimatePresence >
    )
}

export default HeroAgentImage