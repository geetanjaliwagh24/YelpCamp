if(process.env.NODE_ENV !== "production"){
    require('dotenv').config();
}

const mongoose = require('mongoose');
const worldCities = require('./worldCities');
const {places, descriptors} = require('./seedHelpers');
const Campground = require('../models/campground');

// Use live Atlas DB from .env, fallback to local
const dbUrl = process.env.DB_URL || 'mongodb://localhost:27017/yelp-camp';
mongoose.connect(dbUrl, {});

const db = mongoose.connection;
db.on("error", console.error.bind(console, " connection error:"));
db.once("open", () => {
    console.log("Database connected to:", dbUrl.includes('localhost') ? 'LOCAL' : 'ATLAS');
});

const sample = array => array[Math.floor(Math.random() * array.length)];

// 30 varied nature/camping Unsplash images
const campingImages = [
    { url: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800', filename: 'unsplash/camping1' },
    { url: 'https://images.unsplash.com/photo-1537225228614-56cc3556d7ed?w=800', filename: 'unsplash/camping2' },
    { url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800', filename: 'unsplash/camping3' },
    { url: 'https://images.unsplash.com/photo-1487730116645-74489c55374b?w=800', filename: 'unsplash/camping4' },
    { url: 'https://images.unsplash.com/photo-1533873984035-25970ab07461?w=800', filename: 'unsplash/camping5' },
    { url: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800', filename: 'unsplash/mountain1' },
    { url: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800', filename: 'unsplash/nature1' },
    { url: 'https://images.unsplash.com/photo-1455914493706-06d0ba5e6c63?w=800', filename: 'unsplash/forest1' },
    { url: 'https://images.unsplash.com/photo-1516912481808-3406841bd33c?w=800', filename: 'unsplash/snow1' },
    { url: 'https://images.unsplash.com/photo-1541794285-de2bdeafb9af?w=800', filename: 'unsplash/desert1' },
    { url: 'https://images.unsplash.com/photo-1510672981848-a1c4f1cb5ccf?w=800', filename: 'unsplash/lake1' },
    { url: 'https://images.unsplash.com/photo-1445308394109-4ec2920981b1?w=800', filename: 'unsplash/tent1' },
    { url: 'https://images.unsplash.com/photo-1496080174650-637e3f22fa03?w=800', filename: 'unsplash/sunset1' },
    { url: 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?w=800', filename: 'unsplash/mountain2' },
    { url: 'https://images.unsplash.com/photo-1508193638397-1c4234db14d8?w=800', filename: 'unsplash/forest2' },
    { url: 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?w=800', filename: 'unsplash/beach1' },
    { url: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?w=800', filename: 'unsplash/desert2' },
    { url: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=800', filename: 'unsplash/river1' },
    { url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800', filename: 'unsplash/forest3' },
    { url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800', filename: 'unsplash/mountain3' },
    { url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', filename: 'unsplash/mountain4' },
    { url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800', filename: 'unsplash/jungle1' },
    { url: 'https://images.unsplash.com/photo-1497436072909-60f360e1d4b1?w=800', filename: 'unsplash/valley1' },
    { url: 'https://images.unsplash.com/photo-1511884642898-4c92249e20b6?w=800', filename: 'unsplash/mountain5' },
    { url: 'https://images.unsplash.com/photo-1434394354979-a235cd36269d?w=800', filename: 'unsplash/mountain6' },
    { url: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800', filename: 'unsplash/road1' },
    { url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800', filename: 'unsplash/waterfall1' },
    { url: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800', filename: 'unsplash/night1' },
    { url: 'https://images.unsplash.com/photo-1532274402911-5a369e4c4bb5?w=800', filename: 'unsplash/lake2' },
    { url: 'https://images.unsplash.com/photo-1445262102387-5fbb30a5e59d?w=800', filename: 'unsplash/camping7' },
];

const descriptions = [
    'A breathtaking campsite nestled in pristine nature, offering an unforgettable escape from city life.',
    'Experience the wild beauty of this remote campground with stunning views and peaceful surroundings.',
    'Perfect for adventurers seeking solitude. Wake up to fresh air and incredible natural scenery.',
    'A hidden gem beloved by hikers and nature lovers. Stunning landscapes await at every turn.',
    'Camp under the stars at this magnificent site. Ideal for families, couples and solo explorers.',
    'One of the most scenic campgrounds in the region. Crystal clear water and pristine wilderness.',
    'Immerse yourself in nature at this spectacular campsite. Activities include hiking, fishing and wildlife spotting.',
    'A truly magical setting with diverse wildlife and dramatic landscapes that will take your breath away.',
    'This remarkable campground offers world-class outdoor experiences in a stunning natural setting.',
    'Set amidst dramatic scenery, this campground provides the perfect base for exploration and adventure.',
];

const seedDB = async () => {
    await Campground.deleteMany({});
    console.log('Cleared all campgrounds. Seeding 1000 new ones across the world...');

    for(let i = 0; i < 1000; i++){
        const city = worldCities[Math.floor(Math.random() * worldCities.length)];
        const price = Math.floor(Math.random() * 30) + 5;

        // Pick 2 different images for each campground
        const img1 = campingImages[i % campingImages.length];
        const img2 = campingImages[(i + 7) % campingImages.length];

        const camp = new Campground({
            author: '68c6e1aa38a2bf94afa4488e', // 'geet' user on Atlas
            location: `${city.city}, ${city.country}`,
            title: `${sample(descriptors)} ${sample(places)}`,
            description: descriptions[i % descriptions.length],
            price,
            geometry: {
                type: "Point",
                coordinates: [city.longitude, city.latitude]
            },
            images: [
                { url: img1.url, filename: img1.filename },
                { url: img2.url, filename: img2.filename }
            ]
        });
        await camp.save();
        if ((i + 1) % 100 === 0) console.log(`  ...${i + 1}/1000 campgrounds seeded`);
    }
    console.log('Done! 1000 campgrounds seeded across 6 continents.');
}

seedDB().then(() => {
    mongoose.connection.close();
    console.log('Connection closed.');
})