require('dotenv').config();
const express=require('express');
const cors=require('cors');
const app=express();
app.use(cors({origin:process.env.CLIENT_ORIGIN||'http://localhost:5173'}));
app.use(express.json({limit:'100kb'}));
app.use('/api/auth', require('./Routes/authRoutes'));
app.get('/api/health',(_req,res)=>res.status(require('mongoose').connection.readyState===1?200:503).json({status:require('mongoose').connection.readyState===1?'ok':'database unavailable'}));
app.use((_req,res)=>res.status(404).json({message:'Route not found'}));
const connectDB=require('./Configuration/connectDB');
async function start(){try{await connectDB();app.listen(process.env.PORT||5000,()=>console.log('Velora API started'))}catch{console.error('Database connection failed. Check MONGODB_URI and ensure MongoDB is running.');process.exitCode=1}}
start();
