const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true, select: false },
  privacy: { type: Boolean, default: false }
});

// Hash password before saving
userSchema.pre('save', async function(){
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Compare password
userSchema.methods.comparePassword = function(password){
  return bcrypt.compare(password, this.password);
}

module.exports = mongoose.model('User', userSchema);