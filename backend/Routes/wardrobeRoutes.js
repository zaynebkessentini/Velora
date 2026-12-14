const r=require('express').Router(),auth=require('../Middleware/isAuth'),c=require('../Controllers/wardrobeController');
r.use(auth);
r.get('/',c.list);
r.post('/items',c.create);
r.get('/items/:itemId',c.getOne);
r.patch('/items/:itemId',c.update);
r.delete('/items/:itemId',c.remove);
r.put('/',c.replace);
module.exports=r;
