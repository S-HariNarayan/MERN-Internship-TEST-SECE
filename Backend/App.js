const express=require("express");
const app=express();
const {rateLimit}=require('express-rate-limit')
const port=process.env.PORT||3000;
const cors=require('cors')
app.use(cors());
const mongoose=require('mongoose')
const bcrypt=require('bcrypt')
const jwt=require('jsonwebtoken')
const dotenv=require('dotenv')


const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: (req) => req.user ? 100 : 20
})
app.use(limiter)


// Create your schema and model here
let categorySchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    description: String,
    createdAt: { type: Date, default: Date.now }
})

let categoryModel = mongoose.model('categories', categorySchema)

// Create your APIs below
app.post('/categories', async (req, res) => {
    try {
        let data = await categoryModel.create(req.body)
        res.status(201).json(data)
    } catch (err) {
        res.json({ msg: err.message })
    }
})

// READ ALL
app.get('/categories', async (req, res) => {
    try {
        let data = await categoryModel.find()
        res.json(data)
    } catch (err) {
        res.json({ msg: err.message })
    }
})

// READ ONE
app.get('/categories/:id', async (req, res) => {
    try {
        let data = await categoryModel.findById(req.params.id)
        res.json(data)
    } catch (err) {
        res.json({ msg: err.message })
    }
})

// UPDATE
app.put('/categories/:id', async (req, res) => {
    try {
        await categoryModel.findByIdAndUpdate(req.params.id, req.body)
        res.json({ msg: "Category updated" })
    } catch (err) {
        res.json({ msg: err.message })
    }
})

// DELETE
app.delete('/categories/:id', async (req, res) => {
    try {
        await categoryModel.findByIdAndDelete(req.params.id)
        res.json({ msg: "Category deleted" })
    } catch (err) {
        res.json({ msg: err.message })
    }
})

// add otp field in user schema
otp: String

// FORGOT PASSWORD
app.post('/forgot-password', async (req, res) => {
    try {
        let { email } = req.body
        let user = await usermodel.findOne({ email })
        if (!user) return res.json({ msg: "User not found" })

        let otp = Math.floor(100000 + Math.random() * 900000).toString()
        user.otp = otp
        await user.save()

        // send email using nodemailer (logic assumed)
        res.json({ msg: "OTP sent to email" })
    } catch (err) {
        res.json({ msg: err.message })
    }
})

// RESET PASSWORD
app.post('/reset-password', async (req, res) => {
    try {
        let { email, otp, newPassword } = req.body
        let user = await usermodel.findOne({ email, otp })
        if (!user) return res.json({ msg: "Invalid OTP" })

        user.password = await bcrypt.hash(newPassword, 10)
        user.otp = null
        await user.save()

        res.json({ msg: "Password reset successful" })
    } catch (err) {
        res.json({ msg: err.message })
    }
})

app.get('/products', async (req, res) => {
    let page = parseInt(req.query.page) || 1
    let limit = parseInt(req.query.limit) || 10

    let skip = (page - 1) * limit
    let total = await finalproduct.countDocuments()

    let products = await finalproduct.find().skip(skip).limit(limit)

    res.json({
        products,
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalProducts: total
    })
})

app.get('/products/search', async (req, res) => {
    let { query, minPrice, maxPrice } = req.query

    let filter = {}

    if (query) filter.title = { $regex: query, $options: "i" }
    if (minPrice || maxPrice) {
        filter.price = {}
        if (minPrice) filter.price.$gte = minPrice
        if (maxPrice) filter.price.$lte = maxPrice
    }

    let data = await finalproduct.find(filter)
    res.json(data)
})

const validateSignup = (req, res, next) => {
    let { username, email, password } = req.body

    let emailRegex = /\S+@\S+\.\S+/
    let passRegex = /\d/

    if (!username || username.length < 3 || !/^[a-z0-9]+$/i.test(username))
        return res.json({ msg: "Invalid username" })

    if (!emailRegex.test(email))
        return res.json({ msg: "Invalid email" })

    if (password.length < 8 || !passRegex.test(password))
        return res.json({ msg: "Weak password" })

    next()
}

const errorHandler = (err, req, res, next) => {
    console.error(`[${new Date().toISOString()}]`, err.message)
    res.status(500).json({ msg: "Server error" })
}

app.use(errorHandler)

const multer = require("multer")

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => cb(null, Date.now() + file.originalname)
})

const upload = multer({ storage })

app.post('/products', upload.single('image'), async (req, res) => {
    let data = await finalproduct.create({
        title: req.body.title,
        price: req.body.price,
        img: req.file.path
    })
    res.json(data)
})
