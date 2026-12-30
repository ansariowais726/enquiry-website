/* ======================================
   TARANGI DIGITAL - SMART CRM ASSIST
   Free Version - No API Required
====================================== */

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
            font-size: 15px;
            font-weight: bold;
            z-index: 9999;
            box-shadow: 0 8px 25px #7857ff66;
        }

        #smartPanel {
            display: none;
            position: fixed;
            bottom: 90px;
            right: 25px;
            width: min(380px, calc(100vw - 40px));
            background: #101b38;
            color: white;
            padding: 20px;
            border: 1px solid #7857ff;
            border-radius: 18px;
            z-index: 9999;
            box-shadow: 0 10px 40px #0006;
            box-sizing: border-box;
        }

        #smartPanel h2 {
            margin: 0 0 5px;
            color: #22d3ee;
            font-size: 20px;
        }

        #smartPanel p {
            color: #b8c6e5;
            font-size: 13px;
        }

        #smartInput {
            width: 100%;
            min-height: 100px;
            box-sizing: border-box;
            background: #192950;
            color: white;
            border: 1px solid #52648c;
            border-radius: 10px;
            padding: 12px;
            resize: vertical;
            margin: 10px 0;
        }

        #smartGenerate, #smartCopy {
            background: #7857ff;
            color: white;
            border: none;
            border-radius: 8px;
            padding: 10px 16px;
            cursor: pointer;
        }

        #smartResult {
            margin-top: 15px;
            max-height: 40vh;
            overflow: auto;
        }

        .smartCard {
            background: #192950;
            border: 1px solid #33466f;
            border-radius: 10px;
            padding: 12px;
            margin-bottom: 10px;
            font-size: 14px;
            line-height: 1.6;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
        }

        .smartCard strong {
            color: #22d3ee;
        }

        #smartClose {
            float: right;
            background: transparent;
            border: none;
            color: white;
            font-size: 24px;
            cursor: pointer;
        }
    `;

    document.head.appendChild(style);

    const button = document.createElement("button");

    button.id = "smartBtn";
    button.type = "button";
    button.textContent = "✨ Smart Assist";

    const panel = document.createElement("div");

    panel.id = "smartPanel";

    panel.innerHTML = `
        <button id="smartClose" type="button">×</button>

        <h2>✨ Smart CRM Assistant</h2>

        <p>Free rule-based assistance • No API</p>

        <textarea
            id="smartInput"
            placeholder="Example: Client wants website development">
        </textarea>

        <button id="smartGenerate" type="button">
            Generate
        </button>

        <div id="smartResult"></div>

        <button
            id="smartCopy"
            type="button"
            style="display:none">
            Copy Follow-up Message
        </button>
    `;

    document.body.appendChild(button);
    document.body.appendChild(panel);

    const input = panel.querySelector("#smartInput");
    const result = panel.querySelector("#smartResult");
    const copyBtn = panel.querySelector("#smartCopy");

    let generatedMessage = "";
   window.addEventListener("crm-smart-lead", function (event) {

    const lead = event.detail;

    input.value =
        "Service: " + lead.service +
        "\nClient enquiry: " + lead.message;

    panel.style.display = "block";

    input.focus();
});

    button.addEventListener("click", function () {

        const isOpen = panel.style.display === "block";

        panel.style.display = isOpen ? "none" : "block";
    });

    panel.querySelector("#smartClose")
        .addEventListener("click", function () {
            panel.style.display = "none";
        });

    function addCard(title, content) {

        const card = document.createElement("div");
        card.className = "smartCard";

        const heading = document.createElement("strong");
        heading.textContent = title;

        const body = document.createElement("div");
        body.textContent = content;

        card.appendChild(heading);
        card.appendChild(body);
        result.appendChild(card);
    }

    panel.querySelector("#smartGenerate")
        .addEventListener("click", function () {

        const message = input.value.trim();
        const lower = message.toLowerCase();

        result.replaceChildren();
        copyBtn.style.display = "none";

        if (!message) {

            addCard(
                "Input Required",
                "Please enter the client's enquiry first."
            );

            return;
        }

        let service = "Business Services";

        if (
            lower.includes("website") ||
            lower.includes("web development")
        ) {
            service = "Website Development";
        }

        else if (
            lower.includes("seo") ||
            lower.includes("ranking")
        ) {
            service = "SEO Services";
        }

        else if (
            lower.includes("marketing") ||
            lower.includes("social media")
        ) {
            service = "Digital Marketing";
        }

        else if (
            lower.includes("design") ||
            lower.includes("logo")
        ) {
            service = "Design Services";
        }

        let urgency = "Normal";

        if (
            lower.includes("urgent") ||
            lower.includes("asap") ||
            lower.includes("immediately")
        ) {
            urgency = "High";
        }

        let action =
            "Contact the client and understand their requirements.";

        let reminder = "Within 24 hours.";

        if (urgency === "High") {

            action =
                "Contact the client as soon as possible and confirm their requirements.";

            reminder = "As soon as possible.";
        }

        if (
            lower.includes("price") ||
            lower.includes("budget") ||
            lower.includes("quotation")
        ) {

            action =
                "Discuss requirements and budget before preparing a quotation.";
        }

        generatedMessage =
`Hello,

Thank you for contacting Tarangi Digital.

We understand that you are interested in ${service}.

We would be happy to discuss your requirements and help you find a suitable solution.

Please let us know a convenient time to connect.

Thank you,
Team Tarangi Digital`;

        addCard(
            "📋 Enquiry Summary",
            "Detected service: " + service +
            "\nOriginal enquiry: " + message
        );

        addCard(
            "📊 Suggested Priority",
            urgency + " (based on keywords)"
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
            reminder
        );

        copyBtn.style.display = "inline-block";
        copyBtn.textContent = "Copy Follow-up Message";
    });

    copyBtn.addEventListener("click", async function () {

        try {

            await navigator.clipboard.writeText(generatedMessage);

            copyBtn.textContent = "✓ Copied Successfully";

        } catch (error) {

            copyBtn.textContent = "Copy unavailable — select message manually";
        }
    });

})();
