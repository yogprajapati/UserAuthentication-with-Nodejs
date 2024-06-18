const express = require("express")
const router = express.Router()
const User = require('../models/users')
const cookie = require('cookie-parser')
// const passport = require('passport')
// const userController = require('../controllers/usercontroller')
// router.use(passport.initialize()); 
// router.use(passport.session());
// require('../passport')

// router.use(passport.initialize()); 
// router.use(passport.session());

router.get('/', (req, res) => {
    res.render('index', {
        title: 'Home page!!'
    })
})

router.get('/register', (req, res) => {
    res.render('register', {
        title: 'Registration page..'
    })
})

// router.get('/auth/google' , passport.authenticate('google', { scope: 
// 	[ 'email', 'profile' ]
// }));

// router.get( '/auth/google/callback',
// 	passport.authenticate( 'google', { 
// 		successRedirect: '/dashboard', 
// 		failureRedirect: '/failure'
// }));

// // Success 
// router.get('/dashboard' , userController.successGoogleLogin); 

// // failure 
// router.get('/failure' , userController.failureGoogleLogin);


router.post('/login', async (req, res) => {
    try {

        const user = await User.findOne({ email: req.body.email })

        if (!user) {
            req.session.message = {
                type: 'Login unsuccessful',
                message: 'User not found!'
            };
            return res.redirect('/');
        }

        const isMatch = req.body.password === user.password

        if (!isMatch) {
            req.session.message = {
                type: 'Login unsuccessful',
                message: 'Invalid password!'
            };
            return res.redirect('/');
        }

        req.session.userId = user._id;
        req.session.message = {
            type: 'Login successful',
            message: 'User was authenticated!'
        };

        if (req.body.rememberMe) {
            res.cookie('email', user.email, {
                httpOnly: false,
                maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
            });
        }

        res.redirect('/dashboard')
    } catch (err) {
        console.error(err);
        req.session.message = {
            type: 'Login unsuccessful',
            message: 'An error occurred during authentication!'
        };
    }
})

function isAuthenticated(req, res, next) {
    if (req.session.userId) {
        return next();
    } else {
        res.redirect('/login');
    }
}


router.get('/dashboard', isAuthenticated , async (req, res) => {
    try {
        const user = await User.findById(req.session.userId);
        if (!user) {
            req.session.message = {
                type: 'Error',
                message: 'User not found!'
            };
            return res.redirect('/login');
        }

        res.render('dashboard', { user }); // Assuming you're using a template engine like EJS, Pug, etc.
    } catch (err) {
        console.error(err);
        req.session.message = {
            type: 'Error',
            message: 'An error occurred while retrieving user data!'
        };
        res.redirect('/');
    }
});

router.post('/register', async (req, res) => {

    const user = new User({
        username: req.body.name,
        email: req.body.email,
        password: req.body.password,
    })

    await user.save()
        .then(result => {
            req.session.message = {
                type: 'success',
                message: 'User added successfully!!'
            }
            res.redirect('/')
        })
        .catch(err => {
            console.log(err);
            res.send(`Some error occured while storing usser data..`)

        })

})
router.get('/login', (req, res) => {
    const email = req.cookies['email'] || '';
    console.log(email);
    res.render('login', { email,title:'Login Page' });
})

router.post('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.error('Error destroying session:', err);
            return res.status(500).send('Error logging out');
        }
        // Clear any additional cookies if necessary
        res.clearCookie('connect.sid'); 
        // Redirect to home page
        res.redirect('/');
    });
});


module.exports = router