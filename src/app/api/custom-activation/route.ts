import {NextRequest,NextResponse} from "next/server";
import {backend} from "@/lib/store-backend";

export const dynamic = "force-dynamic";

function escapeHtml(value:string){return value.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]||c));}

async function notifyRequest(name:string,email:string,whatsapp:string,tool:string,details:string,payment:string){
  const tasks:Promise<unknown>[]=[];
  const botToken=process.env.TELEGRAM_BOT_TOKEN,chatId=process.env.TELEGRAM_CHAT_ID;
  if(botToken&&chatId){
    const message=["📩 SASTASTORE — NEW CUSTOM ACTIVATION REQUEST","",`Customer: ${name}`,`Email: ${email}`,`WhatsApp: ${whatsapp||"Not provided"}`,`Tool: ${tool}`,`Requested plan: ${details}`,`Preferred payment: ${payment==="stripe"?"Stripe":"Non-Stripe / Manual"}`,"","Please review in Admin → Custom Requests."].join("\n");
    tasks.push(fetch(`https://api.telegram.org/bot${botToken}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:chatId,text:message,disable_web_page_preview:true}),cache:"no-store",signal:AbortSignal.timeout(10000)}).then(async r=>{if(!r.ok)throw new Error(`Telegram failed (${r.status})`);const d=await r.json();if(!d.ok)throw new Error("Telegram did not confirm delivery");}));
  }
  const apiKey=process.env.RESEND_API_KEY;
  if(apiKey){
    const safeName=escapeHtml(name);
    const html=`<div style="font-family:Arial,sans-serif;color:#172033;max-width:600px;margin:auto"><h2 style="color:#155eef">SastaStore — Request received</h2><p>Hello ${safeName},</p><p>Thank you for submitting your custom activation request. Our team has received it and will contact you shortly with availability, the final price and payment instructions.</p><p><b>Tool:</b> ${escapeHtml(tool)}<br><b>Requested plan:</b> ${escapeHtml(details)}<br><b>Preferred payment:</b> ${payment==="stripe"?"Stripe":"Non-Stripe / Manual"}</p><p>No payment has been taken at this stage. Please wait for our team to confirm the details.</p><p>Regards,<br>SastaStore Team<br><a href="https://www.sastastore.store">www.sastastore.store</a></p></div>`;
    tasks.push(fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${apiKey}`,"Content-Type":"application/json","Idempotency-Key":`sastastore-custom-activation-${encodeURIComponent(email)}-${Date.now()}`},body:JSON.stringify({from:"SastaStore <orders@sastastore.store>",to:[email],subject:"SastaStore — Your activation request has been received",html,text:`Hello ${name},\n\nThank you for submitting your custom activation request. Our team has received it and will contact you shortly with availability, final price and payment instructions.\n\nNo payment has been taken at this stage.\n\nSastaStore Team\nhttps://www.sastastore.store`}),cache:"no-store",signal:AbortSignal.timeout(10000)}).then(async r=>{if(!r.ok)throw new Error(`Customer email failed (${r.status})`);}));
  }
  const results=await Promise.allSettled(tasks);
  for(const result of results)if(result.status==="rejected")console.error("Custom activation notification error:",result.reason instanceof Error?result.reason.message:"Unknown error");
}

export async function POST(req:NextRequest){
 try{
  const b=await req.json();
  const name=String(b.customer_name||"").trim(),email=String(b.customer_email||"").trim().toLowerCase(),tool=String(b.tool_name||"").trim(),details=String(b.plan_details||"").trim(),whatsapp=String(b.whatsapp_number||"").trim().slice(0,40),payment=["stripe","non_stripe"].includes(b.preferred_payment_method)?b.preferred_payment_method:"";
  if(name.length<2||name.length>100||!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)||!/^\\+?[0-9][0-9\\s()-]{7,24}$/.test(whatsapp)||tool.length<2||tool.length>120||details.length<3||details.length>2000||!payment)return NextResponse.json({error:"Please check all required fields."},{status:400});
  const r=await backend("/rest/v1/custom_activation_requests?select=id",{method:"POST",body:JSON.stringify({customer_name:name,customer_email:email,whatsapp_number:whatsapp,tool_name:tool,plan_details:details,preferred_payment_method:payment}),headers:{Prefer:"return=minimal"}});
  if(!r.ok){console.error("Custom request insert",r.status,await r.text());return NextResponse.json({error:"Could not save request. Please try again."},{status:500});}
  await notifyRequest(name,email,whatsapp,tool,details,payment);
  return NextResponse.json({success:true},{status:201});
 }catch(error){console.error("Custom activation submission error:",error);return NextResponse.json({error:"Request could not be submitted."},{status:500});}
}
