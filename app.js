// Importing necessary modules
// Express ko require kara hai, kyuki vo use ho sake, usko require karek express variable me rkha hai.
const express = require('express');
// Creating an instance of the Express application
const app = express();
// Importing the user model
const userModel = require('./models/user');
// why path is required?? - To get the path of the current directory
const path = require('path');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Setting up the view engine and views path
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "public/view"));

// Middleware to parse JSON and URL-encoded data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serving static files
app.use(express.static(path.join(__dirname, 'public')));

// Using cookie-parser middleware
app.use(cookieParser());

// Starting the server
app.listen(3000, () => {
    console.log("Server is running on port 3000");
});

// Route for the home page
app.get('/', (req, res) => {
    // Rendering the index.ejs view
    res.render('signup');
});

// Route for creating a new user
app.post('/signup', async (req, res) => {
    // Destructuring the request body
    let { username, email, password, age } = req.body;

    // Generating a salt and hashing the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    password = hashedPassword;

    // Creating a new user in the database
    await userModel.create({ username, email, password, age });

    // Signing a JWT and setting it as a cookie
    jwt.sign({ email }, 'secretkey', (err, token) => {
        if (err) {
            console.log(err);
        } else {
            res.cookie('token', token);
        }
    });
    
    // Redirecting to the login page
    res.redirect('/login');
});

// Route for logging out
app.get("/logout", (req, res) => {
    // Clearing the token cookie
    res.cookie('token', '');
    // Redirecting to the home page
    res.redirect('/');
});

// Route for the login page
app.get('/login', (req, res) => {
    // Rendering the login.ejs view
    res.render('login');
});

app.post('/login' , async(req , res) => {
  let user = await userModel.findOne({email : req.body.email});
    if(!user){
        return res.send("User not found");
    }  
    bcrypt.compare(req.body.password , user.password , (err, result) => {
        if(result){
            res.render('user');
        }
        else {
            res.send("Invalid Password");
        }   
   });
});