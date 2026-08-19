import mongoose from "mongoose";
import z from "zod";

const DepartmentSchema = z.enum(["HR", "IT", "SALES"]);
const IntentSchema = z.enum(["GENERAL_INFO", "APPOINTMENT"]);

export const classifierAgentOutputSchema = z.object({
    department: DepartmentSchema.optional(),
    userIntent: IntentSchema.optional(),
});

export const appointmentSchema = z.object({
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
});