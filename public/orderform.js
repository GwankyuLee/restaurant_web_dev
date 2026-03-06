let currentRestaurant = null;
let restaurants = [];
let currentOrder = {};
let currentSubtotal = 0;
let currentTotal = 0;
let currentFee = 0;
let currentMin = 0;

// Initialize page - fetch restaurants from server
async function init() {
  try {
    const response = await fetch('/api/restaurants');
    restaurants = await response.json();
    
    if (restaurants.length === 0) {
      document.getElementById("info").innerHTML = "No restaurants available";
      return;
    }
    
    // Generate dropdown
    document.getElementById("restaurant-select").innerHTML = genDropDownList();
    document.getElementById("restaurant-select").onchange = selectRestaurant;
    
    // Load first restaurant
    await selectRestaurant();
  } catch (error) {
    console.error("Error loading restaurants:", error);
    document.getElementById("info").innerHTML = "Error loading restaurants";
  }
}

// Generate dropdown HTML
function genDropDownList() {
  let result = '<select name="restaurant-select" id="restaurant-select">';
  restaurants.forEach(rest => {
    result += `<option value="${rest._id}">${rest.name}</option>`;
  });
  result += "</select>";
  return result;
}

// Load selected restaurant's full menu
async function selectRestaurant() {
  let result = true;
  
  if (!isEmpty(currentOrder)) {
    result = confirm("Are you sure you want to clear your order and switch menus?");
  }
  
  if (result) {
    try {
      const select = document.getElementById("restaurant-select");
      const restaurantId = select.options[select.selectedIndex].value;
      
      const response = await fetch(`/api/restaurants/${restaurantId}`);
      currentRestaurant = await response.json();
      
      currentFee = currentRestaurant.deliveryFee;
      currentMin = currentRestaurant.minOrder;
      currentSubtotal = 0;
      
      // Update page contents
      document.getElementById("left").innerHTML = getCategoryHTML();
      document.getElementById("middle").innerHTML = getMenuHTML();
      
      // Clear order and update summary
      currentOrder = {};
      updateOrder();
      
      // Update restaurant info
      let info = document.getElementById("info");
      info.innerHTML = currentRestaurant.name + "<br>Minimum Order: $" + currentMin + "<br>Delivery Fee: $" + currentFee.toFixed(2) + "<br><br>";
    } catch (error) {
      console.error("Error loading restaurant menu:", error);
      document.getElementById("middle").innerHTML = "Error loading menu";
    }
  } else {
    // Reset dropdown to previous selection
    const select = document.getElementById("restaurant-select");
    select.value = currentRestaurant._id;
  }
}

// Generate left column with category links
function getCategoryHTML() {
  let result = "<b>Categories</b><br>";
  currentRestaurant.menu.forEach((category, index) => {
    result += `<a href="#category-${index}">${category.name}</a><br>`;
  });
  return result;
}

// Generate middle column with full menu
function getMenuHTML() {
  let result = "";
  currentRestaurant.menu.forEach((category, categoryIndex) => {
    result += `<b id="category-${categoryIndex}">${category.name}</b><br>`;
    category.items.forEach((item, itemIndex) => {
      const itemId = `${categoryIndex}-${itemIndex}`;
      result += `${item.name} ($${item.price.toFixed(2)}) <img src='add.png' style='height:20px;vertical-align:bottom;cursor:pointer;' onclick='addItem("${itemId}", "${item.name}", ${item.price})'/> <br>`;
      result += item.description + "<br><br>";
    });
  });
  return result;
}

// Add item to order
function addItem(itemId, itemName, itemPrice) {
  if (currentOrder.hasOwnProperty(itemId)) {
    currentOrder[itemId].quantity += 1;
  } else {
    currentOrder[itemId] = {
      name: itemName,
      price: itemPrice,
      quantity: 1
    };
  }
  updateOrder();
}

// Remove item from order
function removeItem(itemId) {
  if (currentOrder.hasOwnProperty(itemId)) {
    currentOrder[itemId].quantity -= 1;
    if (currentOrder[itemId].quantity <= 0) {
      delete currentOrder[itemId];
    }
    updateOrder();
  }
}

// Update order summary
function updateOrder() {
  let result = "";
  currentSubtotal = 0;
  
  Object.keys(currentOrder).forEach(itemId => {
    const item = currentOrder[itemId];
    const itemTotal = item.price * item.quantity;
    currentSubtotal += itemTotal;
    result += `${item.name} x ${item.quantity} ($${itemTotal.toFixed(2)}) <img src='remove.png' style='height:15px;vertical-align:bottom;cursor:pointer;' onclick='removeItem("${itemId}")'/><br>`;
  });
  
  const tax = currentSubtotal * 0.13;
  currentTotal = currentSubtotal + tax + currentFee;
  
  result += `Subtotal: $${currentSubtotal.toFixed(2)}<br>`;
  result += `Tax: $${tax.toFixed(2)}<br>`;
  result += `Delivery Fee: $${currentFee.toFixed(2)}<br>`;
  result += `Total: $${currentTotal.toFixed(2)}<br><br>`;
  
  if (currentSubtotal >= currentMin) {
    result += `<button type="button" id="submit" onclick="submitOrder()" style="padding: 10px 20px; background: #4CAF50; color: white; border: none; cursor: pointer; border-radius: 4px;">Submit Order</button>`;
  } else {
    const remaining = (currentMin - currentSubtotal).toFixed(2);
    result += `Add $${remaining} more to your order.`;
  }
  
  document.getElementById("right").innerHTML = result;
}

// Submit order to server
function submitOrder() {
  const orderItems = Object.keys(currentOrder).map(itemId => ({
    name: currentOrder[itemId].name,
    quantity: currentOrder[itemId].quantity
  }));
  
  const orderData = {
    restaurantId: currentRestaurant._id,
    restaurantName: currentRestaurant.name,
    subtotal: currentSubtotal,
    tax: currentSubtotal * 0.13,
    fee: currentFee,
    total: currentTotal,
    items: orderItems
  };
  
  fetch('/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(orderData)
  })
  .then(response => response.json())
  .then(data => {
    if (data.error) {
      alert("Error placing order: " + data.error);
    } else {
      alert("Order placed successfully!");
      window.location.href = `/orders/${data.orderId}`;
    }
  })
  .catch(error => {
    console.error("Error submitting order:", error);
    alert("Error submitting order");
  });
}

// Helper function to check if object is empty
function isEmpty(obj) {
  return Object.keys(obj).length === 0;
}