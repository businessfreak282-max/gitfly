import Category from "../models/Category.js";
import mongoose from "mongoose";
import Product from "../models/Product.js";

export async function getCategories(request, response, next) {
  try {
    const filter = request.query.includeInactive === "true" ? {} : { active: true };
    const categories = await Category.find(filter).sort({ name: 1 });
    response.json(categories);
  } catch (error) {
    next(error);
  }
}

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function categoryInput(body) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const image = typeof body.image === "string" ? body.image.trim() : "";
  const slug = typeof body.slug === "string" && body.slug.trim()
    ? slugify(body.slug)
    : slugify(name);
  const active = typeof body.active === "boolean" ? body.active : true;
  const errors = [];
  if (!name) errors.push("Category name is required.");
  if (!slug) errors.push("A valid category slug is required.");
  return { errors, value: { name, slug, description, image, active } };
}

export async function createCategory(request, response, next) {
  try {
    const input = categoryInput(request.body);
    if (input.errors.length) return response.status(400).json({ message: "Validation failed.", errors: input.errors });
    const category = await Category.create(input.value);
    response.status(201).json(category);
  } catch (error) {
    next(error);
  }
}

export async function updateCategory(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) return response.status(400).json({ message: "Invalid category ID." });
    const input = categoryInput(request.body);
    if (input.errors.length) return response.status(400).json({ message: "Validation failed.", errors: input.errors });
    const category = await Category.findByIdAndUpdate(request.params.id, input.value, { returnDocument: "after", runValidators: true });
    if (!category) return response.status(404).json({ message: "Category not found." });
    response.json(category);
  } catch (error) {
    next(error);
  }
}

export async function deleteCategory(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) return response.status(400).json({ message: "Invalid category ID." });
    const assigned = await Product.exists({ category: request.params.id });
    if (assigned) {
      return response.status(409).json({ message: "Category is assigned to products and cannot be deleted." });
    }
    const category = await Category.findByIdAndDelete(request.params.id);
    if (!category) return response.status(404).json({ message: "Category not found." });
    response.json({ message: "Category deleted." });
  } catch (error) {
    next(error);
  }
}
