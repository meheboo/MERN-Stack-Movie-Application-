import Category from '../models/Category.js';

export const getAllCategories = async () => {
  return await Category.find({ isActive: true }).sort({ name: 1 });
};

export const getCategoryById = async (id) => {
  const category = await Category.findById(id);
  if (!category) {
    throw new Error('Category not found');
  }
  return category;
};

export const createCategory = async (categoryData) => {
  const { name, description } = categoryData;

  const categoryExists = await Category.findOne({ name });
  if (categoryExists) {
    throw new Error('Category already exists');
  }

  const category = await Category.create({ name, description });
  return category;
};

export const updateCategory = async (id, categoryData) => {
  const category = await Category.findById(id);
  if (!category) {
    throw new Error('Category not found');
  }

  category.name = categoryData.name || category.name;
  category.description = categoryData.description || category.description;
  category.isActive = categoryData.isActive !== undefined ? categoryData.isActive : category.isActive;

  const updatedCategory = await category.save();
  return updatedCategory;
};

export const deleteCategory = async (id) => {
  const category = await Category.findById(id);
  if (!category) {
    throw new Error('Category not found');
  }

  await Category.findByIdAndDelete(id);
  return { message: 'Category deleted successfully' };
};
