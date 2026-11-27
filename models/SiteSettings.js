import mongoose from "mongoose";

const DEFAULT_CATEGORIES = [
  "Fashion",
  "Electronics",
  "Sports",
  "Jersey",
  "Bags",
  "Watches",
  "Shoes",
  "Cosmetics",
];

const DEFAULT_MALE_SUBCATEGORIES = [
  "Shirt",
  "Pant",
  "T-Shirt",
  "Panjabi",
  "Cap",
  "Polo Shirt",
  "Formal Suit",
  "Blazer",
  "Hoodies",
  "Jacket",
  "Sweatshirt",
  "Denim Jeans",
  "Cargo Pant",
  "Chinos",
  "Pajama",
  "Lungi",
  "Waistcoat",
  "Tracksuit",
  "Joggers",
  "Boxer / Innerwear",
  "Winter Coat",
  "Overcoat",
  "Windbreaker",
  "Cardigan",
  "Kurta for Men",
];

const DEFAULT_FEMALE_SUBCATEGORIES = [
  "Saree",
  "Kurti",
  "Three-Piece",
  "Hijab",
  "Abaya",
  "Maxi Dress",
  "Lehenga",
  "Gown",
  "Salwar Kameez",
  "Skirt",
  "Tops",
  "Tunics",
  "Kaftan",
  "Palazzo",
  "Leggings",
  "Jeggings",
  "Crop Top",
  "Blouse",
  "Petticoat",
  "Oversized T-Shirt for Women",
  "Cardigan for Women",
  "Shrug",
  "Poncho",
  "Nightwear / Nighty",
  "Burqa",
];

const SiteSettingsSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: "Amar Shop" },
    // ডাইনামিক কালার থিম (অ্যাডমিন চাইলে পরিবর্তন করতে পারবে)
    primaryColor: { type: String, default: "#0F172A" }, // Trust Navy Blue
    actionColor: { type: String, default: "#F97316" },  // Vibrant Orange
    bgColor: { type: String, default: "#F8FAFC" },      // Clean Background

    // ক্যাটাগরি ও সাব-ক্যাটাগরি লিস্ট
    categories: {
      type: [String],
      default: DEFAULT_CATEGORIES,
    },
    maleSubCategories: {
      type: [String],
      default: DEFAULT_MALE_SUBCATEGORIES,
    },
    femaleSubCategories: {
      type: [String],
      default: DEFAULT_FEMALE_SUBCATEGORIES,
    },
    // যেকোনো Main Category-এর একাধিক Sub-Category: { [categoryName]: ["Sub1", "Sub2"] }
    categorySubCategories: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    // হোমপেজ স্লাইডার ইমেজসমূহ
    sliders: [
      {
        imageUrl: String,
        title: String,
        subtitle: String,
      },
    ],

    // পেমেন্ট অ্যাকাউন্ট নম্বরসমূহ
    bkashNumber: { type: String, default: "01700000000" },
    nagadNumber: { type: String, default: "01700000000" },
    rocketNumber: { type: String, default: "01700000000" },

    // ডেলিভারি চার্জ
    insideDhakaCharge: { type: Number, default: 60 },
    outsideDhakaCharge: { type: Number, default: 120 },

    // হোয়াটসঅ্যাপ ও মেসেঞ্জার কন্টাক্ট
    whatsappNumber: { type: String, default: "8801700000000" },
    messengerUsername: { type: String, default: "yourpageusername" },
  },
  { timestamps: true }
);

export default mongoose.models.SiteSettings || mongoose.model("SiteSettings", SiteSettingsSchema);