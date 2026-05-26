import { tool } from "langchain"
import Appointment from "../../models/appointment.model";
import mongoose from "mongoose";

interface IAppointmentDatesForDoctorToolInput {
    doctorId: string
}

const appointmentDatesForDoctorTool = tool(
    async (input) => {
        const { doctorId } = input as IAppointmentDatesForDoctorToolInput;

        console.log("appointment tool =>", doctorId);


        const availableAppointments = await Appointment
            .find({
                doctor: new mongoose.Types.ObjectId(doctorId),
                appointmentDate: { $gt: new Date() }
            })
            .populate({
                path: "doctor",
                select: "firstName lastName"
            })
            .select("duration doctor appointmentDate");

        const editedAppointments = availableAppointments.map((dt) => ({
            doctor: dt.doctor,
            duration: dt.duration,
            appointmentDate: dt.appointmentDate,
            id: dt._id
        }))

        return JSON.stringify(editedAppointments);
    },
    {
        name: "appointment_dates_for_doctor",
        description: "Get full dates of doctors for appointment",
        schema: {
            type: "object",
            properties: {
                doctorId: { type: "string" }
            },
            required: ["doctorId"],
        }
    }
)

export default appointmentDatesForDoctorTool;