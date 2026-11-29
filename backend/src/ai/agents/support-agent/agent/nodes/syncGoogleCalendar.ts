import { GraphStateType } from "../workflow";
import { sendEventAtGoogleCalendar } from "../../../../../shared/integrations";
import { getDepartmentByInputDepartmentName, getDepartmentEmail } from "../../../../shared/utils";
import { doctorRepository } from "../../../../../modules/doctor";
import { connectionRepository } from "../../../../../modules/connectors";
import { DepartmentType } from "../../types";
import { addMinutes } from "date-fns/addMinutes";

class SyncGoogleCalendar {
    public static async callNode(state: GraphStateType) {
        if (!state.appointmentInfos) {
            return {
                message: "When your appointment to save database, a error occurred because of didn't find any appointment info data in state.",
            };
        }
        const appointmentDate = state.appointmentInfos?.appointmentData.appointmentDate;
        const sessionDuration = state.appointmentInfos?.appointmentData.sessionDuration;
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

        const eventStartTime = new Date(appointmentDate).toISOString()
        const eventStopTime = addMinutes(appointmentDate, sessionDuration).toISOString();


        const event = {
            summary: `${getDepartmentByInputDepartmentName(state.appointmentInfos.appointmentDepartment)} Appointment`,
            location: `Metropol City Hospital ${getDepartmentByInputDepartmentName(state.appointmentInfos.appointmentDepartment)} Department`,
            description: `Appointment request for Dr. ${appointmentDoctor?.firstName} ${appointmentDoctor?.lastName} at the ${state.appointmentInfos.appointmentDepartment.toLowerCase()} department.`,
            start: {
                dateTime: eventStartTime,
                timeZone: 'Europe/Istanbul',
            },
            end: {
                dateTime: eventStopTime,
                timeZone: 'Europe/Istanbul',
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
            console.log('Error occurred when event create at Google Calendar:', error);
            return {
                appointmentInfos: {
                    ...state.appointmentInfos,
                    isResetAppointmentState: true,
                }
            }
        }
    }
}

export default SyncGoogleCalendar;
