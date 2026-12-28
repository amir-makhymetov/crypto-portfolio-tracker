import { BadRequestError, ConflictError } from './appErrors.js';

// Converts PostgreSQL (pg) errors into application errors.
// Returns null for everything else: those errors stay unexpected (500).
export function mapPgError(err) {
    if (!err || typeof err.code !== 'string') {
        return null;
    }

    switch (err.code) {
        case '23505': // unique_violation
            return new ConflictError(
                `Record already exists: ${err.detail ?? 'duplicate value'}`
            );

        case '23503': // foreign_key_violation
            if (err.detail?.includes('is still referenced')) {
                return new ConflictError(
                    'Cannot delete: other records still reference this record'
                );
            }
            return new BadRequestError('Referenced record does not exist (check category id)');

        case '23502': // not_null_violation
            return new BadRequestError(`Field "${err.column ?? 'unknown'}" is required`);

        case '23514': // check_violation
            return new BadRequestError(
                `Value violates the rule "${err.constraint ?? 'check'}"`
            );

        case '22P02': // invalid_text_representation (e.g. text instead of a number)
        case '22003': // numeric_value_out_of_range
        case '22001': // string_data_right_truncation
            return new BadRequestError('Invalid value format or value is out of range');

        default:
            return null;
    }
}