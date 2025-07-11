import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import {fileURLToPath} from 'url';
import session from 'express-session';

const __mainFile = fileURLToPath(import.meta.url);
export const __mainDir = path.dirname(__mainFile);

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5001;
const DB_URI = process.env.DB_URI;

mongoose.connect(DB_URI)
        .then(() => {
            console.log('DB connected successfully');

            app.listen(PORT, () => {
                console.log(`Server started on port ${PORT}`);
            });
        }).catch(err => {
            alert(err.message);
            console.log(err);
        });

app.set('view engine', 'ejs');

app.use(express.static('public'));
app.use('/uploads', express.static('uploads'))
app.use(session({
    saveUninitialized: false,
    resave: false,
    secret: 'my secret key'
}));

app.use((req, res, next) => {
    res.locals.message = req.session.message;
    delete req.session.message;

    next();
});

import router from './routes/routes.js';

app.use(router)