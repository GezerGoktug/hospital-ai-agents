import { ArrowCounterClockwiseIcon, ChatTeardropDotsIcon, SpinnerGapIcon, XCircleIcon } from '@phosphor-icons/react';
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import ChatInput from '../common/ChatInput';
import { Fragment, useEffect, useState } from 'react';
import SelectAppointmentDateBlock from './AgentChatBlocks/SelectAppointmentDateBlock/SelectAppointmentDateBlock';
import SelectDoctorBlock from './AgentChatBlocks/SelectDoctorBlock';
import MessageBlock from './AgentChatBlocks/MessageBlock';
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import api from '@/lib/api';
import type { IError, IResponse } from '@/types/common.types';
import type { IAgentMessage, IAskQuestionToAgentVariables } from '@/types';
import { createPortal } from "react-dom"
import FaqQuestionsBlock from './AgentChatBlocks/FaqQuestionsBlock';
import { Button } from '../ui/button';
import { toast } from 'sonner';
import { format } from 'date-fns';
import AppointmentProgressPopover from './AppointmentProgressPopover';
import ErrorBlock from './AgentChatBlocks/ErrorBlock';
import AppointmentInformationsBlock from './AgentChatBlocks/AppointmentInformationsBlock';
import { focusChatInput, initStreamReader, scrollToEndOfChatHistory, triggerAutosizeChatInputTextArea } from '@/lib/utils';
import AgentChatHeader from './AgentChatHeader';

const Loading = () => (
  <div className='fixed inset-0 bg-black/50 z-50 flex items-center justify-center'>
    <SpinnerGapIcon className='animate-spin fill-muted/70 size-24' />
  </div>
)

const Loader = ({ isLoading }: { isLoading: boolean }) => isLoading && createPortal(<Loading />, document.getElementById("overlay") as HTMLDivElement);


const AgentChat = () => {
  const queryClient = useQueryClient();
  const params = useParams();
  const { state, pathname } = useLocation();
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<IAgentMessage[]>([]);
  const [isStreaming, setStreaming] = useState<boolean>(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (state?.text) {
      navigate(pathname, { replace: true, state: {} });
    }
  }, [state?.text]);

  const { data, isSuccess, isError, isLoading, refetch } = useQuery<IResponse<IAgentMessage[]>>({
    queryKey: ["message-history", params.threadId],
    queryFn: () => api.get(`/ai/support-agent/messages/thread/${params.threadId}`),
    enabled: params.threadId !== undefined && state?.text === undefined,
    refetchOnWindowFocus: false
  });

  const mutation = useMutation<ReadableStream, IError, IAskQuestionToAgentVariables>({
    mutationKey: ["ask-question-to-agent"],
    mutationFn: ({ query, threadId }) => api.post("/ai/support-agent/ask", { threadId, query }, {
      responseType: "stream",
      adapter: "fetch"
    }),
    onMutate({ query }) {
      setMessages(prv => [...prv, {
        type: "human",
        message: query,
        createdAt: new Date().toISOString()
      }]);
    },
    onSuccess(streamer) {
      initStreamReader<IAgentMessage>({
        streamer,
        onChunkParseToData(parsedData) {
          setMessages((prev) => {
            const newMessages = [...prev];
            const lastMessageIndex = newMessages.length - 1;

            const currentLastMessage = newMessages[lastMessageIndex];

            if (currentLastMessage?.stream_id === parsedData.stream_id && currentLastMessage.type === "ai") {
              newMessages[lastMessageIndex] = { ...parsedData, isNewMessageAtRecent: true };
            }
            else if (!currentLastMessage?.stream_id) {
              newMessages.push({ ...parsedData, isNewMessageAtRecent: true });
            }
            return newMessages;
          });
        },
        onStreamFinish() {
          setStreaming(false);
          setTimeout(() => {
            focusChatInput();
          }, 10)
          queryClient.invalidateQueries({ queryKey: ["appointment-progress"] });
        },
        onStreamStart() {
          setStreaming(true)
          if (text.trim().length > 0) {
            setText("");
          }
        },
        onStreamError() {
          toast.error("A error occurred when response streaming from agent", { position: "bottom-right" })
        },
      });


    },
    onError(error) {
      const errorMessage = error.response?.data.error.errorMessage;
      if (typeof errorMessage === "string") {
        toast.error("Error occurred when asking question to agent: " + errorMessage, { position: "bottom-right" })
      }
      focusChatInput();
    },
  });

  useEffect(() => {
    if (params.threadId !== undefined && state?.text?.trim().length > 0 && !isStreaming && !mutation.isPending && messages.length === 0) {
      mutation.mutate({ query: state?.text, threadId: params.threadId });
    }
  }, [params.threadId, state?.text, isStreaming])


  useEffect(() => {
    if (isSuccess && !isLoading) {
      if (data.data.length > 0)
        setMessages(data.data)
      else
        setMessages([
          {
            type: "system",
            message: "Hello! Welcome to the Metropol City Hospital assistant. 🏥 I can provide you with information about our specialist doctors, treatment methods, and working hours in our Eye and Dental clinics, or help you quickly schedule an appointment. How would you like me to help you? You can start by choosing one of the sample questions below:",
            createdAt: (new Date()).toISOString(),
            isNewMessageAtRecent: true
          }
        ])
    }
  }, [data?.data, isSuccess, isLoading]);



  const handleAskQuestionToAiAgent = async () => {
    if (!params.threadId) {
      return;
    }
    if (text.trim().length < 2) {
      toast.error("Text field must be least 2 character length.", { position: "bottom-right" })
      return;
    }
    mutation.mutate({ query: text, threadId: params.threadId });
    setTimeout(() => {
      scrollToEndOfChatHistory();
    }, 10);
  }


  return (
    <div className="bg-radial-[at_50%_100%]  from-primary/15 to-white h-screen  w-screen  flex   justify-center">
      <Loader isLoading={isLoading} />
      <div className='w-[95%] md:w-[760px] lg:w-250 xl:w-270'>
        <div className='relative h-screen w-full'>
          <AgentChatHeader />
          {isError && (
            <div className='flex flex-col gap-1 items-center mt-16'>
              <div className='relative'>
                <ChatTeardropDotsIcon weight='fill' className='size-36' />
                <XCircleIcon weight='fill' className='size-16 -right-4 bottom-0 text-destructive absolute' />
              </div>
              <h6 className='text-5xl font-bold'>Error</h6>
              <p className='text-lg text-foreground/70'>
                An error occurred while retrieving the message history.
              </p>
              <Button onClick={() => refetch()} variant="destructive" className='text-lg mt-2 py-5 px-6'>
                <ArrowCounterClockwiseIcon className='size-5' />
                Refresh
              </Button>
            </div>
          )}
          {
            !isError && <main
              id='chatMessageHistory'
              onScroll={(e) => {
                if (e.currentTarget.scrollTop < 5) {
                  e.currentTarget.classList.remove("masking-top")
                }
                else {
                  e.currentTarget.classList.add("masking-top")
                }
              }}
              className='flex flex-col pt-12 pb-32 gap-4 w-full max-h-[calc(100vh-154px)] overflow-y-auto max-xs:overflow-x-hidden  -me-2 xs:-me-4 pe-2 xs:pe-4 hidden-scroll xs:custom-scroll masking-bottom'
            >
              {!isLoading && messages.map((msg, index) => (
                <Fragment key={`agent_chat_fragment_${index}`}>
                  <MessageBlock
                    message={{ type: msg.type, message: msg.message, createdAt: msg.createdAt, isNewMessageAtRecent: msg.isNewMessageAtRecent || false }}
                  />
                  {(
                    msg.type === "ai" &&
                    msg.wantToField === "appointmentDoctor"
                  ) && <SelectDoctorBlock
                      doctors={msg.availableDoctorOptions || []}
                      isLoading={isStreaming}
                      onSelectDoctor={(dt) => setText(dt.firstName + " " + dt.lastName)}
                    />
                  }
                  {(
                    msg.type === "ai" &&
                    msg.wantToField === "appointmentDate" &&
                    (isStreaming || (
                      (typeof msg.appointmentData?.appointmentDoctor === "string" && msg.appointmentData?.appointmentDoctor.trim().length > 0) &&
                      Number(msg.appointmentData.sessionDuration) > 0
                    ))
                  ) && <SelectAppointmentDateBlock
                      doctorId={msg.appointmentData?.appointmentDoctor ?? ""}
                      isLoading={isStreaming}
                      onSelectAppointmentDate={(date) => setText(format(date, "MMMM d, yyyy, 'at' hh:mm a"))}
                      sessionDuration={msg.appointmentData?.sessionDuration ? +msg.appointmentData?.sessionDuration : 30}
                    />
                  }
                  {(msg.type === "ai" &&
                    msg.wantToField === "confirmation"
                  ) &&
                    <AppointmentInformationsBlock isLoading={isStreaming} />
                  }
                  {msg.type === "system" && <FaqQuestionsBlock onSelectQuestion={(question) => {
                    setText(question)
                    setTimeout(() => {
                      triggerAutosizeChatInputTextArea()
                    }, 10)
                  }} />}
                </Fragment>
              ))}
              {(
                mutation.isError &&
                typeof mutation.error?.response?.data.error.errorMessage === "string"
              ) && <ErrorBlock refetch={() => handleAskQuestionToAiAgent()} error={mutation.error?.response?.data.error.errorMessage} />}
              {/* Loading Message */}
              <MessageBlock isLoading={mutation.isPending} />
              {
                isLoading && <>
                  <MessageBlock isLoading={isLoading} loadingMsgType="human" />
                  <MessageBlock isLoading={isLoading} loadingMsgType="ai" />
                  <MessageBlock isLoading={isLoading} loadingMsgType="human" />
                  <MessageBlock isLoading={isLoading} loadingMsgType="ai" />
                </>
              }
              <div id='chatMessageHistoryEnd' />
            </main>
          }
          <AppointmentProgressPopover />
          <div className='absolute bottom-5 left-0 right-0 px-0 md:px-4 w-full z-10'>
            <ChatInput
              id='chatbotInput'
              isLoading={mutation.isPending || isStreaming}
              setText={setText}
              text={text}
              inputGroupClassname='ps-6 mt-0'
              onSend={() => handleAskQuestionToAiAgent()}
            />
          </div>
        </div>

      </div>
    </div >
  )
}

export default AgentChat