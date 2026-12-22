(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BENNE_MENU = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  const ADDONS = [
    { id: 'extra-ghee', name: 'Extra Pure Ghee', price: 30 },
    { id: 'extra-butter', name: 'Extra White Butter (Benne)', price: 25 },
    { id: 'extra-podi', name: 'Extra Gunpowder Podi', price: 20 },
    { id: 'extra-chutney-sambar', name: 'Extra Chutney & Sambar', price: 25 }
  ];

  const SPICE_LEVELS = ['Mild', 'Medium', 'Authentic Spicy'];

  const QUICK_NOTES = ['Crispy', 'Less oil', 'No onion', 'Extra hot', 'Well roasted'];

  const CATEGORIES = [
    {
      id: 'benne-dose',
      name: 'Benne Dose',
      subtitle: 'Davangere-style crispy golden dosas roasted with generous farm-fresh white butter',
      badge: 'Signature',
      steam: true,
      items: [
        { id: 'benne-plain-dosa', name: 'Benne Plain Dosa', price: 130, image: '/images/benne-dosa.jpg', fallbackType: 'benne-dosa', description: 'Crisp outer crust, pillowy center, finished with melting white benne.', tag: 'Classic', steam: true },
        { id: 'benne-podi-masala-dosa', name: 'Benne Podi Masala Dosa', price: 150, image: '/images/benne-dosa.jpg', fallbackType: 'benne-dosa', description: 'Spiced lentil gunpowder podi, potato palya & rich butter.', tag: 'Best Seller', steam: true },
        { id: 'benne-podi-plain-dosa', name: 'Benne Podi Plain Dosa', price: 140, image: '/images/benne-dosa.jpg', fallbackType: 'benne-dosa', description: 'Aromatic roasted podi dust melted into frothy white butter.', steam: true },
        { id: 'benne-garlic-plain-dosa', name: 'Benne Garlic Plain Dosa', price: 150, image: '/images/benne-dosa.jpg', fallbackType: 'benne-dosa', description: 'Fiery roasted garlic chutney glaze paired with creamy benne.', steam: true },
        { id: 'benne-garlic-masala-dosa', name: 'Benne Garlic Masala Dosa', price: 160, image: '/images/benne-dosa.jpg', fallbackType: 'benne-dosa', description: 'Bold garlic roast layered over spiced potato masala & butter.', tag: 'Chef Special', steam: true },
        { id: 'benne-mysore-masala-dosa', name: 'Benne Mysore Masala Dosa', price: 170, image: '/images/benne-dosa.jpg', fallbackType: 'benne-dosa', description: 'Authentic red Mysore chutney spread with potato masala & benne.', tag: 'Popular', steam: true },
        { id: 'benne-cheese-dosa', name: 'Benne Cheese Dosa', price: 170, image: '/images/benne-dosa.jpg', fallbackType: 'benne-dosa', description: 'Indulgent melted cheese meets crisp butter-roasted dosa.', steam: true },
        { id: 'benne-open-masala-dosa', name: 'Benne Open Masala Dosa', price: 170, image: '/images/benne-dosa.jpg', fallbackType: 'benne-dosa', description: 'Thick open-faced benne dosa crowned with masala, podi & butter.', tag: 'Must Try', steam: true },
        { id: 'benne-masala-dosa', name: 'Benne Masala Dosa', price: 150, image: '/images/benne-dosa.jpg', fallbackType: 'benne-dosa', description: 'Our namesake golden butter dosa stuffed with spiced potato palya.', tag: 'Signature', steam: true }
      ]
    },
    {
      id: 'ghee-dose',
      name: 'Ghee Dose',
      subtitle: 'Fragrant A2 clarified ghee-roasted dosas with bold coastal & Karnataka spice blends',
      badge: 'Royal Roast',
      steam: true,
      items: [
        { id: 'ghee-podi-masala-dosa', name: 'Ghee Podi Masala Dosa', price: 170, image: '/images/ghee-dosa.jpg', fallbackType: 'ghee-dosa', description: 'Roasted in pure ghee with house podi and classic potato filling.', tag: 'Best Seller', steam: true },
        { id: 'ghee-podi-plain-dosa', name: 'Ghee Podi Plain Dosa', price: 160, image: '/images/ghee-dosa.jpg', fallbackType: 'ghee-dosa', description: 'Crisp ghee roast generously dusted with spicy idli podi.', steam: true },
        { id: 'ghee-garlic-masala-dosa', name: 'Ghee Garlic Masala Dosa', price: 170, image: '/images/ghee-dosa.jpg', fallbackType: 'ghee-dosa', description: 'Aromatic garlic paste, pure ghee & savory potato masala.', steam: true },
        { id: 'ghee-garlic-plain-dosa', name: 'Ghee Garlic Plain Dosa', price: 160, image: '/images/ghee-dosa.jpg', fallbackType: 'ghee-dosa', description: 'Savory garlic-infused ghee dosa roasted to golden perfection.', steam: true },
        { id: 'ghee-pudina-masala-dosa', name: 'Ghee Pudina Masala Dosa', price: 160, image: '/images/ghee-dosa.jpg', fallbackType: 'ghee-dosa', description: 'Fresh mint-coriander chutney, ghee roast & spiced masala.', steam: true },
        { id: 'ghee-pudina-plain-dosa', name: 'Ghee Pudina Plain Dosa', price: 150, image: '/images/ghee-dosa.jpg', fallbackType: 'ghee-dosa', description: 'Crisp ghee dosa brushed with vibrant garden pudina chutney.', steam: true },
        { id: 'ghee-curry-leaves-masala-dosa', name: 'Ghee Curry Leaves Masala Dosa', price: 170, image: '/images/ghee-dosa.jpg', fallbackType: 'ghee-dosa', description: 'Fragrant roasted curry leaf podi, pure ghee & potato masala.', tag: 'Aromatic', steam: true },
        { id: 'ghee-curry-leaves-plain-dosa', name: 'Ghee Curry Leaves Plain Dosa', price: 160, image: '/images/ghee-dosa.jpg', fallbackType: 'ghee-dosa', description: 'Earthy curry leaf seasoning roasted with pure clarified ghee.', steam: true },
        { id: 'ghee-open-masala-dosa', name: 'Ghee Open Masala Dosa', price: 190, image: '/images/ghee-dosa.jpg', fallbackType: 'ghee-dosa', description: 'Hearty open-roasted ghee dosa loaded with masala & chutneys.', tag: 'Royal Feast', steam: true },
        { id: 'ghee-masala-dosa', name: 'Ghee Masala Dosa', price: 160, image: '/images/ghee-dosa.jpg', fallbackType: 'ghee-dosa', description: 'Classic golden masala dosa elevated with pure aromatic ghee.', steam: true }
      ]
    },
    {
      id: 'regular-dose',
      name: 'Regular Dose',
      subtitle: 'Timeless everyday South Indian tiffin classics served with fresh chutneys & sambar',
      steam: true,
      items: [
        { id: 'masala-dosa', name: 'Masala Dosa', price: 120, image: '/images/benne-dosa.jpg', fallbackType: 'benne-dosa', description: 'Traditional crisp golden dosa stuffed with spiced potato masala.', steam: true },
        { id: 'set-masala-dosa', name: 'Set Masala Dosa', price: 180, image: '/images/benne-dosa.jpg', fallbackType: 'benne-dosa', description: 'Soft, spongy set of thick dosas served with potato sagu & chutney.', tag: 'Hearty', steam: true }
      ]
    },
    {
      id: 'uttapam',
      name: 'Uttapam',
      subtitle: 'Thick, fermented griddle cakes topped with crisp garden vegetables',
      steam: true,
      items: [
        { id: 'onion-uttapam', name: 'Onion Uttapam', price: 130, image: '/images/uttapam.jpg', fallbackType: 'uttapam', description: 'Soft golden uttapam studded with caramelized red onions & herbs.', steam: true },
        { id: 'tomato-onion-uttapam', name: 'Tomato Onion Uttapam', price: 140, image: '/images/uttapam.jpg', fallbackType: 'uttapam', description: 'Juicy tomatoes, crisp onions & fresh coriander griddled golden.', tag: 'Popular', steam: true },
        { id: 'masala-uttapam', name: 'Masala Uttapam', price: 150, image: '/images/uttapam.jpg', fallbackType: 'uttapam', description: 'Fluffy uttapam topped with spiced potato masala & veggies.', steam: true }
      ]
    },
    {
      id: 'idli',
      name: 'Idli',
      subtitle: 'Cloud-soft steamed rice-lentil cakes served piping hot with tiffin sambar & coconut chutney',
      steam: true,
      items: [
        { id: 'regular-idli-dip', name: 'Regular Idli (Dip)', price: 80, image: '/images/idli.jpg', fallbackType: 'idli', description: 'Steamed fluffy idlis immersed in hot, aromatic tiffin sambar.', steam: true },
        { id: 'plain-thatte-idli', name: 'Plain Thatte Idli', price: 110, image: '/images/idli.jpg', fallbackType: 'idli', description: 'Plate-sized Bidadi-style steamed thatte idli, ultra-soft.', steam: true },
        { id: 'ghee-podi-thatte-idli', name: 'Ghee Podi Thatte Idli', price: 130, image: '/images/idli.jpg', fallbackType: 'idli', description: 'Grand thatte idli drenched in pure ghee and spicy podi.', tag: 'Best Seller', steam: true },
        { id: 'ghee-button-idli', name: 'Ghee Button Idli', price: 130, image: '/images/idli.jpg', fallbackType: 'idli', description: 'Bite-sized mini idlis tossed in melted ghee, podi & sambar.', tag: 'Kid Favorite', steam: true },
        { id: 'ghee-curry-leaf-thatte-idli', name: 'Ghee Curry Leaf Thatte Idli', price: 140, image: '/images/idli.jpg', fallbackType: 'idli', description: 'Fluffy thatte idli finished with curry leaf podi & warm ghee.', steam: true }
      ]
    },
    {
      id: 'vada',
      name: 'Vada',
      subtitle: 'Crispy golden lentil doughnuts paired with steaming sambar',
      steam: true,
      items: [
        { id: 'sambar-vada', name: 'Sambar Vada', price: 90, image: '/images/vada.jpg', fallbackType: 'vada', description: 'Crisp medu vada served alongside hot sambar & coconut chutney.', steam: true },
        { id: 'sambar-vada-dip', name: 'Sambar Vada (Dip)', price: 90, image: '/images/vada.jpg', fallbackType: 'vada', description: 'Crispy vada soaked in steaming flavorful sambar until tender.', tag: 'Comfort', steam: true },
        { id: 'idli-vada', name: 'Idli Vada', price: 90, image: '/images/vada.jpg', fallbackType: 'vada', description: 'The iconic South Indian breakfast duo: soft idli & crisp vada.', tag: 'Classic Combo', steam: true }
      ]
    },
    {
      id: 'upma',
      name: 'Upma',
      subtitle: 'Roasted semolina tempered with mustard, cashews & curry leaves',
      timeWindow: { startHour: 8, endHour: 12, label: '8 AM – 12 PM' },
      steam: true,
      items: [
        { id: 'upma', name: 'Upma', price: 80, image: '/images/upma.jpg', fallbackType: 'upma', description: 'Warm, ghee-kissed rava upma served with coconut chutney.', availabilityLabel: '8 AM – 12 PM', steam: true }
      ]
    },
    {
      id: 'rice',
      name: 'Rice',
      subtitle: 'Wholesome temple-style & heritage South Indian rice specials',
      timeWindow: { startHour: 10, endHour: 22, label: '10 AM – 10 PM' },
      steam: true,
      items: [
        { id: 'tomato-rice', name: 'Tomato Rice', price: 150, image: '/images/rice.jpg', fallbackType: 'rice', description: 'Tangy, spiced tomato bath tempered with curry leaves & cashews.', availabilityLabel: '10 AM – 10 PM', steam: true },
        { id: 'lemon-rice', name: 'Lemon Rice', price: 140, image: '/images/rice.jpg', fallbackType: 'rice', description: 'Zesty Chitranna tossed with turmeric, peanuts & green chili.', availabilityLabel: '10 AM – 10 PM', steam: true },
        { id: 'bisibele-bhat', name: 'BisiBele Bhat', price: 180, image: '/images/rice.jpg', fallbackType: 'rice', description: 'Karnataka’s royal spiced lentil-rice medley topped with ghee & boondi.', tag: 'Signature', availabilityLabel: '10 AM – 10 PM', steam: true },
        { id: 'rasam-rice', name: 'Rasam Rice', price: 160, image: '/images/rice.jpg', fallbackType: 'rice', description: 'Comforting pepper-tamarind rasam folded with steamed rice & ghee.', availabilityLabel: '10 AM – 10 PM', steam: true },
        { id: 'curd-rice', name: 'Curd Rice', price: 140, image: '/images/rice.jpg', fallbackType: 'rice', description: 'Cooling, creamy yogurt rice tempered with mustard, ginger & pomegranate.', availabilityLabel: '10 AM – 10 PM', steam: false },
        { id: 'ghee-curry-leaf-rice', name: 'Ghee Curry Leaf Rice', price: 160, image: '/images/rice.jpg', fallbackType: 'rice', description: 'Aromatic rice tossed in roasted curry leaf spice & pure ghee.', availabilityLabel: '10 AM – 10 PM', steam: true }
      ]
    },
    {
      id: 'sweet',
      name: 'Sweet',
      subtitle: 'Traditional South Indian royal confections & festive desserts',
      items: [
        { id: 'pineapple-sheera', name: 'Pineapple Sheera', price: 110, image: '/images/sweet.jpg', fallbackType: 'sweet', description: 'Saffron-tinted rava kesari infused with juicy pineapple & cashews.', steam: true },
        { id: 'mysore-pak', name: 'Mysore Pak (2 pieces)', price: 80, image: '/images/sweet.jpg', fallbackType: 'sweet', description: 'Melt-in-mouth royal gram flour fudge rich with pure ghee.', tag: 'Heritage', steam: false },
        { id: 'payasam', name: 'Payasam', price: 120, image: '/images/sweet.jpg', fallbackType: 'sweet', description: 'Creamy cardamom-scented traditional South Indian sweet kheer.', steam: true }
      ]
    },
    {
      id: 'hot-beverages',
      name: 'Hot Beverages',
      subtitle: 'Freshly brewed Chikmagalur filter coffee & spiced chai in brass',
      steam: true,
      items: [
        { id: 'hot-coffee', name: 'Hot Coffee', price: 30, image: '/images/filter-coffee.jpg', fallbackType: 'filter-coffee', description: 'Smooth, comforting hot milk coffee.', steam: true },
        { id: 'filter-coffee', name: 'Filter Coffee', price: 40, image: '/images/filter-coffee.jpg', fallbackType: 'filter-coffee', description: 'Authentic frothy brass-davara South Indian degree filter kaapi.', tag: 'Must Have', steam: true },
        { id: 'masala-tea', name: 'Masala Tea', price: 20, image: '/images/filter-coffee.jpg', fallbackType: 'filter-coffee', description: 'Aromatic Indian chai brewed with crushed ginger & cardamom.', steam: true }
      ]
    },
    {
      id: 'cold-beverages',
      name: 'Cold Beverages',
      subtitle: 'Chilled refreshers to cool the palate',
      items: [
        { id: 'cold-coffee', name: 'Cold Coffee', price: 140, image: '/images/cold-coffee.jpg', fallbackType: 'cold-coffee', description: 'Creamy iced cafe cold coffee blended with rich espresso.', steam: false },
        { id: 'water-bottle', name: 'Water Bottle', price: 20, image: '/images/cold-coffee.jpg', fallbackType: 'water', description: 'Chilled packaged mineral drinking water (1 Litre).', steam: false }
      ]
    }
  ];

  function getItemMap() {
    const map = {};
    for (const cat of CATEGORIES) {
      for (const item of cat.items) {
        map[item.id] = {
          ...item,
          categoryId: cat.id,
          categoryName: cat.name,
          timeWindow: cat.timeWindow || null
        };
      }
    }
    return map;
  }

  function isCategoryAvailable(category, date) {
    if (!category || !category.timeWindow) return { available: true, label: null };
    const now = date || new Date();
    const hour = now.getHours() + now.getMinutes() / 60;
    const { startHour, endHour, label } = category.timeWindow;
    const available = hour >= startHour && hour < endHour;
    return { available, label };
  }

  return {
    ADDONS,
    SPICE_LEVELS,
    QUICK_NOTES,
    CATEGORIES,
    getItemMap,
    isCategoryAvailable
  };
}));
