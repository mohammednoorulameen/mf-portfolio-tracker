import express from 'express';
import dotenv from 'dotenv'
import authrouter from './routes/authRoutes';
import adminRouter from './routes/AdminRouters';

dotenv.config()

const app = express();
app.use(express.json());

app.use('/api/user', authrouter);
app.use("/api/admin", adminRouter );




// error handling middleware 
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) =>{
    console.error('unhandled error', err);
    res.status(500).json({message: "Internal Server Error"});
})


export default app;


