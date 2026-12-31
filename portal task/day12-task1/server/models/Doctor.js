import mongoose from 'mongoose'
const schema=new mongoose.Schema({ name:{type:String,required:true,trim:true,minlength:2,maxlength:80}, specialty:{type:String,required:true,trim:true,minlength:2,maxlength:60}, room:{type:String,required:true,trim:true,maxlength:20} },{timestamps:true});
export default mongoose.model('Doctor', schema);
