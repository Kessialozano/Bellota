// models/Product.js
const mongoose = require('mongoose');

const PresentacionSchema = new mongoose.Schema({
    size:  { type: String, required: true },
    price: { type: String, required: true },
    min:   { type: String, required: true }
}, { _id: false });

const ProductSchema = new mongoose.Schema({
    name:        { type: String, required: [true,'Nombre requerido'], trim: true },
    emoji:       { type: String, default: '📦' },
    description: { type: String, required: [true,'Descripción requerida'], trim: true },
    badge:       { type: String, default: '' },
    category:    { type: String, enum: ['kraft','compostable','vidrio','bagazo','otro'], default: 'otro' },
    price:       { type: Number, required: [true,'Precio requerido'], min: 0 },
    priceUnit:   { type: String, default: '/pieza' },
    minQty:      { type: Number, default: 1 },
    tags:        [{ type: String }],
    active:      { type: Boolean, default: true },
    catalogo: {
        presentaciones: [PresentacionSchema],
        materiales:      [String],
        certificaciones: [String],
        caracteristicas: [String]
    }
}, { timestamps: true });

ProductSchema.index({ category: 1 });
ProductSchema.index({ active: 1 });

module.exports = mongoose.model('Product', ProductSchema);
