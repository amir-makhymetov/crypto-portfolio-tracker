
function isPositiveNumber(value) {
    return typeof value === 'number' &&
        Number.isFinite(value) &&
        value > 0;
}

export function validateCoin(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return 'Request body must be a JSON object';
    }

    if (
        typeof data.name !== 'string' ||
        data.name.trim().length === 0 ||
        data.name.trim().length > 80
    ) {
        return 'Name must contain 1 to 80 characters';
    }

    if (
        typeof data.symbol !== 'string' ||
        !/^[A-Z0-9]{1,12}$/.test(
            data.symbol.trim().toUpperCase()
        )
    ) {
        return 'Invalid cryptocurrency symbol';
    }

    if (
        typeof data.category !== 'string' ||
        data.category.trim().length === 0 ||
        data.category.trim().length > 50
    ) {
        return 'Category must contain 1 to 50 characters';
    }

    if (!isPositiveNumber(data.price)) {
        return 'Price must be a positive number';
    }

    if (!isPositiveNumber(data.purchasePrice)) {
        return 'Purchase price must be a positive number';
    }

    if (!isPositiveNumber(data.quantity)) {
        return 'Quantity must be a positive number';
    }

    if (typeof data.isActive !== 'boolean') {
        return 'isActive must be a boolean';
    }

    return null;
}
