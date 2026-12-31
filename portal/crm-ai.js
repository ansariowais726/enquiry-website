/* =========================================
   TARANGI DIGITAL - SMART CRM ASSIST 2.0
   Free Rule-Based Assistant
   No API Required
========================================= */

(function () {

    const style = document.createElement("style");

    style.textContent = `
        #smartBtn {
            position: fixed;
            bottom: 25px;
            right: 25px;
            background: linear-gradient(135deg,#7857ff,#22d3ee);
            color: white;
            border: none;
            padding: 15px 22px;
            border-radius: 30px;
            cursor: pointer;
            font-weight: bold;
            z-index: 9999;
            box-shadow: 0 8px 25px #7857ff66;
        }

        #smartPanel {
            display: none;
            position: fixed;
            bottom: 90px;
            right: 25px;
            width: min(420px,calc(100vw - 40px));
            max-height: 75vh;
            overflow: auto;
            background: #101b38;
            color: white;
            padding: 20px;
            border: 1px solid #7857ff;
            border-radius: 18px;
            z-index: 9999;
            box-sizing: border-box;
        }

        #smartPanel h2 {
            color: #22d3ee;
            margin: 0 40px 10px 0;
        }

        #smartInput {
            width: 100%;
            min-height: 100px;
            background: #192950;
            color: white;
            border: 1px solid #52648c;
            border-radius: 10px;
            padding: 12px;
            box-sizing: border-box;
        }
        /* SMART PRIORITY BUTTON */
#smartPriority {
    width: 100%;
    background: linear-gradient(135deg, #ff9f43, #ff5e62);
    color: #ffffff;
    margin-top: 12px;
    padding: 12px;
    border-radius: 8px;
    font-weight: bold;
}

#smartPriority[hidden] {
    display: none !important;
}
#smartFollowup {
    width: 100%;
}

#smartFollowup[hidden] {
    display: none !important;
}
        .smartAction {
            background: #7857ff;
            color: white;
            border: none;
            padding: 11px 16px;
            border-radius: 8px;
            margin-top: 10px;
            cursor: pointer;
            font-weight: bold;
        }

        .smartCard {
            background: #192950;
            padding: 14px;
            margin-top: 12px;
            border-radius: 10px;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
            line-height: 1.6;
        }

        .smartCard strong {
            color: #22d3ee;
        }

        #smartClose {
            position: absolute;
            top: 10px;
            right: 14px;
            z-index: 2;
            background: none;
            border: none;
            color: white;
            font-size: 24px;
            cursor: pointer;
        }

        #smartNotice {
            color: #22d3ee;
            margin-top: 10px;
        }
    `;

    document.head.appendChild(style);

    const button = document.createElement("button");

    button.id = "smartBtn";
    button.textContent = "✨ Smart Assist";

    const panel = document.createElement("div");

    panel.id = "smartPanel";

    panel.innerHTML = `
        <button id="smartClose" type="button">×</button>

        <h2>✨ Smart CRM Assistant 2.0</h2>

        <p>Free Smart Assistance • No API</p>

        <p id="smartClient">Manual enquiry mode</p>

        <textarea
            id="smartInput"
            placeholder="Enter client enquiry"
        ></textarea>

        <button id="smartGenerate"
                class="smartAction"
                type="button">
            Generate
        </button>

        <div id="smartResult"></div>
        <button id="smartPriority"
        class="smartAction"
        type="button"
        hidden>
    🎯 Apply Suggested Priority
</button>
        
        <button id="smartFollowup"
        class="smartAction"
        type="button"
        hidden>
    ⏰ Set Suggested Follow-up
</button>

        <button id="smartCopy"
                class="smartAction"
                type="button"
                hidden>
            Copy Follow-up Message
        </button>

        <p id="smartNotice"></p>
    `;

    document.body.append(button, panel);

    const input = panel.querySelector("#smartInput");
    const result = panel.querySelector("#smartResult");
    const client = panel.querySelector("#smartClient");
    const copyBtn = panel.querySelector("#smartCopy");
    const notice = panel.querySelector("#smartNotice");

    let clientName = "Customer";
    let generatedMessage = "";
   let currentLeadId = null;
let suggestedHours = 24;
let suggestedPriority = "Medium";
    /* AUTO CLIENT ENQUIRY */

    window.addEventListener(
        "crm-smart-lead",
        function (event) {

            const lead = event.detail || {};
           currentLeadId = lead.id || null;

            clientName = String(
                lead.name || "Customer"
            ).trim();

            const service = String(
                lead.service || ""
            ).trim();

            const message = String(
                lead.message || ""
            ).trim();

            input.value = [
                service
                    ? "Service: " + service
                    : "",
                message
                    ? "Client enquiry: " + message
                    : ""
            ].filter(Boolean).join("\n");

            client.textContent =
                "Client: " + clientName;

            result.replaceChildren();
            generatedMessage = "";
            copyBtn.hidden = true;
            notice.textContent = "";
            ["#smartPriority", "#smartFollowup"].forEach(function (s) {
                const b = panel.querySelector(s);
                b.hidden = true;
                b.style.display = "none";
            });

            panel.style.display = "block";
            input.focus();
        }
    );

    /* OPEN / CLOSE */

    button.onclick = function () {

        panel.style.display =
            panel.style.display === "block"
                ? "none"
                : "block";
    };

    panel.querySelector(
        "#smartClose"
    ).onclick = function () {

        panel.style.display = "none";
    };

    /* RESULT CARD */

    function addCard(title, content) {

        const card =
            document.createElement("div");

        card.className = "smartCard";

        const heading =
            document.createElement("strong");

        heading.textContent = title;

        const body =
            document.createElement("div");

        body.textContent = content;

        card.append(heading, body);

        result.appendChild(card);
    }

    /* GENERATE */

    panel.querySelector(
        "#smartGenerate"
    ).onclick = function () {

        const message = input.value.trim();

        result.replaceChildren();
        copyBtn.hidden = true;
        notice.textContent = "";

        if (!message) {

            addCard(
                "Input Required",
                "Please enter the client's enquiry first."
            );

            return;
        }

        const lower = message.toLowerCase();

       /* SERVICE DETECTION */

const selectedService =
    (message.match(/^Service:\s*(.+)$/im)?.[1] || "")
    .toLowerCase()
    .trim();

const enquiryText =
    message.replace(/^Service:.*$/im, "")
    .toLowerCase();

const detectService = (text) => {

    if (/online ads|google ads|meta ads|ppc|advertising/.test(text)) {
        return "Online Advertising";

    } else if (/seo|ranking/.test(text)) {
        return "SEO Services";

    } else if (/website|web development|web design/.test(text)) {
        return "Website Development";

    } else if (/marketing|social media/.test(text)) {
        return "Digital Marketing";

    } else if (/design|logo/.test(text)) {
        return "Design Services";
    }

    return "";
};

let service =
    detectService(selectedService) ||
    detectService(enquiryText) ||
    "Business Services";

        /* PRIORITY DETECTION */

        const urgent =
            /urgent|asap|immediately|jaldi|turant|as soon as possible|जल्दी/i
            .test(message);

        const quotation =
            /price|pricing|budget|quotation|quote|cost|kitna|कितना/i
            .test(message);

        let priority = "Normal";

        let action =
            "Contact the client and understand their requirements.";

        let followup = "Within 24 hours.";

        if (quotation) {

            action =
                "Discuss requirements and budget before preparing a quotation.";
        }

        if (urgent) {

            priority = "High";

            action =
                "Contact the client as soon as possible.";

            followup = "Within 2 hours.";
        }

        if (urgent && quotation) {

            action =
                "Contact the client urgently, confirm requirements and prepare a quotation.";

            followup = "Within 2 hours.";
        }

        /* PROFESSIONAL MESSAGE */

        generatedMessage =
`Hello ${clientName},

Thank you for contacting Tarangi Digital.

We understand that you are interested in ${service}.
${urgent
    ? "\nWe understand that your requirement is urgent.\n"
    : ""}
${quotation
    ? "\nWe would be happy to prepare a suitable quotation based on your requirements.\n"
    : ""}
Please share your requirements so we can suggest the best suitable solution and discuss the next steps.

Thank you,
Team Tarangi Digital`;

        addCard(
            "📋 Enquiry Summary",
            "Detected service: " + service +
            "\n\n" + message
        );

        addCard(
            "📊 Suggested Priority",
            priority + " (based on keywords)"
        );

        addCard(
            "💬 Professional Follow-up Message",
            generatedMessage
        );

        addCard(
            "🎯 Suggested Next Action",
            action
        );

        addCard(
            "⏰ Suggested Follow-up",
            followup
        );

        addCard(
            "💡 Smart Assist 2.0",
            "Suggestions generated successfully.\n\nReview before applying them to the CRM."
        );

        copyBtn.hidden = false;
       suggestedPriority = urgent ? "High" : "Medium";

const priorityBtn = panel.querySelector("#smartPriority");

priorityBtn.hidden = !currentLeadId;

priorityBtn.style.display =
    currentLeadId ? "block" : "none";
       suggestedHours = urgent ? 2 : 24;

const followBtn = panel.querySelector("#smartFollowup");

followBtn.hidden = !currentLeadId;

followBtn.style.display =
    currentLeadId ? "block" : "none";
    };
/* APPLY PRIORITY */

panel.querySelector("#smartPriority").onclick = async function () {

    if (!currentLeadId) {
        alert("Lead select karo.");
        return;
    }

    if (!confirm("Priority " + suggestedPriority + " set karni hai?")) {
        return;
    }

    const priorityBtn = this;
    priorityBtn.disabled = true;

    try {

        const { data, error } = await db
            .from("leads")
            .update({
                priority: suggestedPriority
            })
            .eq("id", currentLeadId)
            .select("id, priority");

        if (error) {
            alert("Database error: " + error.message);
            return;
        }

        if (!data || data.length === 0) {
            alert("Priority update nahi hui.");
            return;
        }

        alert("Priority successfully saved: " + data[0].priority);
       window.dispatchEvent(new Event("crm-smart-refresh"));

        priorityBtn.hidden = true;
        priorityBtn.style.display = "none";

    } catch (error) {

        alert("Error: " + error.message);

    } finally {

        priorityBtn.disabled = false;
    }
};
    /* COPY MESSAGE */

    copyBtn.onclick = async function () {

        try {

            await navigator.clipboard.writeText(
                generatedMessage
            );

            notice.textContent =
                "✓ Message copied successfully.";

        } catch (error) {

            notice.textContent =
                "Copy unavailable. Please select and copy the message manually.";
        }
    };
panel.querySelector("#smartFollowup").onclick = async function () {

    if (!currentLeadId) {
        alert("Lead select karo.");
        return;
    }

    if (!confirm("Follow-up save karna hai?")) {
        return;
    }

    const nextDate = new Date();

    nextDate.setHours(
        nextDate.getHours() + suggestedHours
    );

    try {

        const { data, error } = await db
            .from("leads")
            .update({
                followup_at: nextDate.toISOString(),
                followup_note: "Smart Assist suggested follow-up",
                followup_done: false
            })
            .eq("id", currentLeadId)
            .select("id, followup_at, followup_note");

        if (error) {
            console.error("Smart Assist error:", error);
            alert("Database error: " + error.message);
            return;
        }

        if (!data || data.length === 0) {
            alert("Koi lead update nahi hui. Permission check karo.");
            return;
        }

        console.log("Saved follow-up:", data);

        alert("Follow-up successfully saved!");

        panel.querySelector("#smartFollowup").hidden = true;
        panel.querySelector("#smartFollowup").style.display = "none";
        window.dispatchEvent(new Event("crm-smart-refresh"));

    } catch (error) {

        console.error(error);
        alert("Error: " + error.message);
    }
};
})();
