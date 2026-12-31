import mongoose from 'mongoose'
const schema=new mongoose.Schema({
  patientName:{type:String,required:true,trim:true,minlength:2,maxlength:80},
  phone:{type:String,required:true,trim:true,match:[/^[0-9+\-\s()]{7,20}$/,'Phone number format is invalid']},
  doctor:{type:mongoose.Schema.Types.ObjectId, ref:'Doctor', required:true},
  appointmentDate:{type:Date,required:true},
  reason:{type:String,required:true,trim:true,minlength:3,maxlength:200},
  status:{type:String,enum:['booked','completed','cancelled'],default:'booked'}
},{timestamps:true});
schema.index({doctor:1, appointmentDate:1});
export default mongoose.model('Appointment', schema);
