import { IAgentState } from ".";
import Appointment from "../../models/appointment.model";
import Doctor from "../../models/doctor.model";
import z, { ZodError } from "zod"
import { getDepartmentByInputDepartmentName } from "../../utils";

const appointmentSchema = z.object({
    appointmentDate: z.date(),
    appointmentData: z.object({
        email: z.string().email("Invalid email"),
        phoneNumber: z.string().regex(/^[1-9]\d{9}$/, "Phone number must be '999 999 99 99' format."),
        fullname: z.object({
            firstName: z.string(),
            lastName: z.string()
        })
    }),
    doctor: z.string(),
    department: z.enum(["Dentist", "Eye"], {
        error: () => ({ message: "Please a select valid department" })
    }),
    duration: z.number()
})

class AppointmentSaveDb {
    public static async callNode(state: IAgentState) {
        try {
            const appointmentDoctor = await Doctor.findById(state.appointmentInfos?.appointmentData.appointmentDoctor).select("sessionDuration");

            const validatedData = appointmentSchema.parse({
                appointmentDate: new Date(state.appointmentInfos?.appointmentData.appointmentDate as string),
                appointmentData: {
                    email: state.appointmentInfos?.appointmentData.email,
                    phoneNumber: state.appointmentInfos?.appointmentData.phoneNumber,
                    fullname: state.appointmentInfos?.appointmentData.fullname
                },
                doctor: state.appointmentInfos?.appointmentData.appointmentDoctor,
                department: getDepartmentByInputDepartmentName(state.appointmentInfos?.appointmentDepartment),
                duration: Number(appointmentDoctor?.sessionDuration)
            })

            const appointment = new Appointment(validatedData)

            await appointment.save();

            return {
                appointmentInfos: {
                    ...state.appointmentInfos,
                    isSaveDbError: false,
                }
            };
        } catch (error) {
            console.log("Error occurred when save db: ", error)
            if (error instanceof ZodError) {
                return {
                    message: "When your appointment save database, a validation error occurred. The appropriate data needs to be re-entered.",
                    appointmentInfos: {
                        ...state.appointmentInfos,
                        isSaveDbError: true,
                        validationErrors: error.flatten().fieldErrors,
                    }
                };
            }
            return {
                message: "When your appointment save database, a error occurred. Could you please repeat that?",
                appointmentInfos: {
                    ...state.appointmentInfos,
                    isSaveDbError: true,
                }
            };
        }



    }
}

export default AppointmentSaveDb;