import * as categoryService from '../services/categoryService.js';

export async function getAll(req, res) {
    const categories = await categoryService.getAllCategories();

    res.status(200).json(categories);
}
