const mongoose=require('mongoose');
const schema=new mongoose.Schema({owner:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},data:{type:mongoose.Schema.Types.Mixed,required:true},status:{type:String,enum:['pending','approved','rejected'],default:'pending'},reviewedAt:Date},{timestamps:true});
module.exports=mongoose.model('PartnerProduct',schema);
