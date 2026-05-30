const mongoose = require('mongoose')
mongoose.connect("mongodb://127.0.0.1:27017/miniProject")

const userSchema = mongoose.Schema({
    name:String,
    username:String,
    password:String,
    posts:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:'post'
    }],
    email:String,
    age:Number,
    profilePic:{
        type: String,
        default: 'default.png'
    }
})

module.exports = mongoose.model('user',userSchema)