import mongoose from 'mongoose'
const userSchema = new mongoose.Schema({
  name: { type:String, required:[true,'Name is required'], trim:true, minlength:2, maxlength:80 },
  email: { type:String, required:[true,'Email is required'], trim:true, lowercase:true, unique:true, match:[/^[^s@]+@[^s@]+.[^s@]+$/,'Email is invalid'] },
  passwordHash: { type:String, required:true },
  role: { type:String, enum:['staff','admin'], default:'staff' },
}, { timestamps:true })
export default mongoose.model('User', userSchema)
