import mongoose from "mongoose";

// Defines the food item data structure.
const foodSchema = new mongoose.Schema({
  name: {type:String,required:true},
  image: {type:String,required:true},
  priceCent: {type:Number,required:true},
  description: {type:String,required:true},
  category: {type:String,required:true}
})

const FoodModel = mongoose.model.food || mongoose.model("food", foodSchema)

export default FoodModel;