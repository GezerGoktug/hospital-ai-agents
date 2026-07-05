import { IAgentState } from "..";
import { sendEventAtGoogleCalendar } from "../../../../../../shared/integrations";
import { getDepartmentByInputDepartmentName, getDepartmentEmail } from "../../../../utils";
import { doctorRepository } from "../../../../../doctor";
import { connectionRepository } from "../../../../../connectors";
import { DepartmentType } from "../../../../types";

class SyncGoogleCalendar {
    public static async callNode(state: IAgentState) {
        if (!state.appointmentInfos) {
            return {
                message: "When your appointment to save database, a error occurred because of didn't find any appointment info data in state.",
            };
        }
        const appointmentDate = state.appointmentInfos?.appointmentData.appointmentDate;
        const appointmentDoctor = await doctorRepository.findById(state.appointmentInfos?.appointmentData.appointmentDoctor).select("email firstName lastName");

        const deparmentAccountToken = await connectionRepository.findOneByEmail(getDepartmentEmail(state.appointmentInfos?.appointmentDepartment) as DepartmentType).select("refreshToken")

        if (!deparmentAccountToken?.refreshToken || !state.appointmentInfos || appointmentDate === undefined || !appointmentDoctor) {
            return {
                appointmentInfos: {
                    ...state.appointmentInfos,
                    isResetAppointmentState: true,
                }
            }
        }

        

        const event = {
            summary: `${getDepartmentByInputDepartmentName(state.appointmentInfos.appointmentDepartment)} Appointment`,
            location: `Metropol City Hospital ${getDepartmentByInputDepartmentName(state.appointmentInfos.appointmentDepartment)} Department`,
            description: `Appointment request for Dr. ${appointmentDoctor?.firstName} ${appointmentDoctor?.lastName} at the ${state.appointmentInfos.appointmentDepartment.toLowerCase()} department.`,
            start: {
                dateTime: appointmentDate,
                timeZone: 'Europe/Berlin',
            },
            end: {
                dateTime: new Date(new Date(appointmentDate as string).setMinutes(new Date(appointmentDate as string).getMinutes() + 30)).toISOString(),
                timeZone: 'Europe/Berlin',
            },
            attendees: [
                { email: state.appointmentInfos?.appointmentData.email },
                { email: appointmentDoctor.email }
            ],
        };

        try {
            console.log("calendar event =>",event);
            console.log(" deparmentAccountToken refreshToken =>", deparmentAccountToken.refreshToken);
            
            await sendEventAtGoogleCalendar({
                event,
                oauth2Credentials: { refresh_token: deparmentAccountToken.refreshToken }
            })

            return {
                appointmentInfos: {
                    ...state.appointmentInfos,
                    isResetAppointmentState: true,
                }
            }
        } catch (error) {
            console.error('API Hatası:', error);
        }
    }
}

export default SyncGoogleCalendar;
