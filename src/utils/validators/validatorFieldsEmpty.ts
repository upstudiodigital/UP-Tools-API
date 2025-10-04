export const validatorFieldsEmpty = (...fields: (string | number | null | undefined)[]): boolean => {
    return fields.some(field => field === null || field === undefined || field === "");
}