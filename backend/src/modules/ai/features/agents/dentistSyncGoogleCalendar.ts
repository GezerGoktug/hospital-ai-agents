import { IAgentState } from ".";
import Doctor from "../../models/doctor.model";
import { sendEventAtGoogleCalendar } from "../../../../shared/integrations/google-calendar";
import { Connection } from "../../../connectors/models/connection.model";

class DentistSyncGoogleCalendar {
    public static async callNode(state: IAgentState) {

        const appointmentDate = state.appointmentInfos?.appointmentData.appointmentDate;
        const appointmentDoctor = await Doctor.findById(state.appointmentInfos?.appointmentData.appointmentDoctor).select("email firstName lastName");

        const dentistDeparmentAccountToken = await Connection.findOne({ email: process.env.DENTIST_DEPARTMANT_EMAIL }).select("refreshToken")

        if (!dentistDeparmentAccountToken?.refreshToken || !state.appointmentInfos || appointmentDate === undefined || !appointmentDoctor) {
            return {}
        }

        const event = {
            summary: 'Dentist Appointment',
            location: 'Metropol City Hospital Dentist Department',
            description: `Appointment request for Dr. ${appointmentDoctor?.firstName} ${appointmentDoctor?.lastName} at the dentist department.`,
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
                oauth2Credentials: { refresh_token: dentistDeparmentAccountToken.refreshToken }
            })
        } catch (error) {
            console.error('API Hatası:', error);
        }
    }
}

export default DentistSyncGoogleCalendar;
