const mongoose=require('mongoose');
const schema=new mongoose.Schema({owner:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},kind:{type:String,required:true},data:{type:mongoose.Schema.Types.Mixed,default:null}},{timestamps:true});
schema.index({owner:1,kind:1},{unique:true});
module.exports=mongoose.model('UserData',schema);
