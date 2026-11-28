const sharp=require('sharp'); const fs=require('fs');
(async()=>{
 const {info}=await sharp('final.png').trim({threshold:2}).toBuffer({resolveWithObject:true});
 const m=await sharp('final.png').metadata(); const pad=30;
 const left=Math.max(0,-info.trimOffsetLeft-pad), top=Math.max(0,-info.trimOffsetTop-pad);
 const w=Math.min(m.width-left,info.width+pad*2), h=Math.min(m.height-top,info.height+pad*2);
 for (const [W,f] of [[2400,'car-teaser.webp'],[1200,'car-teaser-1200.webp']])
   await sharp('final.png').extract({left,top,width:w,height:h}).resize(W).webp({quality:80,alphaQuality:85,effort:6}).toFile(f);
 const H=Math.round(h*2400/w);
 console.log({w,h,H,big:fs.statSync('car-teaser.webp').size,small:fs.statSync('car-teaser-1200.webp').size});
 const bg=await sharp({create:{width:2400,height:H,channels:4,background:'#5a0d18'}}).composite([{input:'car-teaser.webp'}]).png().toBuffer();
 await sharp(bg).resize(1200).toFile('final-onred.png');
})();
