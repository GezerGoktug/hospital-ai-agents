import { Request, Response } from "express"
import ResponseHandler from "../../../shared/utils/response";
import getQueryParams from "../../../shared/utils/query";
import { AppointmentService } from "../services/appointment.service";
import { createError } from "../../../shared/utils/error";

export const getAppointmentsById = async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const queries = getQueryParams<{ date: string }>(req, { date: '' })
    try {
        const appointments = await AppointmentService.getAppointmentById(id, queries)
        ResponseHandler.success(res, 200, appointments);
    } catch (error) {
        console.log("Get Appointments By Id Error => ", error);
        if (error instanceof Error)
            ResponseHandler.error(res, 400, createError<string>(req, error.message));

        ResponseHandler.error(res, 400, createError<string>(req, "When get appointments, a error occurred"));
    }
} 