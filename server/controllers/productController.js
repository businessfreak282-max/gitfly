import mongoose from "mongoose";
import Product from "../models/Product.js";
import Category from "../models/Category.js";

function categoryFilter(value) {
  if (!value) return null;
  if (mongoose.isValidObjectId(value)) return { category: value };

  return Category.findOne({ $or: [{ slug: value }, { name: value }] }).then(
    (category) => (category ? { category: category._id } : { _id: null })
  );
}

export async function getProducts(request, response, next) {
  try {
    const filter = request.query.includeInactive === "true" ? {} : { active: true };
    const categoryCriteria = await categoryFilter(request.query.category);
    if (categoryCriteria) Object.assign(filter, categoryCriteria);

    if (request.query.collection) {
      const collection =
        request.query.collection.toLowerCase() === "premium"
          ? "Premium"
          : request.query.collection.toLowerCase() === "affordable"
            ? "Affordable"
            : null;
      if (!collection) {
        return response.status(400).json({
          message: "Collection must be Affordable or Premium.",
        });
      }
      filter.collectionType = collection;
    }

    const products = await Product.find(filter)
      .populate("category", "name slug")
      .sort({ createdAt: -1 });
    response.json(
      products.map((product) => ({
        ...product.toObject(),
        collection: product.collectionType,
      }))
    );
  } catch (error) {
    next(error);
  }
}

export async function getProduct(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      return response.status(400).json({ message: "Invalid product ID." });
    }
    const product = await Product.findById(request.params.id).populate(
      "category",
      "name slug"
    );
    if (!product) return response.status(404).json({ message: "Product not found." });
    response.json({
      ...product.toObject(),
      collection: product.collectionType,
    });
  } catch (error) {
    next(error);
  }
}

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeCollection(value) {
  const collection = cleanText(value || "");
  if (/^affordable$/i.test(collection)) return "Affordable";
  if (/^premium$/i.test(collection)) return "Premium";
  return null;
}

function productInput(body, requireCategory = false) {
  const name = cleanText(body.name);
  const description = cleanText(body.description);
  const image = cleanText(body.image);
  const category = cleanText(body.category);
  const collectionType = normalizeCollection(body.collectionType || body.collection);
  const price = Number(body.price);
  const stock = Number(body.stock);

  const errors = [];
  if (!name) errors.push("Product name is required.");
  if (!Number.isFinite(price) || price < 0) errors.push("Price must be a non-negative number.");
  if (!Number.isFinite(stock) || stock < 0 || !Number.isInteger(stock)) {
    errors.push("Stock must be a non-negative integer.");
  }
  if (!collectionType) errors.push("Collection must be Affordable or Premium.");
  if (requireCategory && (!category || !mongoose.isValidObjectId(category))) {
    errors.push("A valid category is required.");
  } else if (category && !mongoose.isValidObjectId(category)) {
    errors.push("A valid category is required.");
  }

  return {
    errors,
    value: {
      name,
      description,
      image,
      category,
      collectionType,
      price,
      stock,
      active: typeof body.active === "boolean" ? body.active : true,
    },
  };
}

async function validatedCategory(categoryId) {
  if (!categoryId) return null;
  if (!mongoose.isValidObjectId(categoryId)) return null;
  return Category.findById(categoryId);
}

export async function createProduct(request, response, next) {
  try {
    const input = productInput(request.body, true);
    if (input.errors.length) return response.status(400).json({ message: "Validation failed.", errors: input.errors });
    if (!(await validatedCategory(input.value.category))) {
      return response.status(400).json({ message: "Category does not exist." });
    }
    const product = await Product.create(input.value);
    await product.populate("category", "name slug");
    response.status(201).json({ ...product.toObject(), collection: product.collectionType });
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) return response.status(400).json({ message: "Invalid product ID." });
    const input = productInput(request.body, true);
    if (input.errors.length) return response.status(400).json({ message: "Validation failed.", errors: input.errors });
    if (!(await validatedCategory(input.value.category))) {
      return response.status(400).json({ message: "Category does not exist." });
    }
    const product = await Product.findByIdAndUpdate(request.params.id, input.value, {
      returnDocument: "after",
      runValidators: true,
    }).populate("category", "name slug");
    if (!product) return response.status(404).json({ message: "Product not found." });
    response.json({ ...product.toObject(), collection: product.collectionType });
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) return response.status(400).json({ message: "Invalid product ID." });
    const product = await Product.findByIdAndDelete(request.params.id);
    if (!product) return response.status(404).json({ message: "Product not found." });
    response.json({ message: "Product deleted." });
  } catch (error) {
    next(error);
  }
}
