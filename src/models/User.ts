import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document{
    _id: mongoose.Types.ObjectId;
    username: string,
    email : string,
    passwordHash: string,
    role : 'user' | 'admin',
    refreshToken?: string; 
    createdAt: Date;
}

const userSchema =  new Schema<IUser>({
    username:{
        type:String,
        required : true,
        trim : true,
    },
    email:{
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    passwordHash:{
        type : String,
        required: true
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
})

export default mongoose.model<IUser>("User", userSchema)