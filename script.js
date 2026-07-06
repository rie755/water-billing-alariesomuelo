// Google Apps Script Web App URL (paste yours here)
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbw-WDItOBqrSyssZfhr2I8zx2CkGYSQvWhXb6CLshhjfUPiVth4m354eAzWVl8np8X-ug/exec";

// Get elements
const custName = document.getElementById("custName");
const consumption = document.getElementById("consumption");
const custType = document.getElementById("custType");
const generateBtn = document.getElementById("generateBtn");
const txCount = document.getElementById("txCount");
const statusMsg = document.getElementById("statusMsg");
const output = document.getElementById("output");

let count = 0;

// Function to get rate per cubic meter based on consumption
function getRate(cubicMeter) {
  if (cubicMeter <= 20) {
    return 25.00;
  } else if (cubicMeter <= 40) {
    return 35.00;
  } else if (cubicMeter <= 60) {
    return 45.00;
  } else {
    return 60.00;
  }
}

// Function to get discount based on customer type
function getDiscount(type) {
  switch (type) {
    case "Senior Citizen":
      return 0.25;
    case "Solo Parent":
      return 0.15;
    default:
      return 0;
  }
}

// Function to validate the form
function isValid(name, cubicMeter) {
  if (name.trim() === "") {
    alert("Please enter the customer name.");
    return false;
  }
  if (cubicMeter === "" || isNaN(cubicMeter) || cubicMeter < 0) {
    alert("Please enter a valid water consumption.");
    return false;
  }
  return true;
}

// Button click event
generateBtn.addEventListener("click", function () {
    const name = custName.value;
    const cubicMeter = Number(consumption.value);
    const type = custType.value;
  
    if (!isValid(name, consumption.value)) {
      return;
    }
  
    const rate = getRate(cubicMeter);
    const gross = cubicMeter * rate;
    const discountRate = getDiscount(type);
    const discountAmount = gross * discountRate;
    const total = gross - discountAmount;
  
    // Increment transaction counter
    count = count + 1;
    txCount.textContent = count;
  
    // Display the billing statement
    output.innerHTML =
      "<p><strong>Customer:</strong> " + name + "</p>" +
      "<p><strong>Type:</strong> " + type + "</p>" +
      "<p><strong>Consumption:</strong> " + cubicMeter + " cu.m.</p>" +
      "<p><strong>Rate:</strong> ₱" + rate.toFixed(2) + " per cu.m.</p>" +
      "<p><strong>Discount:</strong> ₱" + discountAmount.toFixed(2) + "</p>" +
      "<hr>" +
      "<p class='total'>Total Due: ₱" + total.toFixed(2) + "</p>";
  
    // Send data to Google Sheets — discountAmount BEFORE total, matches sheet column order
    sendToSheet(name, cubicMeter, type, rate, discountAmount, total);
  
    // Clear inputs
    custName.value = "";
    consumption.value = "";
});

// Function to send data to Google Apps Script / Google Sheet
function sendToSheet(name, cubicMeter, type, rate, discount, total) {
    if (SCRIPT_URL.includes("PASTE_")) {
      statusMsg.textContent = "Script URL not set yet.";
      return;
    }
  
  
    fetch(SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        timestamp: new Date().toLocaleString(),
        name: name,
        consumption: cubicMeter,
        type: type,
        rate: rate,
        discount: discount,
        total: total
      })
    })

    const resetBtn = document.getElementById("resetBtn");

    resetBtn.addEventListener("click", function () {
    custName.value = "";
    consumption.value = "";
    custType.selectedIndex = 0;
    statusMsg.textContent = "";
    output.innerHTML = "<p>No bill generated yet.</p>";
    });
  }

