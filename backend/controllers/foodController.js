import FoodModel from "../models/FoodModel.js";
import fs from 'fs/promises'

/**
 * Adds a new food item with its uploaded image.
 */
const addFood = async (req, res) => {
  try {
    const { name, description, priceCent, category } = req.body

    // Validate required fields.
    if (!name || !description || !priceCent || !category) {
      return res.status(400).json({
        message: "All food fields are required."
      })
    }
    // Ensure an image was uploaded.
    if (!req.file) {
      return res.status(400).json({
        message: "Food image is required."
      })
    }
    const price = Number(priceCent)
    // Validate the food price.
    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({
        message: "Price must be greater than zero."
      })
    }
    // Create the food item.
    const food = await FoodModel.create({
      name,
      image: req.file.filename,
      priceCent: price,
      description,
      category
    })

    res.status(201).json({ message: "Food added successfully." })
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to add food.",
    });
  }
}

/**
 * Retrieves all food items from the database.
 */
const listFood = async (req, res) => {
  try {
    const foods = await FoodModel.find();
    res.status(200).json({ data: foods })
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to retrieve food items.",
    });
  }
}

/**
 * Deletes a food item and its associated image.
 */
const removeFood = async (req, res) => {
  try {
    const { id } = req.params;
    const food = await FoodModel.findById(id)
    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food not found.",
      });
    }

    // Remove the associated image.
    try {
      await fs.unlink(`uploads/${food.image}`)
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error
      }
    }

    // Delete the food item from the database.
    await food.deleteOne();
    res.json({ success: true, message: "Food removed successfully." })

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to remove food.",
    });
  }
}

export { addFood, listFood, removeFood }