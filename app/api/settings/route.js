import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import SiteSettings from "@/models/SiteSettings";

export const dynamic = "force-dynamic";

const normalizeStringList = (list) => {
  if (!Array.isArray(list)) return undefined;
  const seen = new Set();
  const cleaned = [];
  for (const item of list) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      cleaned.push(trimmed);
    }
  }
  return cleaned;
};

const normalizeCategorySubMap = (rawMap) => {
  if (!rawMap || typeof rawMap !== "object" || Array.isArray(rawMap)) return undefined;
  const result = {};
  for (const [catKey, subList] of Object.entries(rawMap)) {
    const cleanCat = typeof catKey === "string" ? catKey.trim() : "";
    if (!cleanCat) continue;
    const cleanedSubs = normalizeStringList(subList);
    result[cleanCat] = cleanedSubs || [];
  }
  return result;
};

// সেটিংস ডাটা আনার জন্য (GET)
export async function GET() {
  try {
    await connectDB();
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = await SiteSettings.create({});
    }
    return NextResponse.json(settings, { status: 200 });
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

// অ্যাডমিন থেকে সেটিংস আপডেট করার জন্য (PUT)
export async function PUT(req) {
  try {
    await connectDB();
    const data = await req.json();

    const { _id, __v, createdAt, updatedAt, ...restData } = data || {};

    const normalizedCategories = normalizeStringList(restData?.categories);
    const normalizedMaleSub = normalizeStringList(restData?.maleSubCategories);
    const normalizedFemaleSub = normalizeStringList(restData?.femaleSubCategories);
    const normalizedCategorySubMap = normalizeCategorySubMap(restData?.categorySubCategories);

    const payload = {
      ...restData,
      ...(normalizedCategories !== undefined ? { categories: normalizedCategories } : {}),
      ...(normalizedMaleSub !== undefined ? { maleSubCategories: normalizedMaleSub } : {}),
      ...(normalizedFemaleSub !== undefined ? { femaleSubCategories: normalizedFemaleSub } : {}),
      ...(normalizedCategorySubMap !== undefined ? { categorySubCategories: normalizedCategorySubMap } : {}),
    };

    let settings = await SiteSettings.findOne();

    if (!settings) {
      settings = await SiteSettings.create(payload);
    } else {
      settings.set(payload);
      settings.markModified("categories");
      settings.markModified("maleSubCategories");
      settings.markModified("femaleSubCategories");
      settings.markModified("categorySubCategories");
      settings.markModified("sliders");
      await settings.save();
    }

    return NextResponse.json(settings, { status: 200 });
  } catch (error) {
    console.error("PUT /api/settings error:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}