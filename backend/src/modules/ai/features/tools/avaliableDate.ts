import { tool } from "langchain"
import Appointment from "../../models/appointment.model";
import mongoose from "mongoose";

interface IAvailableDateToolInput {
    doctorId: string
}

const fullAppointmentDatesByDoctorTool = tool(
    async (input) => {
        console.log("doctor date tool");

        const { doctorId } = input as IAvailableDateToolInput;

        const availableAppointments = await Appointment.find({
            doctor: new mongoose.Types.ObjectId(doctorId),
            appointmentDate: { $gt: new Date() }
        }).populate("doctor")

        return JSON.stringify(availableAppointments);
    },
    {
        name: "full_appointment_dates_doctor",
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

export default fullAppointmentDatesByDoctorTool;