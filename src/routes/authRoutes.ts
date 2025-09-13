import express from 'express'
import { login, signUp } from '../controller/User/authController';
import { authMiddleware } from '../middlewares/authMiddleware';

const authrouter = express.Router();



// POST

authrouter.post('/signup', signUp,authMiddleware )
authrouter.post('/login', login,authMiddleware )


export default authrouter;