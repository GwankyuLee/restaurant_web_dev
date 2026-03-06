const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true }
});

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  items: [menuItemSchema]
}, { _id: false });

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  minOrder: { type: Number, required: true, default: 20 },
  deliveryFee: { type: Number, required: true, default: 5 },
  menu: [categorySchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Restaurant', restaurantSchema);
