// models/User.js
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    name: {
        type: String, required: [true,'El nombre es requerido'], trim: true, maxlength: [60,'Máx 60 caracteres']
    },
    email: {
        type: String, required: [true,'El correo es requerido'], unique: true,
        lowercase: true, trim: true,
        match: [/^[\w.-]+@[\w.-]+\.\w{2,}$/, 'Correo inválido']
    },
    password: {
        type: String, required: [true,'La contraseña es requerida'], minlength: [6,'Mín. 6 caracteres'], select: false
    },
    role: {
        type: String, enum: ['user','admin'], default: 'user'
    },
    active: { type: Boolean, default: true }
}, { timestamps: true });

// Hash password before save
UserSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// Compare passwords
UserSchema.methods.comparePassword = function(candidate) {
    return bcrypt.compare(candidate, this.password);
};

// Return safe object (no password)
UserSchema.methods.toSafeObject = function() {
    const obj = this.toObject();
    delete obj.password;
    return obj;
};

module.exports = mongoose.model('User', UserSchema);
