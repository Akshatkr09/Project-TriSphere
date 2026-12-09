import type {Request,Response,NextFunction} from "express";
export class ApiError extends Error {constructor(public status:number,message:string,public code="REQUEST_ERROR"){super(message);}}
export function errorHandler(err:unknown,_req:Request,res:Response,_next:NextFunction){if(err instanceof ApiError)return res.status(err.status).json({error:{code:err.code,message:err.message}});if(process.env.NODE_ENV!=="production")console.error(err);return res.status(500).json({error:{code:"INTERNAL_ERROR",message:"Something went wrong. Please try again."}});}
