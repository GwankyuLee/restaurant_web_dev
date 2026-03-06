const mongoose = require('mongoose');
const User = require('./models/user.js');
const Restaurant = require('./models/Restaurant.js');

const userNames = ["winnifred", "lorene", "cyril", "vella", "erich", "pedro", "madaline", "leoma", "merrill", "jacquie"];

const restaurantData = [
  {
    name: "Aragorn's Orc BBQ",
    minOrder: 20,
    deliveryFee: 5,
    menu: [
      {
        name: "Appetizers",
        items: [
          {
            name: "Orc feet",
            description: "Seasoned and grilled over an open flame.",
            price: 5.50
          },
          {
            name: "Pickled Orc fingers",
            description: "Served with warm bread, 5 per order.",
            price: 4.00
          },
          {
            name: "Sauron's Lava Soup",
            description: "It's just really spicy water.",
            price: 7.50
          },
          {
            name: "Eowyn's (In)Famous Stew",
            description: "Bet you can't eat it all.",
            price: 0.50
          },
          {
            name: "The 9 rings of men.",
            description: "The finest of onion rings served with 9 different dipping sauces.",
            price: 14.50
          }
        ]
      },
      {
        name: "Combos",
        items: [
          {
            name: "Buying the Farm",
            description: "An arm and a leg, a side of cheek meat, and a buttered biscuit.",
            price: 15.99
          },
          {
            name: "The Black Gate Box",
            description: "Lots of unidentified pieces. Serves 50.",
            price: 65.00
          },
          {
            name: "Mount Doom Roast Special with Side of Precious Onion Rings.",
            description: "Smeagol's favorite.",
            price: 15.75
          },
          {
            name: "Morgoth's Scorched Burgers with Chips",
            description: "Blackened beyond recognition.",
            price: 13.33
          },
          {
            name: "Slab of Lurtz Meat with Greens.",
            description: "Get it while supplies last.",
            price: 17.50
          },
          {
            name: "Rangers Field Feast.",
            description: "Is it chicken? Is it rabbit? Or...",
            price: 5.99
          }
        ]
      }
    ]
  },
  {
    name: "Lembas by Legolas",
    minOrder: 15,
    deliveryFee: 4,
    menu: [
      {
        name: "Breakfast",
        items: [
          {
            name: "Buckland Blackberry Breakfast",
            description: "6 flapjacks covered in fresh blackberries. Served with a large side of sausage.",
            price: 14.99
          }
        ]
      },
      {
        name: "Elevenses",
        items: [
          {
            name: "Lembas",
            description: "Three pieces of traditional Elvish Waybread",
            price: 7.70
          },
          {
            name: "Muffins of the Marish",
            description: "A variety of 8 different types of muffins, served with tea.",
            price: 9.00
          },
          {
            name: "Hasty Hobbit Hash",
            description: "Potatoes with onions and cheese. Served with coffee.",
            price: 5.00
          }
        ]
      },
      {
        name: "Lunch",
        items: [
          {
            name: "Shepherd's Pie",
            description: "A classic. Includes 3 pies.",
            price: 15.99
          },
          {
            name: "Roast Pork",
            description: "An entire pig slow-roasted over a fire.",
            price: 27.99
          },
          {
            name: "Fish and Chips",
            description: "Fish - fried. Chips - nice and crispy.",
            price: 5.99
          }
        ]
      }
    ]
  },
  {
    name: "Frodo's Flapjacks",
    minOrder: 10,
    deliveryFee: 3,
    menu: [
      {
        name: "Flapjacks",
        items: [
          {
            name: "Classic Stack",
            description: "5 golden, fluffy flapjacks served with butter and syrup.",
            price: 12.99
          },
          {
            name: "Shire Special",
            description: "10 flapjacks with bacon, eggs, and fresh berries.",
            price: 18.99
          },
          {
            name: "Second Breakfast",
            description: "8 flapjacks with chocolate chips and whipped cream.",
            price: 15.99
          }
        ]
      },
      {
        name: "Sides",
        items: [
          {
            name: "Bacon Strip",
            description: "Crispy bacon strips.",
            price: 4.50
          },
          {
            name: "Sausages",
            description: "3 grilled sausages.",
            price: 5.00
          },
          {
            name: "Fresh Berries",
            description: "Mixed fresh berries.",
            price: 6.50
          }
        ]
      }
    ]
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/restaurantDB');
    console.log('Connected to MongoDB');

    // Clear database
    await mongoose.connection.db.dropDatabase();
    console.log('Database cleared');

    // Seed users
    const users = userNames.map(name => ({ username: name, password: name, privacy: false }));
    await User.insertMany(users);
    console.log(`${users.length} users added`);

    // Seed restaurants
    await Restaurant.insertMany(restaurantData);
    console.log(`${restaurantData.length} restaurants added`);

  } catch(err) {
    console.error(err);
  } finally {
    mongoose.connection.close();
  }
}

seedDatabase();