import { endOfDay, isMatch, parse, startOfDay } from 'date-fns';
import { appointmentRepository } from '../repository';

export class AppointmentService {

    public static async getAppointmentById(id: string, query: { date: string }) {
        const { date } = query;

        let filterDateQuery = {}
        if (date.trim().length > 0) {
            if (isMatch(date, 'dd-MM-yyyy')) {
                const filterDate = parse(date, "dd-MM-yyyy", new Date());
                const startOfFilterDate = startOfDay(filterDate);
                const endOfFilterDate = endOfDay(filterDate);
                filterDateQuery = {
                    appointmentDate: {
                        $gte: startOfFilterDate,
                        $lte: endOfFilterDate
                    }
                }
            }
            else {
                throw new Error("Date field is not in appropriate format");
            }
        }

        const appointments = await appointmentRepository.find({
            doctor: id,
            ...filterDateQuery
        });
        return appointments;
    }
}