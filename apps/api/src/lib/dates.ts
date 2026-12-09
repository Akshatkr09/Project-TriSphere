export function parseDateOnly(value:string):Date {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Dates must use YYYY-MM-DD.");
  const date=new Date(value+"T00:00:00.000Z");
  if(Number.isNaN(date.getTime()) || date.toISOString().slice(0,10)!==value) throw new Error("Invalid calendar date.");
  return date;
}
export function eachNight(start:Date,end:Date):Date[] {
  const out:Date[]=[];
  for(let t=start.getTime();t<end.getTime();t+=86400000) out.push(new Date(t));
  return out;
}
