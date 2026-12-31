import mongoose from 'mongoose'
const schema = new mongoose.Schema({
  patientName: { type:String, required:[true,'Patient name is required'], trim:true, minlength:2, maxlength:80 },
  phone: { type:String, required:[true,'Phone number is required'], trim:true, match:[/^[0-9+\-\s()]{7,20}$/,'Phone number format is invalid'] },
  doctorName: { type:String, required:[true,'Doctor name is required'], trim:true, minlength:2, maxlength:80 },
  appointmentDate: { type:Date, required:[true,'Appointment date is required'] },
  reason: { type:String, required:[true,'Reason is required'], trim:true, minlength:3, maxlength:200 },
  status: { type:String, enum:['booked','completed','cancelled'], default:'booked' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref:'User', required:true },
}, { timestamps:true })
export default mongoose.model('Appointment', schema)
