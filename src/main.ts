import * as express from "express";
import { Request, Response, NextFunction} from "express";
import { ExpressUserRouter } from "./lib/User/infrastructure/ExpressUserRouter";
//import { ServiceContainer } from "./lib/Shared/infrastructure/ServiceContainer";
import { MySQLUserRepository } from "./lib/User/infrastructure/MySQLUserRepository";
import { ServiceContainer } from "./lib/Shared/infrastructure/ServiceContainer";



const app = express();
app.use(express.json());

app.use(ExpressUserRouter);

app.use(
    (
    err: unknown, 
    req: Request, 
    res: Response, 
    next: NextFunction
    ) => {
        if(err instanceof Error){
        console.error(err.stack);
        res.status(500).send(err.message);
        }
        console.error(err);
        return res.status(500).json({message: "Algo anda mal"});
        }
    
);

app.listen(3000, ()=> {
    console.log("Servidor corre en el puerto 3000");
});