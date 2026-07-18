import { IAgentState } from "..";
import z, { ZodError } from "zod"
import { getDepartmentByInputDepartmentName } from "../../../../utils";
import { doctorRepository } from "../../../../../doctor";
import { appointmentRepository } from "../../../../../appointments";
import mongoose from "mongoose";
import { Command, END } from "@langchain/langgraph";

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
    doctor: z.string().transform((val) => new mongoose.Types.ObjectId(val)),
    department: z.enum(["Dental", "Eye"], {
        error: () => ({ message: "Please a select valid department" })
    }),
    duration: z.number()
})

class AppointmentSaveDb {
    public static async callNode(state: IAgentState) {
        console.log("save db state => ", state);

        try {
            if (!state.appointmentInfos) {
                return {
                    message: "When your appointment to save database, a error occurred because of didn't find any appointment info data in state.",
                };
            }


            const appointmentDoctor = await doctorRepository.findById(state.appointmentInfos?.appointmentData.appointmentDoctor).select("sessionDuration");

            console.log(" db state => appointment doctor ", appointmentDoctor);
            const validatedData = appointmentSchema.parse({
                appointmentDate: new Date(state.appointmentInfos?.appointmentData.appointmentDate as string),
                appointmentData: {
                    email: "dddddddddddddddd",
                    phoneNumber: state.appointmentInfos?.appointmentData.phoneNumber,
                    fullname: state.appointmentInfos?.appointmentData.fullname
                },
                doctor: state.appointmentInfos?.appointmentData.appointmentDoctor,
                department: getDepartmentByInputDepartmentName(state.appointmentInfos?.appointmentDepartment),
                duration: Number(appointmentDoctor?.sessionDuration)
            })

            console.log(" db state => validated data", validatedData);

            await appointmentRepository.create(validatedData)

            return {
                appointmentInfos: {
                    ...state.appointmentInfos,
                    isSaveDbError: false,
                }
            };
        } catch (error) {
            console.log("Error occurred when save db: ", error)
            if (error instanceof ZodError) {
                console.log("ZOD HATASIIIIIIIIIIIIIIIIIIIIIIIII");
                
                return new Command({
                    update: {
                        message: "When your appointment to save database, a validation error occurred. The appropriate data needs to be re-entered.",
                        appointmentInfos: {
                            ...state.appointmentInfos,
                            isSaveDbError: true,
                            validationErrors: error.flatten().fieldErrors,
                        }
                    },
                    goto: END,
                });
            }
            return new Command({
                update: {
                    message: "When your appointment to save database, a error occurred. Could you please repeat that?",
                    appointmentInfos: {
                        ...state.appointmentInfos,
                        isSaveDbError: true,
                    }
                },
                goto: END,
            });
        }
    }
}

export default AppointmentSaveDb;