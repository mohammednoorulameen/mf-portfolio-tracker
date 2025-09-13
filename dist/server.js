"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const app_1 = __importDefault(require("./app"));
const db_1 = __importDefault(require("./config/db"));
// server port
const PORT = Number((_a = process.env.PORT) !== null && _a !== void 0 ? _a : 4040);
function start() {
    return __awaiter(this, void 0, void 0, function* () {
        const mongoUri = process.env.MONGO_URI;
        if (!mongoUri) {
            console.error("mongoUri not set env");
            process.exit(1);
        }
        // connect db
        yield (0, db_1.default)(mongoUri);
        app_1.default.listen(PORT, () => {
            console.log(`Serer is running ${PORT}`);
        });
    });
}
// handle starting errors
start().catch((err) => {
    console.error("start up error", err);
    process.exit(1);
});
