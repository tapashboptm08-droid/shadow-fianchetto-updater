import fetch from "node-fetch";

import { initializeApp }
from "firebase/app";

import {
  getDatabase,
  ref,
  set
}
from "firebase/database";

/* =========================
   FIREBASE
========================= */

const firebaseConfig = {

  apiKey: "AIzaSyC0nsh4HRF0Xy3md3KhUaYITl2SZixh2fw",

  authDomain: "shadow-new-441b5.firebaseapp.com",

  databaseURL:
  "https://shadow-new-441b5-default-rtdb.asia-southeast1.firebasedatabase.app",

  projectId: "shadow-new-441b5",

  storageBucket:
  "shadow-new-441b5.firebasestorage.app",

  messagingSenderId:
  "373664977624",

  appId:
  "1:373664977624:web:741734884b8a9247193dad"

};

const app = initializeApp(firebaseConfig);

const db = getDatabase(app);

/* =========================
   FETCH JSON
========================= */

async function getJSON(url){

  return fetch(url)
  .then(r=>r.json());

}

/* =========================
   RANK SYSTEM
========================= */

function rank(r){

  if(!r)
  return "⚪ Unrated";

  if(r < 1000)
  return "🟣 Beginner";

  if(r < 1400)
  return "🔵 Intermediate";

  if(r < 1800)
  return "🟡 Advanced";

  if(r < 2200)
  return "🟠 Expert";

  return "🔴 Master";

}

/* =========================
   TIME AGO
========================= */

function timeAgo(timestamp){

  const now = Date.now();

  const diff =
  Math.floor(
    (now - timestamp*1000)/1000
  );

  if(diff < 60)
  return `${diff}s ago`;

  const m = Math.floor(diff/60);

  if(m < 60)
  return `${m}m ago`;

  const h = Math.floor(m/60);

  if(h < 24)
  return `${h}h ago`;

  const d = Math.floor(h/24);

  return `${d}d ago`;

}

/* =========================
   MAIN UPDATE
========================= */

async function update(){

  try{

    const data = await getJSON(
      "https://api.chess.com/pub/club/shadow-fianchetto/members"
    );

    const members = [

      ...(data.weekly || []),

      ...(data.monthly || [])

    ]

    .sort((a,b)=>b.joined-a.joined)

    .slice(0,3);

    const result = [];

    for(let m of members){

      const p = await getJSON(

        "https://api.chess.com/pub/player/" +

        m.username

      );

      const s = await getJSON(

        "https://api.chess.com/pub/player/" +

        m.username +

        "/stats"

      );

      const rating =

        s.chess_blitz?.last?.rating ||

        s.chess_rapid?.last?.rating ||

        s.chess_bullet?.last?.rating ||

        s.chess_daily?.last?.rating ||

        0;

      result.push({

        username:m.username,

        avatar:

        p.avatar ||

        "https://www.chess.com/bundles/web/images/noavatar_l.84a92436.gif",

        rating,

        rank:

        rank(rating),

        joinedText:

        timeAgo(m.joined)

      });

    }

    await set(

      ref(db,"club"),

      {

        members:result,

        updated:Date.now()

      }

    );

    console.log("Updated!");

  }

  catch(err){

    console.error(err);

  }

}

update();
