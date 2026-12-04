const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');
const path = require('path');

const OWNER_NUMBER = '255651824775';
const humanChats = new Set();

async function sendProduct(sock, jid, folder, intro){
  const dir = path.join(__dirname, 'pics', folder);
  if(!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir).filter(f=>f.endsWith('.jpg')||f.endsWith('.png')||f.endsWith('.jpeg'));
  let info = '';
  if(folder==='tshirt') info = '👕 *T-SHIRT ZETU*\n\n💰 Bei: Tsh 25,000\n📏 Size: M, L, XL, XXL\n🚚 Delivery Dar: Tsh 5,000 | Mikoani: Tsh 10,000\n⏱️ Inafika: Siku 1-2\n\nHizi hapa picha zote:';
  if(folder==='vest') info = '🎽 *VEST ZETU*\n\n💰 Bei: Tsh 25,000\n📏 Size: M, L, XL, XXL\n🎨 Rangi: Kama kwenye picha\n🚚 Delivery Dar: Tsh 5,000 | Mikoani: Tsh 10,000\n⏱️ Inafika: Siku 1-2\n\nHizi hapa picha zote:';
  if(folder==='jeans') info = '👖 *JEANS ZETU*\n\n💰 Bei: Tsh 40,000\n📏 Size: 28, 30, 32, 34, 36\n🚚 Delivery Dar: Tsh 5,000 | Mikoani: Tsh 10,000\n⏱️ Inafika: Siku 1-2\n\nHizi hapa picha zote:';
  if(folder==='shoes') info = '👟 *SHOES ZETU*\n\n💰 Bei: Tsh 55,000\n📏 Size: 39, 40, 41, 42, 43, 44, 45\n🚚 Delivery Dar: Tsh 5,000 | Mikoani: Tsh 10,000\n⏱️ Inafika: Siku 1-2\n\nHizi hapa picha zote:';
  if(folder==='gauni') info = '👗 *GAUNI ZETU*\n\n💰 Bei: Uliza dukani\n🚚 Delivery Dar: Tsh 5,000\n\nHizi hapa picha zote:';
  await sock.sendMessage(jid, {text: intro ? intro+'\n\n'+info : info});
  for(let f of files){ await sock.sendMessage(jid, {image: fs.readFileSync(path.join(dir, f)), caption: f}); }
  await sock.sendMessage(jid, {text: 'Umeipenda ipi? 😊\nAndika AGIZA + jina, mfano: AGIZA vest3\nAu DETAILS + jina kuona maelezo zaidi.'});
}

function findPic(name){
  const folders = ['tshirt','vest','jeans','shoes','gauni'];
  for(let folder of folders){
    const dir = path.join(__dirname, 'pics', folder);
    if(!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir);
    const clean = name.toLowerCase().replace(/[^a-z0-9]/g,'');
    const found = files.find(f => f.toLowerCase().replace(/[^a-z0-9]/g,'').includes(clean) || clean.includes(f.toLowerCase().replace(/[^a-z0-9]/g,'').replace('jpg','').replace('png','')));
    if(found) return { folder, file: found };
  }
  return null;
}

function getDetails(pic){
  if(pic.folder==='tshirt') return '👕 *'+pic.file+'*\n\n💰 Bei: Tsh 25,000\n📏 Size: M, L, XL, XXL\n🎨 Rangi: Kama kwenye picha\n📦 Stock: Ipo dukani ✅\n🚚 Delivery: Dar Tsh 5,000, Mikoani Tsh 10,000\n⏱️ Inafika: Siku 1-2\n\nUnataka kuiagiza? Andika AGIZA '+pic.file;
  if(pic.folder==='vest') return '🎽 *'+pic.file+'*\n\n💰 Bei: Tsh 25,000\n📏 Size: M, L, XL, XXL\n🎨 Rangi: Kama kwenye picha\n📦 Stock: Ipo dukani ✅\n🚚 Delivery: Dar Tsh 5,000, Mikoani Tsh 10,000\n⏱️ Inafika: Siku 1-2\n\nUnataka kuiagiza? Andika AGIZA '+pic.file;
  if(pic.folder==='jeans') return '👖 *'+pic.file+'*\n\n💰 Bei: Tsh 40,000\n📏 Size: 28, 30, 32, 34, 36\n🎨 Rangi: Kama kwenye picha\n📦 Stock: Ipo dukani ✅\n🚚 Delivery: Dar Tsh 5,000, Mikoani Tsh 10,000\n⏱️ Inafika: Siku 1-2\n\nUnataka kuiagiza? Andika AGIZA '+pic.file;
  if(pic.folder==='shoes') return '👟 *'+pic.file+'*\n\n💰 Bei: Tsh 55,000\n📏 Size: 39, 40, 41, 42, 43, 44, 45\n🎨 Rangi: Kama kwenye picha\n📦 Stock: Ipo dukani ✅\n🚚 Delivery: Dar Tsh 5,000, Mikoani Tsh 10,000\n⏱️ Inafika: Siku 1-2\n\nUnataka kuiagiza? Andika AGIZA '+pic.file;
  return '👗 *'+pic.file+'*\n\n📦 Stock: Ipo dukani ✅\n🚚 Delivery: Dar Tsh 5,000\n\nUnataka kuiagiza? Andika AGIZA '+pic.file;
}

async function start(){
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  const sock = makeWASocket({ auth: state, logger: pino({level:'silent'}), printQRInTerminal: false });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', (u)=>{
    console.log('STATUS:', u.connection);
    if(u.connection==='open') console.log('BOT IKO TAYARI! D.I.S Collection');
    if(u.connection==='close') setTimeout(start, 3000);
  });
  sock.ev.on('messages.upsert', async ({messages})=>{
    const m = messages[0];
    if(!m.message) return;
    const raw = (m.message.conversation || m.message.extendedTextMessage?.text || '').trim();
    const text = raw.toLowerCase();
    const jid = m.key.remoteJid;
    if(m.key.fromMe) return;
    if(jid.endsWith('@g.us')) return;
    if(humanChats.has(jid)){
      if(text==='bot' || text.includes('rudi bot')){ humanChats.delete(jid); await sock.sendMessage(jid, {text: 'Sawa nimerudi! 😊 Unataka kuona nini?'}); }
      return;
    }

    if(text.includes('mtu') || text.includes('muuzaji') || text.includes('binadamu') || text.includes('admin') || text.includes('nipe namba') || text.includes('niongee') || text.includes('si robot') || text.includes('sio robot') || text.includes('ongea na')){
      humanChats.add(jid);
      await sock.sendMessage(jid, {text: 'Sawa kabisa, nimekuelewa! 🙏\n\nNimemjulisha muuzaji, atakuja kukuongelesha muda mfupi.\n\nKwa sasa naenda kimya ili muongee vizuri.'});
      await sock.sendMessage(OWNER_NUMBER+'@s.whatsapp.net', {text: '🔔 MTEJA ANATAKA KUONGEA NAWE!\nNamba: '+jid.split('@')[0]+'\nAliandika: "'+raw+'"'});
      return;
    }

    let orderMatch = text.match(/(?:agiza|nataka|nichukulie|nipe|naomba)\s+([a-z]+\s*\d+)/);
    let detailMatch = text.match(/(?:details|maelezo|eleza|bei|gharama)\s+([a-z]+\s*\d+)/) || text.match(/([a-z]+\d+)/);
    if(orderMatch || (text.includes('agiza') && detailMatch)){
      const name = (orderMatch ? orderMatch[1] : detailMatch[1]).trim();
      const pic = findPic(name);
      if(pic){
        await sock.sendMessage(jid, {image: fs.readFileSync(path.join(__dirname,'pics',pic.folder,pic.file)), caption: pic.file});
        await sock.sendMessage(jid, {text: getDetails(pic) + '\n\nSawa? Niambie Size na Mtaa wa delivery, au andika NATAKA MTU kuongea na muuzaji.'});
        return;
      }
    }
    if(text.includes('details') || text.includes('maelezo') || text.includes('eleza')){
      const maybe = text.match(/([a-z]+\s*\d+)/);
      if(maybe){
        const pic = findPic(maybe[1]);
        if(pic){ await sock.sendMessage(jid, {image: fs.readFileSync(path.join(__dirname,'pics',pic.folder,pic.file)), caption: pic.file}); await sock.sendMessage(jid, {text: getDetails(pic)}); return; }
      }
      await sock.sendMessage(jid, {text: 'Sawa! Unataka details za gani? 😊\nAndika jina la picha tu, mfano: vest3, au DETAILS vest3'}); return;
    }

    // VEST - kwanza kabisa
    if(text.includes('vest') || text.includes('singlet') || text.includes('sando')){
      await sendProduct(sock, jid, 'vest', 'Ndiyo! Vest zinapatikana dukani ✅'); return;
    }
    if(text.includes('jezi') || text.includes('jean') || text.includes('denim') || text.includes('suruali')){
      await sendProduct(sock, jid, 'jeans', 'Ndiyo! Jezi zinapatikana dukani ✅'); return;
    }
    if(text.includes('shoe') || text.includes('kiatu') || text.includes('viatu') || text.includes('sneaker') || text.includes('raha')){
      await sendProduct(sock, jid, 'shoes', 'Ndiyo! Shoes zinapatikana dukani ✅'); return;
    }
    if(text.includes('shirt') || text.includes('tshirt') || text.includes('t-shirt') || text.includes('tisheti') || text.includes('fulana')){
      await sendProduct(sock, jid, 'tshirt', 'Ndiyo! T-Shirt zinapatikana dukani ✅'); return;
    }
    if(text.includes('gauni') || text.includes('dress') || text.includes('nguo za kike') || text.includes('mavazi')){
      await sendProduct(sock, jid, 'gauni', 'Ndiyo! Gauni zinapatikana dukani ✅'); return;
    }

    if(text.includes('bei') || text.includes('pesa') || text.includes('gharama') || text.includes('shingapi') || text.includes('zinapatikana') || text.includes('zipo') || text.includes('mnazo') || text.includes('nazo')){
      await sock.sendMessage(jid, {text: 'Ndiyo! Zote zinapatikana dukani ✅😊\n\nBei zetu:\n👕 T-Shirt - Tsh 25,000\n🎽 Vest - Tsh 25,000\n👖 Jeans - Tsh 40,000\n👟 Shoes - Tsh 55,000\n👗 Gauni - Uliza\n\n🚚 Delivery Dar Tsh 5,000, Mikoani Tsh 10,000\n\nUnataka kuona picha za gani? Andika: vest, jezi, viatu, tshirt au gauni'});
      return;
    }
    if(text.includes('delivery') || text.includes('kutuma') || text.includes('usafiri')){
      await sock.sendMessage(jid, {text: '🚚 Delivery:\nDar - Tsh 5,000, inafika siku hiyo hiyo / kesho\nMikoani - Tsh 10,000, siku 1-2\n\nUko wapi? Niambie mtaa wako.'}); return;
    }
    if(text.includes('wapi') || text.includes('duka') || text.includes('location')){
      await sock.sendMessage(jid, {text: '📍 Duka letu liko Dar es Salaam.\n\nUnataka kuja kuchukua au nikuletee? Niambie mtaa wako.'}); return;
    }

    if(text.includes('habari') || text.includes('mambo') || text.includes('vipi') || text.includes('poa') || text.includes('niaje') || text.includes('jambo') || text==='hi' || text==='hello' || text==='hey' || text==='yo'){
      await sock.sendMessage(jid, {text: 'Habari! Karibu sana D.I.S Collection! 😊👗\n\nUko poa? Nimefurahi umetutembelea.\n\nLeo tunazo:\n1️⃣ T-SHIRT 👕 - Tsh 25,000\n2️⃣ VEST 🎽 - Tsh 25,000\n3️⃣ JEANS 👖 - Tsh 40,000\n4️⃣ SHOES 👟 - Tsh 55,000\n5️⃣ GAUNI 👗\n\nUnataka kuona gani? Unaweza kuandika tu: vest, jezi, viatu, tshirt - kwa namna yoyote!'});
      return;
    }

    if(text==='1') await sendProduct(sock, jid, 'tshirt', '');
    else if(text==='2') await sendProduct(sock, jid, 'vest', '');
    else if(text==='3') await sendProduct(sock, jid, 'jeans', '');
    else if(text==='4') await sendProduct(sock, jid, 'shoes', '');
    else if(text==='5') await sendProduct(sock, jid, 'gauni', '');
    else if(text==='6'){ await sendProduct(sock, jid, 'tshirt', ''); await sendProduct(sock, jid, 'vest', ''); await sendProduct(sock, jid, 'jeans', ''); await sendProduct(sock, jid, 'shoes', ''); }
    else await sock.sendMessage(jid, {text: 'Sijakuelewa vizuri 😅 Lakini nipo hapa kukusaidia!\n\nAndika tu kwa maneno yako:\n- vest / jezi / viatu / tshirt / gauni - kuona picha + bei + size\n- DETAILS vest3 - maelezo kamili\n- NATAKA MTU - kuongea na muuzaji'});
  });
  if(!sock.authState.creds.registered){
    setTimeout(async ()=>{
      try{ const code = await sock.requestPairingCode('255651824775'); console.log('PAIRING CODE YAKO:', code); }catch(e){ console.log('JARIBU TENA:', e.message); }
    }, 5000);
  }// ===== WELCOME & GOODBYE NA PICHA =====
sock.ev.on('group-participants.update', async (anu) => {
  try {
    const metadata = await sock.groupMetadata(anu.id);
    for (let p of anu.participants) {
      let num = p.split('@')[0];
      let count = metadata.participants.length;
      let gname = metadata.subject;
      let pp;
      try { pp = await sock.profilePictureUrl(p, 'image'); } catch { pp = 'https://i.ibb.co/2kRZq0B/default.jpg'; }

      if (anu.action == 'add') {
        await sock.sendMessage(anu.id, {
          image: { url: pp },
          caption: `✦ *WELCOME* ✦\n\nKaribu @${num} kwenye *${gname}*\n\nSisi ni *${count} Members* sasa.\nAndika *.menu* kuona bidhaa zetu 🔥`,
          mentions: [p]
        });
      }
      if (anu.action == 'remove') {
        await sock.sendMessage(anu.id, {
          image: { url: pp },
          caption: `✦ *GOODBYE* ✦\n\nA member has left the group.\n+${num} ametoka.\n\n*${count} Members* now\nGROUP: *${gname}*`
        });
      }
    }
  } catch(e){ console.log(e) }
});
}

connect();
