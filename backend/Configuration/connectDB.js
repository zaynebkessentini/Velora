const mongoose=require('mongoose');
module.exports=async function connectDB(){
 if(!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
 await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:5000});
 console.log('MongoDB connected');
};
