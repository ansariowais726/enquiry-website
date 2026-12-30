/* TARANGI DIGITAL - SMART CRM ASSIST */

(function(){

const style=document.createElement("style");

style.textContent=`

#smartBtn{
 position:fixed;
 bottom:25px;
 right:25px;
 background:linear-gradient(135deg,#7857ff,#22d3ee);
 color:white;
 border:none;
 padding:15px 22px;
 border-radius:30px;
 cursor:pointer;
 font-weight:bold;
 z-index:9999;
}

#smartPanel{
 display:none;
 position:fixed;
 bottom:90px;
 right:25px;
 width:min(380px,calc(100vw - 40px));
 max-height:75vh;
 overflow:auto;
 background:#101b38;
 color:white;
 padding:20px;
 border:1px solid #7857ff;
 border-radius:18px;
 z-index:9999;
 box-sizing:border-box;
}

#smartPanel h2{
 color:#22d3ee;
 margin:0 0 10px;
}

#smartInput{
 width:100%;
 min-height:100px;
 background:#192950;
 color:white;
 border:1px solid #52648c;
 border-radius:10px;
 padding:12px;
 box-sizing:border-box;
}

#smartGenerate,#smartCopy{
 background:#7857ff;
 color:white;
 border:none;
 padding:10px 16px;
 border-radius:8px;
 margin-top:10px;
 cursor:pointer;
}

.smartCard{
 background:#192950;
 padding:12px;
 margin-top:10px;
 border-radius:10px;
 white-space:pre-wrap;
 overflow-wrap:anywhere;
}

.smartCard strong{
 color:#22d3ee;
}

#smartClose{
 float:right;
 background:none;
 border:none;
 color:white;
 font-size:24px;
 cursor:pointer;
}

`;

document.head.appendChild(style);

const button=document.createElement("button");

button.id="smartBtn";
button.textContent="✨ Smart Assist";

const panel=document.createElement("div");

panel.id="smartPanel";

panel.innerHTML=`

<button id="smartClose" type="button">×</button>

<h2>✨ Smart CRM Assistant</h2>

<p>Free Smart Assistance • No API</p>

<p id="smartClient"></p>

<textarea id="smartInput"
placeholder="Enter client enquiry"></textarea>

<button id="smartGenerate" type="button">
Generate
</button>

<div id="smartResult"></div>

<button id="smartCopy"
type="button"
style="display:none">
Copy Follow-up Message
</button>

`;

document.body.append(button,panel);

const input=panel.querySelector("#smartInput");
const result=panel.querySelector("#smartResult");
const copyBtn=panel.querySelector("#smartCopy");
const client=panel.querySelector("#smartClient");

let clientName="Customer";
let generatedMessage="";

/* AUTO CLIENT ENQUIRY */

window.addEventListener(
 "crm-smart-lead",
 function(event){

  const lead=event.detail||{};

  clientName=lead.name||"Customer";

  const service=String(lead.service||"").trim();
  const message=String(lead.message||"").trim();

  input.value=[
   service ? "Service: "+service : "",
   message ? "Client enquiry: "+message : ""
  ].filter(Boolean).join("\n");

  client.textContent="Client: "+clientName;

  result.replaceChildren();

  copyBtn.style.display="none";

  generatedMessage="";

  panel.style.display="block";

  input.focus();

 }
);

/* OPEN / CLOSE */

button.onclick=()=>{

 panel.style.display=
 panel.style.display==="block"
 ? "none"
 : "block";

};

panel.querySelector("#smartClose").onclick=()=>{

 panel.style.display="none";

};

/* RESULT CARD */

function addCard(title,content){

 const card=document.createElement("div");

 card.className="smartCard";

 const heading=document.createElement("strong");

 heading.textContent=title;

 const body=document.createElement("div");

 body.textContent=content;

 card.append(heading,body);

 result.appendChild(card);

}

/* GENERATE */

panel.querySelector("#smartGenerate").onclick=()=>{

 const message=input.value.trim();

 result.replaceChildren();

 copyBtn.style.display="none";

 if(!message){

  addCard(
   "Input Required",
   "Please enter the client's enquiry first."
  );

  return;

 }

 const lower=message.toLowerCase();

 let service="Business Services";

 if(
  lower.includes("website")||
  lower.includes("web development")
 ){

  service="Website Development";

 }
 else if(
  lower.includes("seo")||
  lower.includes("ranking")
 ){

  service="SEO Services";

 }
 else if(
  lower.includes("marketing")||
  lower.includes("social media")
 ){

  service="Digital Marketing";

 }
 else if(
  lower.includes("design")||
  lower.includes("logo")
 ){

  service="Design Services";

 }

 let urgency="Normal";

 let action="Contact the client and understand their requirements.";

 let reminder="Within 24 hours.";

 if(
  lower.includes("urgent")||
  lower.includes("asap")||
  lower.includes("immediately")
 ){

  urgency="High";

  action="Contact the client as soon as possible.";

  reminder="As soon as possible.";

 }

 if(
  lower.includes("price")||
  lower.includes("budget")||
  lower.includes("quotation")
 ){

  action="Discuss requirements and budget before preparing a quotation.";

 }

 generatedMessage=
`Hello ${clientName},

Thank you for contacting Tarangi Digital.

We understand that you are interested in ${service}.

We would be happy to discuss your requirements and suggest a suitable solution.

Please let us know a convenient time to connect.

Thank you,
Team Tarangi Digital`;

 addCard(
  "📋 Enquiry Summary",
  "Detected service: "+service+
  "\n"+message
 );

 addCard(
  "📊 Suggested Priority",
  urgency+" (based on keywords)"
 );

 addCard(
  "💬 Follow-up Message",
  generatedMessage
 );

 addCard(
  "🎯 Next Action",
  action
 );

 addCard(
  "⏰ Follow-up",
  reminder
 );

 copyBtn.style.display="inline-block";

 copyBtn.textContent="Copy Follow-up Message";

};

/* COPY */

copyBtn.onclick=async()=>{

 try{

  await navigator.clipboard.writeText(
   generatedMessage
  );

  copyBtn.textContent="✓ Copied Successfully";

 }
 catch(error){

  copyBtn.textContent=
  "Copy unavailable";

 }

};

})();
