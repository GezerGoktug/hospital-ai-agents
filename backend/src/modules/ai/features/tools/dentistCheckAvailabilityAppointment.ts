import { tool } from "langchain"
import Appointment from "../../models/appointment.model";
import mongoose from "mongoose";

interface IDentistCheckAvailabilityAppointmentToolToolInput {
    appointmentDate: Date,
    appointmentDoctorId: string,
}

const dentistCheckAvailabilityAppointmentTool = tool(
    async (input) => {
        console.log("check availablity tool");

        const { appointmentDate, appointmentDoctorId } = input as IDentistCheckAvailabilityAppointmentToolToolInput;

        console.log(input);
        

            const isExistAppointment = await Appointment.findOne({
                appointmentDate,
                doctor: new mongoose.Types.ObjectId(appointmentDoctorId)
            })

        console.log("isExistAppointment => ", isExistAppointment);


        if (isExistAppointment) {
            return {
                message: "There is an appointment with the doctor on the specified date. Please choose a different date.",
                isError: true
            }
        }

        return {
            message: "There are no appointments available. No problem.",
            isError: false
        }

    },
    {
        name: "dentist_check_availability_doctor",
        description: "Check appointment date suitable for doctor time",
        schema: {
            type: "object",
            properties: {
                appointmentDate: {
                    type: "string"
                },
                appointmentDoctorId: {
                    type: "string"
                }
            },
            required: ["appointmentDate", "appointmentDoctorId"],
        }
    }
)

export default dentistCheckAvailabilityAppointmentTool;