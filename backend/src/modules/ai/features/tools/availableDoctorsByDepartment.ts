import { tool } from "langchain"
import Doctor from "../../models/doctor.model";
import { getDepartmentByInputDepartmentName } from "../../utils";
import { DepartmentType } from "../../types";

const availableDoctorsByDepartmentTool = tool(
    async (input: { department: DepartmentType }) => {

        const doctors = await Doctor
            .find({ department: getDepartmentByInputDepartmentName(input.department) })
            .select("firstName lastName jobTitle image sessionDuration");

        return JSON.stringify(doctors);
    },
    {
        name: "available_doctors_by_department",
        description: "Get available doctor for department",
        schema: {
            type: "object",
            properties: {
                department: { type: "string", enum: ["DENTIST", "EYE"] }
            },
            required: ["department"],
        }
    }
);

export default availableDoctorsByDepartmentTool;