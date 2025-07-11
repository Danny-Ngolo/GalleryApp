import express from 'express';
import multer from 'multer';
import User from './../models/User.js';
import {__mainDir} from './../app.js';
import path from 'path';
import fs from 'fs';

const router = express.Router();

const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        cb(null, `${path.join(__mainDir, 'uploads')}`);
    },
    filename: function(req, file, cb) {
        cb(null, `${Date.now()}_${file.originalname}`);
    }
});

const upload = multer({storage});

router.get('/', async (req, res) => {

    try {
        const users = await User.find();
        
        res.render('index', {
            title: 'Home Page',
            users
        });
    } catch(err) {
        res.status(404).json({
            type: 'danger',
            message: err.message
        })
    }
});

router.get('/add', (req, res) => {
    res.render('add_users', {title: 'Add User'})
});

router.post('/add', upload.single('image'), async (req, res) => {

    const data = {
       name: req.body.name,
       email: req.body.email,
       image: req.file.filename,
       phone: req.body.phone
    };

    try {
        const user = await User.create(data);

        console.log('user from back', user);
        req.session.message = {
            status: 'success',
            message: 'User created successfully!'
        };

        res.redirect('/')
    } catch(err) {
        res.status(400).json({
            type: 'danger',
            message: err.message
        })
    }
});

router.get('/edit/:userId', async (req, res) => {
    try {
        const userToUpdate = await User.findById(req.params.userId);

        console.log(userToUpdate)
        res.render('edit_user', {
            title: 'Edit User',
            user: userToUpdate
        });
    } catch(err) {
        res.status(400).json({
            type: 'danger',
            message: err.message
        })
    }
});

router.post('/update/:userId', async (req, res) => {
    try {
        const userToUpdate = await User.findById(req.params.userId);
        const filePath = `${path.join(__mainDir, 'uploads/', userToUpdate.image)}`;

        fs.unlink(filePath, async (err) => {
            if(err) console.log('err', err.message);

            upload.single('image')(req, res, async function() {
                const updatedData = Object.assign({}, req.body, {image: req.file.filename});
        
                try {
                    const user = await User.findByIdAndUpdate(req.params.userId, updatedData, {
                        new: true,
                        runValidators: true
                    });
            
                    req.session.message = {
                        status: 'success',
                        message: 'User updated successfully',
                        user: user
                    };
            
                    res.redirect('/')
                } catch(err) {
                    throw new Error(err.message)
                };
            });
        
        })
    } catch(err) {
        res.status(400).json({
            type: 'danger',
            message: err.message
        }) 
    }
});

router.get('/delete/:userId', async (req, res) => {
    try {
        const userToDelete = await User.findById(req.params.userId);
        const filePath = `${path.join(__mainDir, 'uploads/', userToDelete.image)}`;

        fs.unlink(filePath, (err) => {
            if(err) console.log(err.message);

            User.deleteOne({_id: req.params.userId})
                .then((user) => {
                console.log('user deleted: ', user)
                req.session.message = {
                    status: 'success', 
                    message: 'User deleted successfully!'
                };

                res.redirect('/');
            }).catch(err => {
                res.status(404).json({
                    type: 'danger',
                    message: err.message
                })
            })
        })
    } catch(err) {
        res.status(404).json({
            type: 'danger',
            message: err.message
        })
    };
});

export default router