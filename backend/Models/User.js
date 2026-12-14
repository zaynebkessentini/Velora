const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  name:{type:String,required:true,trim:true},
  email:{type:String,required:true,unique:true,lowercase:true,trim:true},
  passwordHash:{type:String,required:true,select:false},
  accountType:{type:String,enum:['user','partner','admin'],default:'user'},
  gender:{type:String,enum:['male','female'],default:'male'},
  brand:{type:String,default:''},
  plan:{type:String,enum:['free','premium'],default:'free'},
  aiUsage:{day:{type:String,default:''},count:{type:Number,default:0}},
  wardrobeInitialized:{type:Boolean,default:false}
},{timestamps:true});
module.exports=mongoose.model('User',schema);
