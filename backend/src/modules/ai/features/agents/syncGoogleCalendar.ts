import { IAgentState } from ".";
import Doctor from "../../models/doctor.model";
import { sendEventAtGoogleCalendar } from "../../../../shared/integrations/google-calendar";
import { Connection } from "../../../connectors/models/connection.model";
import { getDepartmentByInputDepartmentName, getDepartmentEmail } from "../../utils";

class SyncGoogleCalendar {
    public static async callNode(state: IAgentState) {

        const appointmentDate = state.appointmentInfos?.appointmentData.appointmentDate;
        const appointmentDoctor = await Doctor.findById(state.appointmentInfos?.appointmentData.appointmentDoctor).select("email firstName lastName");

        const deparmentAccountToken = await Connection.findOne({ email: getDepartmentEmail(state.appointmentInfos?.appointmentDepartment) }).select("refreshToken")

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
