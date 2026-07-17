import type { AxiosError } from "axios";

export interface IResponse<T> {
    statusCode: number,
    success: boolean,
    data: T
}

type Error = {
    path: string;
    hostName: string;
    createdAt: Date;
    errorMessage: string | Record<string, string[]>;
}

export type IError = AxiosError<{ error: Error }>;

export type Modify<T, R> = Omit<T, keyof R> & R;