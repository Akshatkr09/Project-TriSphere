import type {Request,Response,NextFunction} from "express";
import jwt from "jsonwebtoken";
import {ApiError} from "../lib/errors.js";
export type UserClaims={id:string;role:"TRAVELER"|"PROPERTY_MANAGER"|"SUPPORT"|"ADMIN"};
declare global {namespace Express {interface Request {user?:UserClaims}}}
export function getBearerToken(header?:string){return header?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim()||undefined;}\nexport function auth(req:Request,_res:Response,next:NextFunction){const token=getBearerToken(req.headers.authorization);if(!token)return next(new ApiError(401,"Sign in to continue.","UNAUTHENTICATED"));try{req.user=jwt.verify(token,process.env.JWT_ACCESS_SECRET!) as UserClaims;next();}catch{next(new ApiError(401,"Your session is invalid or expired.","INVALID_TOKEN"));}}
export function roles(...allowed:UserClaims["role"][]){return(req:Request,_res:Response,next:NextFunction)=>{if(!req.user||!allowed.includes(req.user.role))return next(new ApiError(403,"You do not have permission to perform this action.","FORBIDDEN"));next();};}
