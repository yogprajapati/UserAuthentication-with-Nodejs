const successGoogleLogin = (req, res) => {
    if (!req.user)
    res.redirect('/failure');
    console.log(req.user);
    res.render('dashboard', {
        user: req.user
    })
}

const failureGoogleLogin = (req, res) => {
    res.send("Error");
}

module.exports = {
    successGoogleLogin,
    failureGoogleLogin
}