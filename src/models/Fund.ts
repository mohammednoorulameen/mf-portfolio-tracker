import mongoose, { Schema, Document } from 'mongoose'

export interface IFund extends Document{
    schemeCode: number;
    schemeName?: string;
    isInGrowth?: string;
    isinDivReinvestment?: string;
    fundHouse?: string;
    schemeType?: string;
    schemeCategory?: string;
    createdAt: Date;
}


const fundSchema = new Schema<IFund>({
    schemeCode:{
        type: Number,
        required: true,
        unique: true,
        index: true 
    },
    schemeName:{
        type: String,
    },
    isInGrowth:{
        type: String,
    },
    isinDivReinvestment:{
        type: String,
    },
    fundHouse:{
        type: String,
    },
    schemeType:{
        type: String,
    },
    schemeCategory:{
        type: String,
    },
    createdAt:{
        type: Date,
        default: Date.now
    }
})


export default mongoose.model<IFund>("Fund", fundSchema)