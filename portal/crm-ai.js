/* =========================================
   TARANGI DIGITAL - AI LEAD ASSISTANT
   Version 1.0
   ========================================= */

(() => {

  // Assistant interface styling
  const style = document.createElement("style");

  style.textContent = `
    #tdAIButton {
      position: fixed;
      right: 20px;
      bottom: 24px;
      z-index: 9998;
      border: none;
      padding: 14px 22px;
      border-radius: 30px;
      background: linear-gradient(135deg,#7957ff,#22b8cf);
      color: white;
      font-size: 15px;
      font-weight: bold;
      cursor: pointer;
      box-shadow: 0 8px 25px rgba(100,70,255,.4);
    }

    #tdAIPanel {
      position: fixed;
      right: 20px;
      bottom: 85px;
      width: min(400px, calc(100vw - 40px));
      max-height: 80vh;
      overflow-y: auto;
      z-index: 9999;
      background: #17254a;
      color: #fff;
      border: 1px solid #52628a;
      border-radius: 20px;
      padding: 20px;
      box-sizing: border-box;
      box-shadow: 0 15px 45px rgba(0,0,0,.35);
    }

    #tdAIPanel * {
      box-sizing: border-box;
    }

    #tdAIPanel[hidden] {
      display: none;
    }

    .td-ai-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .td-ai-header h2 {
      margin: 0;
      font-size: 20px;
    }

    #tdAIPanel textarea {
      width: 100%;
      min-height: 110px;
      padding: 12px;
      border-radius: 10px;
      border: 1px solid #61739c;
      background: #101b38;
      color: white;
      resize: vertical;
      margin: 10px 0;
      font: inherit;
    }

    .td-ai-action {
      width: 100%;
      border: none;
      border-radius: 10px;
      padding: 12px;
      background: #7957ff;
      color: white;
      cursor: pointer;
      font-weight: bold;
    }

    .td-ai-action:disabled {
      opacity: .6;
      cursor: wait;
    }

    #tdAIClose {
      background: transparent;
      border: none;
      color: white;
      font-size: 24px;
      cursor: pointer;
    }

    #tdAIStatus {
      font-size: 13px;
      color: #a5e5f4;
      margin-top: 12px;
    }

    .td-ai-result {
      background: #22345d;
      padding: 12px;
      border-radius: 10px;
      margin-top: 12px;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      font-size: 14px;
      line-height: 1.6;
    }

    .td-ai-result strong {
      color: #b9a8ff;
    }

    #tdAIResult[hidden] {
      display: none;
    }
  `;

  document.head.appendChild(style);


  // Create assistant panel
  const root = document.createElement("div");

  root.innerHTML = `
    <button id="tdAIButton" type="button">
      ✨ AI Assist
    </button>

    <section id="tdAIPanel"
             role="dialog"
             aria-label="AI Lead Assistant"
             hidden>

      <div class="td-ai-header">
        <h2>✨ AI Lead Assistant</h2>

        <button id="tdAIClose"
                type="button"
                aria-label="Close">
          ×
        </button>
      </div>

      <p style="font-size:13px;color:#b8c6e5">
        Customer ki enquiry paste karein.
        Phone number ya personal details na dalein.
      </p>

      <textarea id="tdAIInput"
        maxlength="2000"
        placeholder="Example: Customer wants a business website..."></textarea>

      <button id="tdAIGenerate"
              class="td-ai-action"
              type="button">
        Generate AI Suggestions
      </button>

      <div id="tdAIStatus" role="status">
        Ready
      </div>

      <div id="tdAIResult" hidden>

        <div class="td-ai-result">
          <strong>📋 Lead Summary</strong>
          <div id="tdAISummary"></div>
        </div>

        <div class="td-ai-result">
          <strong>💬 Suggested Reply</strong>
          <div id="tdAIReply"></div>
        </div>

        <div class="td-ai-result">
          <strong>🎯 Recommended Action</strong>
          <div id="tdAIAction"></div>
        </div>

        <div class="td-ai-result">
          <strong>📅 Follow-up Suggestion</strong>
          <div id="tdAIFollowup"></div>
        </div>

        <p style="font-size:12px;color:#b8c6e5">
          Review suggestions before using them.
          Nothing is sent automatically.
        </p>

      </div>

    </section>
  `;

  document.body.appendChild(root);


  // Select elements
  const button = document.getElementById("tdAIButton");
  const panel = document.getElementById("tdAIPanel");
  const close = document.getElementById("tdAIClose");
  const input = document.getElementById("tdAIInput");
  const generate = document.getElementById("tdAIGenerate");
  const status = document.getElementById("tdAIStatus");
  const result = document.getElementById("tdAIResult");


  // Open assistant
  button.addEventListener("click", () => {
    panel.hidden = !panel.hidden;

    if (!panel.hidden) {
      input.focus();
    }
  });


  // Close assistant
  close.addEventListener("click", () => {
    panel.hidden = true;
    button.focus();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !panel.hidden) {
      panel.hidden = true;
      button.focus();
    }
  });


  // Connect to Supabase Edge Function
  async function getAISuggestions(message) {

    // Existing portal Supabase client
    if (
      typeof db === "undefined" ||
      !db.functions ||
      !db.auth
    ) {
      throw new Error(
        "Supabase client not available. Contact administrator."
      );
    }

    const { data: sessionData, error: sessionError } =
      await db.auth.getSession();

    if (sessionError || !sessionData.session) {
      throw new Error("Please login to your CRM again.");
    }

    const { data, error } = await db.functions.invoke(
      "crm-ai",
      {
        body: {
          message: message
        }
      }
    );

    if (error) {
      throw new Error(
        "AI service unavailable. Backend setup pending or connection failed."
      );
    }

    if (
      !data ||
      typeof data.summary !== "string" ||
      typeof data.reply !== "string" ||
      typeof data.action !== "string" ||
      typeof data.followup !== "string"
    ) {
      throw new Error("Invalid response from AI service.");
    }

    return data;
  }


  // Generate suggestions
  generate.addEventListener("click", async () => {

    const message = input.value.trim();

    if (!message) {
      status.textContent = "Pehle enquiry likho.";
      input.focus();
      return;
    }

    generate.disabled = true;
    generate.textContent = "Generating...";
    status.textContent = "AI suggestions prepare ho rahe hain...";
    result.hidden = true;

    try {

      const data = await getAISuggestions(message);

      // textContent prevents HTML injection
      document.getElementById("tdAISummary").textContent =
        data.summary;

      document.getElementById("tdAIReply").textContent =
        data.reply;

      document.getElementById("tdAIAction").textContent =
        data.action;

      document.getElementById("tdAIFollowup").textContent =
        data.followup;

      result.hidden = false;
      status.textContent = "Suggestions ready.";

    } catch (error) {

      console.error("CRM AI:", error);
      status.textContent = error.message;

    } finally {

      generate.disabled = false;
      generate.textContent =
        "Generate AI Suggestions";

    }
  });

})();
