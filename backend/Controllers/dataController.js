const UserData=require('../Models/UserData');
const allowedKinds=new Set(['favorites','outfits','wearlog','planner','wishlist','settings']);
exports.validateKind=(req,res,next)=>allowedKinds.has(req.params.kind)?next():res.status(400).json({message:'Unsupported user-data resource'});
exports.get=async(req,res,next)=>{try{const row=await UserData.findOne({owner:req.auth.id,kind:req.params.kind});res.json({data:row?.data??null})}catch(e){next(e)}};
exports.put=async(req,res,next)=>{try{if(!Object.prototype.hasOwnProperty.call(req.body||{},'data'))return res.status(400).json({message:'data is required'});const row=await UserData.findOneAndUpdate({owner:req.auth.id,kind:req.params.kind},{owner:req.auth.id,kind:req.params.kind,data:req.body.data},{upsert:true,new:true,setDefaultsOnInsert:true,runValidators:true});res.json({data:row.data})}catch(e){next(e)}};
