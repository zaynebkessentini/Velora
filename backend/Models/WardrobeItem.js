const mongoose=require('mongoose');
const schema=new mongoose.Schema({
 owner:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
 itemId:{type:String,required:true}, data:{type:mongoose.Schema.Types.Mixed,required:true}
},{timestamps:true});
schema.index({owner:1,itemId:1},{unique:true});
module.exports=mongoose.model('WardrobeItem',schema);
