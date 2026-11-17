require('dotenv').config();
const express=require('express');
const cors=require('cors');
const app=express();
app.use(cors({origin:process.env.CLIENT_ORIGIN||'http://localhost:5173'}));
app.use(express.json({limit:'100kb'}));
app.get('/api/health',(_req,res)=>res.json({status:'ok'}));
app.use((_req,res)=>res.status(404).json({message:'Route not found'}));
app.listen(process.env.PORT||5000,()=>console.log('Velora API started'));
