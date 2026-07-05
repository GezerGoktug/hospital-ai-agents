import { Request } from "express";

type ValueTypes = string | number | Array<number | string> | null;

const getQueryParams = <T extends Record<string, ValueTypes>>(
    req: Request,
    initialState: T
) => {
    const obj = { ...initialState } as T;

    Object.keys(initialState).forEach((key) => {
        const param = req.query[key];
        if (param !== undefined) {
            const defaultValue = initialState[key as keyof T];

            if (typeof defaultValue === 'number') {
                obj[key as keyof T] = Number(param) as T[keyof T];
            } else if (param === 'null') {
                obj[key as keyof T] = null as T[keyof T];
            } else if (Array.isArray(defaultValue) || typeof defaultValue === "string") {
                obj[key as keyof T] = param as T[keyof T];
            }
        }
    });

    return obj;
};

export default getQueryParams;