import {
    Connection,
} from "../models/connection.model";
import createBaseRepository from "../../../shared/utils/baseRepository";


const ConnectionRepository = {
    ...createBaseRepository(Connection),

    findByEmail(email: string) {
        return Connection.find({ email });
    },

    findOneByEmail(email: string) {
        return Connection.findOne({ email });
    },
};

export default ConnectionRepository;