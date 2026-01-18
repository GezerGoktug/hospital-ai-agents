export interface IError<T> {
  path: string;
  hostName: string;
  createdAt: Date;
  errorMessage: T;
}