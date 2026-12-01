// models/Order.js
const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema({
    product:   { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    productId: { type: Number },              // local catalog id fallback
    name:      { type: String },
    quantity:  { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 }
}, { _id: false });

const OrderSchema = new mongoose.Schema({
    user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    items:     { type: [OrderItemSchema], required: true },
    wholesale: { type: Boolean, default: false },
    subtotal:  { type: Number, required: true, min: 0 },
    discount:  { type: Number, default: 0, min: 0 },
    total:     { type: Number, required: true, min: 0 },
    status:    { type: String, enum: ['pending','confirmed','shipped','delivered','cancelled'], default: 'pending' },
    notes:     { type: String, default: '' },
    // Wholesale inquiry fields
    contactName:  String,
    contactEmail: String,
    estimatedQty: Number,
    type: { type: String, enum: ['order','wholesale_inquiry'], default: 'order' }
}, { timestamps: true });

OrderSchema.index({ user: 1, createdAt: -1 });
OrderSchema.index({ status: 1 });

module.exports = mongoose.model('Order', OrderSchema);
