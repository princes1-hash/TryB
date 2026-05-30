const express = require('express')
const app = express()
const bcrypt = require('bcrypt')
const userModel = require('./models/user')
const postModel = require('./models/post')
const user = require('./models/user')
const path = require('path')
const cookieparser = require('cookie-parser')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const multer = require('multer')
const upload = require('./config/multerconfig')


app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(express.static(path.join(__dirname,'public')))
app.use(cookieparser())

app.set('view engine','ejs')




app.get('/', (req,res)=>{
   res.render('index')
})

app.get('/login',(req,res)=>{
    res.render('login')
})

app.post('/register',(req,res)=>{
    let {username,name,email,password,age} = req.body
    bcrypt.genSalt(10,(err,salt)=>{
        bcrypt.hash(password,salt, async function(err,hash){
        let user = await userModel.create({
        name,
        email,
        username,
        password:hash,
        age
    })
    let token =jwt.sign({email:user.email, userid:user._id},'sh')
    res.cookie("token", token)
    res.redirect('/login')

        })
    })


})

app.post('/login', async(req,res)=>{
    let user = await userModel.findOne({email:req.body.email})
    if(!user) return res.send('Something went wrong')
    bcrypt.compare(req.body.password,user.password, function(err,result){
    if(result == true){
     let token =jwt.sign({email:user.email, userid:user._id},'sh')
     res.cookie("token", token)
        res.redirect("/profile")
    }
    else res.send('Something went wrong')
    })
})

app.get('/logout',(req,res)=>{
    res.cookie('token','')
    res.redirect('/login')
})

app.get('/profile', isLoggedIn, async (req, res) => {
    let user = await userModel.findOne({email:req.user.email}).populate("posts");
    res.render('profile',{user})
})


app.post('/post', isLoggedIn, async (req,res)=>{
    let user = await userModel.findOne({email: req.user.email})

    let {content} = req.body
    let post = await postModel.create({
        content,
        user: user._id
        
    })
    user.posts.push(post._id)
     await user.save();
     res.redirect('/profile')
}

    )


app.get('/delete/post/:id', isLoggedIn, async (req, res) => {
    let user = await userModel.findOne({email:req.user.email})

    let post = await postModel.findOneAndDelete({_id:req.params.id})
    res.redirect('/profile')
    user.posts.pull(req.params.id);

    await user.save();


})

app.post('/update/post/:id', isLoggedIn, async (req,res)=>{

    let {updatedContent} = req.body

    let newContent = await postModel.findOneAndUpdate({_id:req.params.id},{content:updatedContent})
     res.redirect('/profile')
}

    )


app.get('/update/post/:id', isLoggedIn, async (req, res) => {
    let post = await postModel.findOne({_id:req.params.id},)
    res.render('update',{post})

})

app.get('/like/:id', isLoggedIn, async (req, res) => {
    let post = await postModel.findOne({_id:req.params.id}).populate('user')
   if(post.likes.indexOf(req.user.userid) == -1){
    post.likes.push(req.user.userid)
 
   }
   else{
    post.likes.pull(req.user.userid)
   
   }
    await post.save()

    res.redirect('/profile')

}
)


app.get('/upload',isLoggedIn,(req,res)=>{
    res.render('upload')
})

app.post('/upload', upload.single('image'), isLoggedIn, async (req, res) => {
   let user = await userModel.findOne({email:req.user.email})
   user.profilePic = req.file.filename
   await user.save()
res.redirect('/profile')

})


function isLoggedIn(req,res,next){
    if(req.cookies.token == '') return res.send('You are not Logged In')
    else{
        let data = jwt.verify(req.cookies.token, 'sh')
        req.user = data
}
    next()
}




app.listen(3000)