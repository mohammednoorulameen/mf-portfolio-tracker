import mongoose from 'mongoose'

const connectDB  = async (mongoUri: string): Promise<void> =>{
    try{
        if(!process.env.MONGO_URI) {
        throw new Error("MONGO_URI not defined");
    }
        await mongoose.connect(process.env.MONGO_URI as string)
        console.log('Mongodb Connected!!')
    }catch(err:any){
        console.log('Connection Failed:', err.message);
        process.exit(1)
    }
}

 export default connectDB ;