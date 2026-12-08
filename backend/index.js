require('dotenv').config();
const express=require('express');
const cors=require('cors');
const app=express();
app.use(cors({origin:process.env.CLIENT_ORIGIN||'http://localhost:5173'}));
app.use(express.json({limit:'100kb'}));
app.use('/api/auth', require('./Routes/authRoutes'));
app.use('/api/wardrobe', require('./Routes/wardrobeRoutes'));
app.use('/api/outfits', require('./Routes/outfitRoutes'));
app.use('/api/wear', require('./Routes/wearRoutes'));
app.use('/api/plans', require('./Routes/plannerRoutes'));
app.use('/api/gaps', require('./Routes/gapRoutes'));
app.use('/api/partner/products', require('./Routes/partnerRoutes'));
app.use('/api/ai', require('./Routes/aiRoutes'));
app.get('/api/health',(_req,res)=>res.status(require('mongoose').connection.readyState===1?200:503).json({status:require('mongoose').connection.readyState===1?'ok':'database unavailable'}));
app.use((_req,res)=>res.status(404).json({message:'Route not found'}));
const connectDB=require('./Configuration/connectDB');
async function start(){try{if(!process.env.JWT_SECRET || process.env.JWT_SECRET.length<32) throw new Error('JWT_SECRET must be at least 32 characters');await connectDB();app.listen(process.env.PORT||5000,()=>console.log('Velora API started'))}catch(error){console.error(error.message);process.exitCode=1}}
start();
