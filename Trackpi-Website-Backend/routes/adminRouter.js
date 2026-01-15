const express=require('express')
const adminControler = require('../controllers/adminController')
const verifyJwt = require('../middlewares/jwtMiddleware')
const router=express.Router()

router.get('/',verifyJwt,adminControler.getAdmins)

router.delete('/:id',verifyJwt,adminControler.deleteAdmin)

router.post('/',verifyJwt,adminControler.addAdmin)

router.patch('/:id',verifyJwt,adminControler.editAdmin)

router.post('/adminlogin',adminControler.adminLogin)

router.patch('/updateStatus/:id',verifyJwt,adminControler.adminStatusUpdate)


module.exports=router