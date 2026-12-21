
export interface IErrorDetail {
    field: string;
    message: string;
}

export class AppError extends Error {
    public statusCode: number;
    public errors?: IErrorDetail[];

    constructor(
        statusCode: number,
        message: string,
        errors?: IErrorDetail[]
    ) {
        super(message);

        this.statusCode = statusCode;
        this.name = "AppError";

        if (errors) {
            this.errors = errors;
        }

        Error.captureStackTrace(this, this.constructor);
    }
}
