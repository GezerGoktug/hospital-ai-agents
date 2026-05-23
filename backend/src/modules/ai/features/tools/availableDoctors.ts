import { tool } from "langchain"
import Doctor from "../../models/doctor.model";
import { getDepartmentByInputDepartmentName } from "../../utils";

const availableDoctorsTool = tool(
    async (input: { department: "EYE" | "DENTIST" }) => {

        const doctors = await Doctor.find({ department: getDepartmentByInputDepartmentName(input.department) });

        console.log("doctor ", doctors);

        return JSON.stringify(doctors);
    },
    {
        name: "available_doctor",
        description: "Get available doctor for dentist department",
        schema: {
            type: "object",
            properties: {
                department: { type: "string", enum: ["DENTIST", "EYE"] }
            },
            required: ["department"],
        }
    }
);

export default availableDoctorsTool;