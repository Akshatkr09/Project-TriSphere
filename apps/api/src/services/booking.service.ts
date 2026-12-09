import { Prisma, BookingStatus } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { prisma } from "../lib/prisma.js";
import { ApiError } from "../lib/errors.js";
import { eachNight, parseDateOnly } from "../lib/dates.js";

type HoldInput = { roomTypeId:string; checkIn:string; checkOut:string; guests:number; rooms:number; guestName:string; guestEmail:string; idempotencyKey:string };

export async function createHold(userId:string,input:HoldInput) {
  let start:Date,end:Date;
  try { start=parseDateOnly(input.checkIn); end=parseDateOnly(input.checkOut); }
  catch { throw new ApiError(400,"Dates must be valid calendar dates in YYYY-MM-DD format.","INVALID_DATES"); }
  if(end<=start) throw new ApiError(400,"Check-out must be after check-in.","INVALID_DATES");
  if(input.guests<1 || input.rooms<1 || input.rooms>5) throw new ApiError(400,"Guest or room count is invalid.");
  if(input.idempotencyKey.length<8 || input.idempotencyKey.length>100) throw new ApiError(400,"A valid idempotency key is required.");
  const prior=await prisma.booking.findUnique({where:{idempotencyKey:input.idempotencyKey},include:{roomType:{include:{property:true}}}});
  if(prior) { if(prior.userId!==userId) throw new ApiError(409,"Idempotency key already used."); return prior; }
  const room=await prisma.roomType.findUnique({where:{id:input.roomTypeId}});
  if(!room) throw new ApiError(404,"Room type not found.");
  if(input.guests>room.maxGuests*input.rooms) throw new ApiError(400,"Selected rooms cannot accommodate this party.");
  const nights=eachNight(start,end), expires=new Date(Date.now()+Number(process.env.HOLD_TTL_MINUTES||10)*60000);
  try {
    return await prisma.$transaction(async tx=>{
      const locked=await tx.$queryRaw<Array<{id:string;date:Date;availableRooms:number;nightlyRate:Prisma.Decimal}>>`SELECT id,date,"availableRooms","nightlyRate" FROM "NightInventory" WHERE "roomTypeId"=${room.id} AND date>=${start} AND date<${end} ORDER BY date FOR UPDATE`;
      if(locked.length!==nights.length || locked.some((r,i)=>r.date.getTime()!==nights[i].getTime())) throw new ApiError(409,"Inventory is not configured for every selected night.","INVENTORY_NOT_CONFIGURED");
      if(locked.some(r=>r.availableRooms<input.rooms)) throw new ApiError(409,"Not enough rooms are available for all selected nights.","SOLD_OUT");
      const total=new Prisma.Decimal(locked.reduce((sum,r)=>sum+Number(r.nightlyRate),0)).mul(input.rooms);
      for(const row of locked) await tx.nightInventory.update({where:{id:row.id},data:{availableRooms:{decrement:input.rooms}}});
      return tx.booking.create({data:{reference:"TS-"+randomUUID().slice(0,8).toUpperCase(),userId,roomTypeId:room.id,checkIn:start,checkOut:end,guests:input.guests,rooms:input.rooms,guestName:input.guestName,guestEmail:input.guestEmail,totalAmount:total,holdExpiresAt:expires,idempotencyKey:input.idempotencyKey},include:{roomType:{include:{property:true}}}});
    },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
  } catch(e:any) {
    if(e?.code==="P2002" || e?.code==="P2034") {
      const row=await prisma.booking.findUnique({where:{idempotencyKey:input.idempotencyKey},include:{roomType:{include:{property:true}}}});
      if(row?.userId===userId) return row;
      if(e?.code==="P2034") throw new ApiError(409,"Inventory changed; please search again.","INVENTORY_CONFLICT");
    }
    throw e;
  }
}
async function restoreInventory(tx:Prisma.TransactionClient,bookingId:string) {
  const b=await tx.booking.findUnique({where:{id:bookingId}});
  if(!b) return;
  const nights=eachNight(b.checkIn,b.checkOut);
  for(const date of nights) await tx.nightInventory.updateMany({where:{roomTypeId:b.roomTypeId,date},data:{availableRooms:{increment:b.rooms}}});
}
export async function payForBooking(userId:string,bookingId:string,key:string,simulate:"success"|"failure"="success") {
  if(key.length<8 || key.length>100) throw new ApiError(400,"Payment idempotency key is required.");
  const result=await prisma.$transaction(async tx=>{
    const rows=await tx.$queryRaw<Array<{id:string;userId:string;status:BookingStatus;holdExpiresAt:Date|null}>>`SELECT id,"userId",status,"holdExpiresAt" FROM "Booking" WHERE id=${bookingId} FOR UPDATE`;
    const b=rows[0];
    if(!b) throw new ApiError(404,"Booking not found.");
    if(b.userId!==userId) throw new ApiError(403,"You cannot pay for this booking.");
    const prior=await tx.payment.findUnique({where:{idempotencyKey:key}});
    if(prior) return {bookingStatus:b.status,payment:prior,expired:false};
    if(b.status!=="PENDING_PAYMENT") throw new ApiError(409,"Booking is not awaiting payment.");
    if(!b.holdExpiresAt || b.holdExpiresAt<=new Date()) {
      await restoreInventory(tx,bookingId);
      await tx.booking.update({where:{id:bookingId},data:{status:"EXPIRED",holdExpiresAt:null}});
      return {bookingStatus:"EXPIRED" as const,payment:null,expired:true};
    }
    const booking=await tx.booking.findUniqueOrThrow({where:{id:bookingId}}),ok=simulate==="success";
    const payment=await tx.payment.create({data:{bookingId,providerRef:"SANDBOX-"+bookingId,status:ok?"SUCCEEDED":"FAILED",amount:booking.totalAmount,currency:booking.currency,idempotencyKey:key}});
    if(ok) await tx.booking.update({where:{id:bookingId},data:{status:"CONFIRMED",holdExpiresAt:null}});
    else { await tx.booking.update({where:{id:bookingId},data:{status:"PAYMENT_FAILED"}}); await restoreInventory(tx,bookingId); }
    return {bookingStatus:ok?"CONFIRMED":"PAYMENT_FAILED",payment,expired:false};
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
  if(result.expired) throw new ApiError(410,"Room hold expired. Search again.","HOLD_EXPIRED");
  return {bookingStatus:result.bookingStatus,payment:result.payment};
}
export async function cancelBooking(userId:string,bookingId:string) {
  return prisma.$transaction(async tx=>{
    const rows=await tx.$queryRaw<Array<{id:string;userId:string;status:BookingStatus}>>`SELECT id,"userId",status FROM "Booking" WHERE id=${bookingId} FOR UPDATE`;
    const b=rows[0];
    if(!b) throw new ApiError(404,"Booking not found.");
    if(b.userId!==userId) throw new ApiError(403,"You cannot cancel this booking.");
    if(b.status==="CANCELLED") return tx.booking.findUnique({where:{id:bookingId},include:{payment:true}});
    if(b.status!=="CONFIRMED" && b.status!=="PENDING_PAYMENT") throw new ApiError(409,"This booking cannot be cancelled.");
    await restoreInventory(tx,bookingId);
    const payment=await tx.payment.findUnique({where:{bookingId}});
    if(payment?.status==="SUCCEEDED") await tx.payment.update({where:{bookingId},data:{status:"REFUNDED"}});
    return tx.booking.update({where:{id:bookingId},data:{status:"CANCELLED",holdExpiresAt:null},include:{payment:true}});
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
}
export async function expireHolds() {
  const list=await prisma.booking.findMany({where:{status:"PENDING_PAYMENT",holdExpiresAt:{lt:new Date()}},select:{id:true}});
  for(const {id} of list) await prisma.$transaction(async tx=>{
    const rows=await tx.$queryRaw<Array<{status:BookingStatus}>>`SELECT status FROM "Booking" WHERE id=${id} FOR UPDATE`;
    if(rows[0]?.status!=="PENDING_PAYMENT") return;
    const b=await tx.booking.findUniqueOrThrow({where:{id}});
    if(!b.holdExpiresAt || b.holdExpiresAt>new Date()) return;
    await restoreInventory(tx,id);
    await tx.booking.update({where:{id},data:{status:"EXPIRED",holdExpiresAt:null}});
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
}
