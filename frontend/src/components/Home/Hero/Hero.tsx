import HeroAgentImage from "./HeroAgentImage";
import HeroAgentChat from "./HeroAgentChat";
import useUiFlags from "@/hooks/use-ui-flags";
import { cn } from "@/lib/utils";

const Hero = () => {
  const flags = useUiFlags<{ isTypingViewAtAgentChatbot: number }>({ isTypingViewAtAgentChatbot: 0 });

  return (
    <div
      className={cn(
        "bg-radial-[at_50%_100%]  from-primary/15 overflow-x-hidden to-white h-screen  w-screen  flex md:items-center  justify-center",
        flags.isTypingViewAtAgentChatbot ? "items-center" : "items-end"
      )}>
      <img src="/logo.png" className="w-24 md:w-48 fixed left-2 top-2 p-3" alt="" />
      <div className="w-[95%] md:w-[760px] lg:w-250 xl:w-270 relative overflow-visible z-10 ">
        <div className="flex max-md:flex-col items-center md:items-start w-full">
          <HeroAgentChat />
          <HeroAgentImage />
        </div>
      </div>

    </div>
  )
}

export default Hero