const express = require("express")
require('dotenv').config();
const session = require('express-session')
const app = express()
const PORT = process.env.PORT
const mongoose = require('mongoose')
const cookie = require('cookie-parser')


// Database connectivity
mongoose.connect(process.env.DBI_URI)
.then(result =>{
  console.log(`Database is connected`);
})
.catch(err =>{
  console.log('Error while connecting to the database..');
})

// Cookie parser
app.use(cookie())


// View engine ejs
app.set('view engine','ejs')

// SOme Middlewares that i also dont known
app.use(express.urlencoded({extended:false}));
app.use(express.json());
app.use(session({
    secret: "My secret key",
    saveUninitialized: true,
    resave: false,
    cookie: { secure: false }
}))

app.use((req,res,next)=>{
  res.locals.message = req.session.message
  console.log(res.locals.message);
  delete req.session.message
  next();
})

app.use('/src',express.static('src'))

app.use("",require("./routes/routes"))

app.listen(PORT,()=>{
    console.log(`Server is started at http://localhost:${PORT}`);
})

