const nodemailer=require('nodemailer');
const topics={ceza:'Ceza Hukuku',idare:'İdare ve Vergi Hukuku',is:'İş Hukuku',kvkk:'Kişisel Verilerin Korunması',medeni:'Medeni Hukuk',aile:'Aile Hukuku',sozlesme:'Sözleşmeler Hukuku',ticaret:'Ticaret ve Şirketler Hukuku',gayrimenkul:'Gayrimenkul Hukuku',tazminat:'Tazminat Hukuku',icra:'İcra ve Alacaklar',diger:'Diğer'};
const emailPattern=/^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/;
function createAppointmentHandler({env=process.env,transport}={}){
 const configured=!!(env.SMTP_HOST&&env.SMTP_USER&&env.SMTP_PASS&&emailPattern.test(env.MAIL_FROM||'')&&emailPattern.test(env.APPOINTMENT_TO||''));
 const mailer=transport||(configured?nodemailer.createTransport({host:env.SMTP_HOST,port:Number(env.SMTP_PORT||587),secure:Number(env.SMTP_PORT)===465,requireTLS:true,auth:{user:env.SMTP_USER,pass:env.SMTP_PASS},connectionTimeout:10000,socketTimeout:15000,disableFileAccess:true,disableUrlAccess:true}):null);
 const attempts=new Map();const cleanup=setInterval(()=>{for(const [key,value]of attempts)if(value.until<Date.now())attempts.delete(key)},60000);cleanup.unref();
 return async function(req,res){
  const reply=(status,code,ok=false)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify({ok,code}))};
  if(req.method!=='POST'){res.setHeader('Allow','POST');return reply(405,'METHOD')}
  if(!req.headers.origin||req.headers.origin!==(env.SITE_ORIGIN||'http://127.0.0.1:8098'))return reply(403,'ORIGIN');
  if(!(req.headers['content-type']||'').startsWith('application/json'))return reply(415,'CONTENT_TYPE');
  const ip=req.socket.remoteAddress,now=Date.now();let bucket=attempts.get(ip);if(!bucket||bucket.until<now){bucket={count:0,until:now+600000};attempts.set(ip,bucket)}if(++bucket.count>5)return reply(429,'RATE_LIMIT');
  try{
   let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>4096)return reply(413,'TOO_LARGE')}
   let data;try{data=JSON.parse(body)}catch{return reply(400,'INVALID')}
   if(!data||typeof data!=='object'||Array.isArray(data))return reply(400,'INVALID');
   if(data.website)return reply(400,'INVALID');
   if(data.privacyAcknowledgement!=='read-v1')return reply(400,'PRIVACY_REQUIRED');
   for(const key of ['name','email','topic','date','time'])if(typeof data[key]!=='string'||/[\r\n\x00-\x1f]/.test(data[key]))return reply(400,'INVALID');
   const name=data.name.trim(),email=data.email.trim(),date=data.date,time=data.time;
   const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
   if(name.length<2||name.length>80||email.length>160||!emailPattern.test(email)||!Object.hasOwn(topics,data.topic)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||date<today)return reply(400,'INVALID');
   const parsed=new Date(date+'T12:00:00Z');if(!Number.isFinite(+parsed)||parsed.toISOString().slice(0,10)!==date)return reply(400,'INVALID');
   if(!mailer)return reply(503,'MAIL_NOT_CONFIGURED');
   const result=await mailer.sendMail({from:env.MAIL_FROM,to:env.APPOINTMENT_TO,replyTo:email,subject:'Yeni randevu talebi — Av. Aslan Şahingöz',text:['Yeni randevu talebi','Ad soyad: '+name,'E-posta: '+email,'Konu: '+topics[data.topic],'Tercih edilen tarih: '+date,'Saat: '+time+' (Türkiye saati)','KVKK aydınlatma metni okundu: v1','Bu talep kesinleşmiş bir randevu değildir.'].join('\n')});
   if(!result.accepted?.length)return reply(502,'DELIVERY_FAILED');
   return reply(200,'SENT',true);
  }catch{return reply(502,'DELIVERY_FAILED')}
 };
}
module.exports={createAppointmentHandler};
