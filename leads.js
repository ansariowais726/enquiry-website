// Portal me ye HTML add karo:
//   <button id="leadsTab">Leads</button>
//   <section id="leadsPanel" hidden></section>
// `db` = portal ka existing Supabase client (naam alag ho to badlo)

async function loadLeads() {
  const panel = document.getElementById("leadsPanel");
  const { data: { session } } = await db.auth.getSession();
  if (!session) { panel.textContent = "Please log in to see leads."; return; }

  panel.textContent = "Loading...";
  const { data, error } = await db.from("leads").select("*")
    .order("created_at", { ascending: false });
  if (error) { panel.textContent = "Could not load leads: " + error.message; return; }
  if (!data.length) { panel.textContent = "No leads yet."; return; }

  panel.textContent = "";
  for (const lead of data) {
    const card = document.createElement("article");
    card.style.cssText = "border:1px solid #ccc;padding:12px;margin:8px 0;white-space:pre-wrap;overflow-wrap:anywhere";
    // textContent: form me likha koi HTML/script run nahi hoga
    card.textContent = `${new Date(lead.created_at).toLocaleString("en-IN")}
Name: ${lead.name}
Phone: ${lead.phone}
Email: ${lead.email}
Service: ${lead.service}
Message: ${lead.message}`;
    panel.appendChild(card);
  }
}

document.getElementById("leadsTab").addEventListener("click", () => {
  document.getElementById("leadsPanel").hidden = false;
  loadLeads();
});
