import type {
    QueryFilter,
    Model,
    QueryOptions,
    UpdateQuery,
} from "mongoose";

const createBaseRepository = <T>(Model: Model<T>) => ({
    create(data: Partial<T>) {
        return Model.create(data);
    },

    find(filter: QueryFilter<T> = {} as QueryFilter<T>) {
        return Model.find(filter);
    },

    findOne(filter: QueryFilter<T> = {} as QueryFilter<T>) {
        return Model.findOne(filter);
    },

    findById(id: string) {
        return Model.findById(id);
    },

    exists(filter: QueryFilter<T> = {} as QueryFilter<T>) {
        return Model.exists(filter);
    },

    count(filter: QueryFilter<T> = {} as QueryFilter<T>) {
        return Model.countDocuments(filter);
    },

    updateOne(
        filter: QueryFilter<T> = {} as QueryFilter<T>,
        data: UpdateQuery<T> = {} as UpdateQuery<T>,
        options: QueryOptions = {}
    ) {
        return Model.findOneAndUpdate(filter, data, {
            new: true,
            runValidators: true,
            ...options,
        });
    },

    findOneAndUpdate(
        filter: QueryFilter<T> = {} as QueryFilter<T>,
        data: UpdateQuery<T> = {} as UpdateQuery<T>,
        options: QueryOptions = {}) {
        return Model.findOneAndUpdate(
            filter,
            data,
            { new: true, runValidators: true, ...options, }
        );
    },

    updateById(
        id: string,
        data: UpdateQuery<T> = {} as UpdateQuery<T>,
        options: QueryOptions = {}
    ) {
        return Model.findByIdAndUpdate(id, data, {
            new: true,
            runValidators: true,
            ...options,
        });
    },

    deleteOne(filter: QueryFilter<T> = {} as QueryFilter<T>) {
        return Model.findOneAndDelete(filter);
    },

    deleteById(id: string) {
        return Model.findByIdAndDelete(id);
    },
});

export default createBaseRepository;