document.getElementById("uploadForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const itemsDiv = document.getElementById('items');

function addItem(name, type) {
  const itemDiv = document.createElement('div');
  itemDiv.classList.add('item');
  itemDiv.classList.add(type); // adds 'lost' or 'found' class
  itemDiv.textContent = name + " (" + type + ")";
  itemsDiv.appendChild(itemDiv);
}

// Example usage:
// addItem("Wallet", "lost");
// addItem("Umbrella", "found");


  const formData = new FormData();
  formData.append("itemFile", document.getElementById("itemFile").files[0]); // ✅ matches backend
  formData.append("itemName", document.getElementById("itemName").value);
  formData.append("itemType", document.querySelector('input[name="itemType"]:checked').value);

  try {
    const res = await fetch("http://localhost:5000/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    console.log("✅ Upload response:", data);

    // Refresh list after upload
    loadItems();
  } catch (err) {
    console.error("❌ Upload failed:", err);
  }
});

// Fetch and display items
async function loadItems() {
  try {
    const res = await fetch("http://localhost:5000/items");
    const items = await res.json();

    const itemsDiv = document.getElementById("items");
    itemsDiv.innerHTML = "";

    items.forEach((item) => {
      const div = document.createElement("div");
      div.innerHTML = `
        <h3>${item.itemName} (${item.itemType})</h3>
        <img src="${item.imageUrl}" alt="${item.itemName}" width="200" />
        <p>${item.description}</p>
        <hr/>
      `;
      itemsDiv.appendChild(div);
    });
  } catch (err) {
    console.error("❌ Failed to load items:", err);
  }
}

// Load items on page load
loadItems();
