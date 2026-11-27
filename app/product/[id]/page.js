"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { FaWhatsapp, FaFacebookMessenger, FaShieldAlt, FaTruck, FaStar, FaCheckCircle, FaChevronLeft, FaChevronRight, FaPlus, FaTrash } from "react-icons/fa";

export default function ProductDetails({ params }) {
  // Next.js এর সর্বশেষ ভার্সন বা Suspense এরর এড়াতে নিরাপদ হ্যান্ডেলিং
  const [productId, setProductId] = useState(null);

  const [product, setProduct] = useState(null);
  const [settings, setSettings] = useState({
    siteName: "Amar Shop",
    primaryColor: "#0F172A",
    actionColor: "#F97316",
    bgColor: "#F8FAFC",
    bkashNumber: "01700000000",
    nagadNumber: "01800000000",
    rocketNumber: "01900000000",
    insideDhakaCharge: 60,
    outsideDhakaCharge: 120,
    whatsappNumber: "8801700000000",
  });

  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState({ name: "", text: "", rating: 5 });

  // সাইজ, কালার/ডিজাইন ভ্যারিয়েন্ট ও কোয়ান্টিটি স্টেট
  const [selectedSize, setSelectedSize] = useState("M");
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [extraSelections, setExtraSelections] = useState([]);
  const [showFullDescription, setShowFullDescription] = useState(false);

  // অর্ডার ফর্ম স্টেট
  const [orderForm, setOrderForm] = useState({
    customerName: "",
    phone: "",
    address: "",
    thana: "",
    district: "Dhaka",
    deliveryArea: "inside_dhaka",
    paymentMethod: "bKash",
    senderNumber: "",
    transactionId: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  // Unwrapping params safely for Next.js App Router
  useEffect(() => {
    async function resolveParams() {
      const resolvedParams = await params;
      if (resolvedParams?.id) {
        setProductId(resolvedParams.id);
      }
    }
    resolveParams();
  }, [params]);

  useEffect(() => {
    if (productId) {
      fetchProductDetails();
      fetchComments();
      fetchSettings();
    }
  }, [productId]);

  const fetchProductDetails = async () => {
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      if (Array.isArray(data)) {
        const found = data.find((p) => p._id === productId);
        if (found) {
          setProduct(found);
          setSelectedVariantIndex(0);
          setActiveImageIndex(0);
          setExtraSelections([]);
          const cat = found.category?.trim().toLowerCase();
          if (cat === "fashion" || cat === "jersey") {
            const availableSizes = found.sizes && found.sizes.length > 0 ? found.sizes : ["S", "M", "L", "XL", "XXL"];
            setSelectedSize(availableSizes[0]);
          }
        }
      }
    } catch (err) {
      console.error("Error fetching product:", err);
    }
  };

  const fetchComments = async () => {
    try {
      const res = await fetch(`/api/comments?productId=${productId}`);
      const data = await res.json();
      if (Array.isArray(data)) setComments(data);
    } catch (err) {
      console.error("Error fetching comments:", err);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings");
      const data = await res.json();
      if (data && !data.error) setSettings(data);
    } catch (err) {
      console.error("Error fetching settings:", err);
    }
  };

  // ভ্যারিয়েন্ট ও গ্যালারি তালিকা তৈরি (সব ক্যাটাগরির জন্য অপশনাল)
  const variants = useMemo(() => {
    if (!product || !Array.isArray(product.variants)) return [];
    const fallbackImg = product.images?.[0] || "https://via.placeholder.com/400";
    return product.variants
      .map((v, idx) => ({
        colorName: (v?.colorName || "").trim() || `Option ${idx + 1}`,
        image: (v?.image || "").trim() || fallbackImg,
      }))
      .filter((v) => v.image);
  }, [product]);

  const hasVariants = variants.length > 0;
  const currentVariant = hasVariants ? variants[selectedVariantIndex] || variants[0] : null;

  const galleryItems = useMemo(() => {
    if (!product) return [];
    const fallbackImg = product.images?.[0] || "https://via.placeholder.com/400";
    if (hasVariants) {
      const items = variants.map((v, idx) => ({
        label: v.colorName,
        image: v.image,
        variantIndex: idx,
      }));
      // মূল ছবি যদি ভ্যারিয়েন্টের ছবিগুলোর ভেতরে না থাকে তবে শুরুতে যুক্ত করা
      if (product.images?.[0] && !items.some((item) => item.image === product.images[0])) {
        items.unshift({
          label: product.title,
          image: product.images[0],
          variantIndex: null,
        });
      }
      return items;
    }

    const imgs = Array.isArray(product.images) && product.images.length > 0 ? product.images : [fallbackImg];
    return imgs.map((img, idx) => ({
      label: `${product.title} ${idx + 1}`,
      image: img,
      variantIndex: null,
    }));
  }, [product, hasVariants, variants]);

  const activeMainImage =
    galleryItems[activeImageIndex]?.image ||
    currentVariant?.image ||
    product?.images?.[0] ||
    "https://via.placeholder.com/400";

  const handleSelectVariant = (idx) => {
    setSelectedVariantIndex(idx);
    const chosenVariant = variants[idx];
    if (chosenVariant) {
      const matchedGalleryIdx = galleryItems.findIndex((g) => g.image === chosenVariant.image);
      if (matchedGalleryIdx !== -1) {
        setActiveImageIndex(matchedGalleryIdx);
      }
    }
  };

  const handleSelectThumbnail = (idx) => {
    setActiveImageIndex(idx);
    const item = galleryItems[idx];
    if (item && typeof item.variantIndex === "number") {
      setSelectedVariantIndex(item.variantIndex);
    }
  };

  const handlePrevThumbnail = () => {
    if (galleryItems.length <= 1) return;
    const nextIdx = activeImageIndex === 0 ? galleryItems.length - 1 : activeImageIndex - 1;
    handleSelectThumbnail(nextIdx);
  };

  const handleNextThumbnail = () => {
    if (galleryItems.length <= 1) return;
    const nextIdx = activeImageIndex === galleryItems.length - 1 ? 0 : activeImageIndex + 1;
    handleSelectThumbnail(nextIdx);
  };

  // অতিরিক্ত কালার বা সাইজ যোগ/আপডেট/মুছে ফেলার হ্যান্ডলার
  const categoryLower = product?.category?.trim().toLowerCase();
  const showSizeSelector = categoryLower === "fashion" || categoryLower === "jersey";
  const productSizes = product?.sizes && product.sizes.length > 0 ? product.sizes : ["S", "M", "L", "XL", "XXL"];

  const handleAddExtraSelection = () => {
    const nextVariantIdx = hasVariants
      ? (selectedVariantIndex + extraSelections.length + 1) % variants.length
      : 0;
    const nextSizeIdx = showSizeSelector
      ? (productSizes.indexOf(selectedSize) + extraSelections.length + 1) % productSizes.length
      : 0;

    setExtraSelections((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        variantIndex: nextVariantIdx,
        size: showSizeSelector ? productSizes[nextSizeIdx] || selectedSize : "",
        quantity: 1,
      },
    ]);
  };

  const handleUpdateExtraSelection = (id, field, value) => {
    setExtraSelections((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
    if (field === "variantIndex" && hasVariants) {
      handleSelectVariant(Number(value));
    }
  };

  const handleRemoveExtraSelection = (id) => {
    setExtraSelections((prev) => prev.filter((item) => item.id !== id));
  };

  // মোট পরিমাণ (মূল কোয়ান্টিটি + অতিরিক্ত রো-গুলোর কোয়ান্টিটি)
  const totalQuantity = useMemo(() => {
    const primaryQty = Number(quantity) || 1;
    const extrasQty = extraSelections.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
    return primaryQty + extrasQty;
  }, [quantity, extraSelections]);

  // কমেন্ট সাবমিট
  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          userName: newComment.name,
          commentText: newComment.text,
          rating: newComment.rating,
        }),
      });
      if (res.ok) {
        setNewComment({ name: "", text: "", rating: 5 });
        fetchComments();
      } else {
        alert("কমেন্ট প্রকাশ করতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Error submitting comment:", err);
    }
  };

  // অর্ডার সাবমিট (একাধিক কালার/সাইজ, সাইজ ও কোয়ান্টিটি সহ)
  const handleOrderSubmit = async (e) => {
    e.preventDefault();

    const cat = product.category?.trim().toLowerCase();
    const isFashionOrJersey = cat === "fashion" || cat === "jersey";

    if (isFashionOrJersey && !selectedSize) {
      alert("দয়া করে প্রডাক্টের সাইজ সিলেক্ট করুন।");
      return;
    }

    setSubmitting(true);

    const finalPrice = Math.round(
      product.regularPrice - (product.regularPrice * product.discountPercentage) / 100
    );
    const deliveryCharge =
      orderForm.deliveryArea === "inside_dhaka" ? settings.insideDhakaCharge : settings.outsideDhakaCharge;

    const primaryItem = {
      productId: product._id,
      title: product.title,
      price: finalPrice,
      quantity: Number(quantity) || 1,
      size: isFashionOrJersey ? selectedSize : null,
      color: currentVariant ? currentVariant.colorName : null,
      variantImage: currentVariant ? currentVariant.image : activeMainImage,
    };

    const extraItems = extraSelections.map((extra) => {
      const chosenVar = hasVariants ? variants[extra.variantIndex] || variants[0] : null;
      return {
        productId: product._id,
        title: product.title,
        price: finalPrice,
        quantity: Number(extra.quantity) || 1,
        size: isFashionOrJersey ? extra.size || selectedSize : null,
        color: chosenVar ? chosenVar.colorName : null,
        variantImage: chosenVar ? chosenVar.image : activeMainImage,
      };
    });

    const orderPayload = {
      items: [primaryItem, ...extraItems],
      productTotal: finalPrice * totalQuantity,
      deliveryCharge,
      totalAmount: finalPrice * totalQuantity + deliveryCharge,
      customerName: orderForm.customerName,
      phone: orderForm.phone,
      address: orderForm.address,
      thana: orderForm.thana,
      district: orderForm.district,
      deliveryArea: orderForm.deliveryArea,
      paymentMethod: orderForm.paymentMethod,
      senderNumber: orderForm.senderNumber,
      transactionId: orderForm.transactionId,
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();
      if (res.ok) {
        setOrderSuccess(true);
      } else {
        alert(data.error || "অর্ডার করতে সমস্যা হয়েছে। দয়া করে আবার চেষ্টা করুন।");
      }
    } catch (err) {
      console.error("Order submit error:", err);
      alert("সার্ভার কানেকশনে সমস্যা হয়েছে।");
    }
    setSubmitting(false);
  };

  if (!product) {
    return <div className="text-center py-24 text-slate-500 font-medium">লোড হচ্ছে...</div>;
  }

  const finalPrice = Math.round(
    product.regularPrice - (product.regularPrice * product.discountPercentage) / 100
  );
  const activeDeliveryCharge =
    orderForm.deliveryArea === "inside_dhaka" ? settings.insideDhakaCharge : settings.outsideDhakaCharge;

  return (
    <div style={{ backgroundColor: settings.bgColor }} className="min-h-screen text-slate-800 pb-16 sm:pb-20">
      {/* Navbar Header */}
      <header className="bg-white/95 backdrop-blur-xs shadow-xs border-b border-slate-100 sticky top-0 z-20">
        <nav className="px-3.5 sm:px-6 py-3 flex justify-between items-center gap-2 max-w-7xl mx-auto">
          <Link
            href="/"
            className="text-base sm:text-xl font-black tracking-tight truncate"
            style={{ color: settings.primaryColor }}
          >
            {settings.siteName}
          </Link>
          <Link
            href="/"
            className="text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 px-3 py-1.5 rounded-lg transition shrink-0"
          >
            ← হোমপেজে ফিরে যান
          </Link>
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
        {/* Product Image & Info */}
        <div className="lg:col-span-6 space-y-4 sm:space-y-6 min-w-0">
          <div className="bg-white rounded-2xl overflow-hidden shadow-xs border border-slate-200/70 p-2.5 sm:p-4 space-y-3">
            <img
              src={activeMainImage}
              alt={currentVariant ? `${product.title} - ${currentVariant.colorName}` : product.title}
              className="w-full h-64 sm:h-96 object-cover object-top rounded-xl transition-all duration-200"
            />

            {/* ================= THUMBNAIL GALLERY (< [ছবি] [ছবি] >) ================= */}
            {galleryItems.length > 1 && (
              <div className="flex items-center gap-1.5 sm:gap-2 pt-1">
                <button
                  type="button"
                  onClick={handlePrevThumbnail}
                  aria-label="Previous image"
                  className="w-8 h-12 sm:w-9 sm:h-14 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 transition cursor-pointer"
                >
                  <FaChevronLeft className="text-xs" />
                </button>

                <div className="flex gap-2 overflow-x-auto py-0.5 flex-1">
                  {galleryItems.map((item, idx) => {
                    const isActive = activeImageIndex === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectThumbnail(idx)}
                        style={{
                          borderColor: isActive ? settings.actionColor : "#e2e8f0",
                        }}
                        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden border-2 shrink-0 transition cursor-pointer ${
                          isActive ? "ring-2 ring-orange-200" : "opacity-80 hover:opacity-100"
                        }`}
                        title={item.label}
                      >
                        <img
                          src={item.image}
                          alt={item.label}
                          className="w-full h-full object-cover object-top"
                        />
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleNextThumbnail}
                  aria-label="Next image"
                  className="w-8 h-12 sm:w-9 sm:h-14 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 transition cursor-pointer"
                >
                  <FaChevronRight className="text-xs" />
                </button>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-xs border border-slate-200/70 space-y-3.5 sm:space-y-4">
            <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug">
              {product.title}
            </h1>
            <div className="flex flex-wrap items-baseline gap-2.5 sm:gap-3">
              <span className="text-xl sm:text-2xl font-black text-slate-900">৳{finalPrice}</span>
              {product.discountPercentage > 0 && (
                <>
                  <span className="line-through text-xs sm:text-sm text-slate-400 font-medium">
                    ৳{product.regularPrice}
                  </span>
                  <span className="text-[11px] font-bold bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded-md">
                    -{product.discountPercentage}% OFF
                  </span>
                </>
              )}
            </div>

            {/* ================= COLOR / DESIGN FAMILY SELECTOR (সব ক্যাটাগরির জন্য ভ্যারিয়েন্ট থাকলে) ================= */}
            {hasVariants && (
              <div className="space-y-2 pt-3 border-t border-slate-100">
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className="text-slate-500 uppercase tracking-wide">Color / Design:</span>
                  <span className="text-slate-900 font-extrabold">{currentVariant?.colorName}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {variants.map((variant, idx) => {
                    const isSelected = selectedVariantIndex === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectVariant(idx)}
                        style={{
                          borderColor: isSelected ? settings.actionColor : "#cbd5e1",
                        }}
                        className={`group flex items-center gap-1.5 p-1 pr-2.5 rounded-xl border-2 transition cursor-pointer ${
                          isSelected
                            ? "bg-orange-50/70 shadow-2xs ring-2 ring-orange-200"
                            : "bg-white hover:bg-slate-50"
                        }`}
                        title={variant.colorName}
                      >
                        <img
                          src={variant.image}
                          alt={variant.colorName}
                          className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg object-cover object-top border border-slate-200 shrink-0"
                        />
                        <span
                          className={`text-xs font-bold ${
                            isSelected ? "text-slate-900" : "text-slate-700"
                          }`}
                        >
                          {variant.colorName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ================= SIZE SELECTOR (শুধুমাত্র Fashion & Jersey এর জন্য) ================= */}
            {showSizeSelector && (
              <div className="space-y-2 pt-3 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                  সাইজ নির্বাচন করুন (Size): <span className="text-orange-600 font-extrabold">{selectedSize}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {productSizes.map((sz, idx) => {
                    const isSelected = selectedSize === sz;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        style={{
                          borderColor: isSelected ? settings.actionColor : "#cbd5e1",
                          backgroundColor: isSelected ? settings.actionColor : "#ffffff",
                          color: isSelected ? "#ffffff" : "#334155",
                        }}
                        className="px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-bold border-2 transition shadow-2xs cursor-pointer hover:scale-105 active:scale-95"
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ================= QUANTITY COUNTER (সকল পণ্যের জন্য) ================= */}
            <div className="space-y-2 pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                  পরিমাণ (QUANTITY):
                </label>
                {extraSelections.length > 0 && (
                  <span className="text-[11px] font-bold text-orange-700 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-md">
                    মোট: {totalQuantity} পিস 
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setQuantity((prev) => (prev > 1 ? prev - 1 : 1))}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 font-black text-lg flex items-center justify-center transition cursor-pointer shadow-2xs"
                  >
                    -
                  </button>
                  <span className="text-sm sm:text-base font-black px-3.5 sm:px-4 py-1.5 sm:py-2 bg-slate-50 border border-slate-200 rounded-xl min-w-[46px] sm:min-w-[50px] text-center shadow-inner">
                    {totalQuantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((prev) => prev + 1)}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 font-black text-lg flex items-center justify-center transition cursor-pointer shadow-2xs"
                  >
                    +
                  </button>
                </div>

                {(hasVariants || showSizeSelector) && (
                  <button
                    type="button"
                    onClick={handleAddExtraSelection}
                    className="text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 px-3 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <FaPlus className="text-[10px] text-orange-600" />
                    আরেকটি {hasVariants && showSizeSelector ? "কালার বা সাইজ" : hasVariants ? "কালার" : "সাইজ"} যোগ করুন
                  </button>
                )}
              </div>

              {/* ================= অতিরিক্ত কালার বা সাইজ রো-সমূহ ================= */}
              {extraSelections.length > 0 && (
                <div className="space-y-2 pt-2">
                  {extraSelections.map((extra, idx) => {
                    const extraVar = hasVariants ? variants[extra.variantIndex] || variants[0] : null;
                    return (
                      <div
                        key={extra.id}
                        className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <span className="text-[11px] font-bold text-slate-400">#{idx + 2}</span>

                          {hasVariants && (
                            <select
                              value={extra.variantIndex}
                              onChange={(e) =>
                                handleUpdateExtraSelection(extra.id, "variantIndex", Number(e.target.value))
                              }
                              className="border border-slate-200 bg-white rounded-lg px-2 py-1 text-xs font-bold text-slate-800 cursor-pointer"
                            >
                              {variants.map((v, vIdx) => (
                                <option key={vIdx} value={vIdx}>
                                  {v.colorName}
                                </option>
                              ))}
                            </select>
                          )}

                          {showSizeSelector && (
                            <select
                              value={extra.size}
                              onChange={(e) => handleUpdateExtraSelection(extra.id, "size", e.target.value)}
                              className="border border-slate-200 bg-white rounded-lg px-2 py-1 text-xs font-bold text-slate-800 cursor-pointer"
                            >
                              {productSizes.map((sz, sIdx) => (
                                <option key={sIdx} value={sz}>
                                  Size: {sz}
                                </option>
                              ))}
                            </select>
                          )}

                          {extraVar && (
                            <img
                              src={extraVar.image}
                              alt={extraVar.colorName}
                              className="w-7 h-7 rounded-md object-cover object-top border border-slate-200 hidden sm:block"
                            />
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateExtraSelection(
                                extra.id,
                                "quantity",
                                extra.quantity > 1 ? extra.quantity - 1 : 1
                              )
                            }
                            className="w-7 h-7 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-sm flex items-center justify-center cursor-pointer"
                          >
                            -
                          </button>
                          <span className="text-xs font-black px-2 py-1 bg-white border border-slate-200 rounded-lg min-w-[30px] text-center">
                            {extra.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateExtraSelection(extra.id, "quantity", (extra.quantity || 1) + 1)
                            }
                            className="w-7 h-7 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-sm flex items-center justify-center cursor-pointer"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveExtraSelection(extra.id)}
                            aria-label="Remove item"
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition cursor-pointer ml-0.5"
                          >
                            <FaTrash className="text-xs" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          {/* ================= PRODUCT DESCRIPTION (মোবাইল ও ল্যাপটপ উভয় স্ক্রিনেই Read More / Show Less) ================= */}
            {product.description && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <span className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                  পণ্যের বিবরণ (Description)
                </span>

                <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-3 sm:p-3.5 space-y-2">
                  <p
                    className={`text-slate-600 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                      showFullDescription ? "" : "line-clamp-5"
                    }`}
                  >
                    {product.description}
                  </p>

                  <div className="pt-1 border-t border-slate-200/60 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowFullDescription((prev) => !prev)}
                      className="text-[11px] sm:text-xs font-bold text-orange-600 hover:text-orange-700 transition cursor-pointer"
                    >
                      {showFullDescription ? "সংক্ষিপ্ত করুন ↑" : "বিস্তারিত দেখুন ↓"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Order & Payment Form */}
        <div className="lg:col-span-6 bg-white rounded-2xl p-4 sm:p-6 shadow-xs border border-slate-200/70 space-y-5 sm:space-y-6 min-w-0">
          {orderSuccess ? (
            <div className="text-center py-10 sm:py-12 px-2 space-y-4">
              <FaCheckCircle className="text-green-500 text-5xl sm:text-6xl mx-auto" />
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">অর্ডার সফলভাবে গৃহীত হয়েছে!</h2>
              <p className="text-slate-600 text-xs sm:text-sm max-w-md mx-auto leading-relaxed">
                আপনার ট্রানজেকশন আইডি যাচাই করে শীঘ্রই পণ্যটি কুরিয়ারে পাঠিয়ে দেওয়া হবে। ধন্যবাদ!
              </p>
              <Link
                href="/"
                style={{ backgroundColor: settings.primaryColor }}
                className="inline-block text-white text-xs sm:text-sm font-bold px-6 py-2.5 rounded-xl shadow-xs hover:opacity-95 transition"
              >
                আরো কেনাকাটা করুন
              </Link>
            </div>
          ) : (
            <form onSubmit={handleOrderSubmit} className="space-y-3.5 sm:space-y-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 border-b border-slate-100 pb-2.5">
                🛒 পণ্য অর্ডার করুন (Cash on Delivery)
              </h2>

              {/* সিলেক্ট করা কালার, সাইজ ও কোয়ান্টিটি সামারি */}
              {extraSelections.length === 0 ? (
                (currentVariant || showSizeSelector) && (
                  <div className="bg-orange-50 border border-orange-200 px-3 py-2 rounded-xl text-[11px] sm:text-xs font-bold text-orange-800 flex flex-wrap justify-between items-center gap-2">
                    <div className="flex flex-wrap items-center gap-3">
                      {currentVariant && (
                        <span>
                          কালার/ডিজাইন: <strong className="text-slate-900">{currentVariant.colorName}</strong>
                        </span>
                      )}
                      {showSizeSelector && (
                        <span>
                          সাইজ: <strong className="text-slate-900">{selectedSize}</strong>
                        </span>
                      )}
                    </div>
                    <span>
                      পরিমাণ: <strong className="text-slate-900">{totalQuantity} পিস</strong>
                    </span>
                  </div>
                )
              ) : (
                <div className="bg-orange-50/90 border border-orange-200 p-3 rounded-xl space-y-1.5 text-[11px] sm:text-xs">
                  <div className="flex justify-between items-center font-bold text-orange-900">
                    <span>নির্বাচিত আইটেমসমূহ:</span>
                    <span>মোট: {totalQuantity} পিস</span>
                  </div>
                  <div className="space-y-1 text-slate-800">
                    <div className="flex justify-between">
                      <span>
                        • {currentVariant ? `${currentVariant.colorName}` : "Default"}
                        {showSizeSelector ? ` (${selectedSize})` : ""}
                      </span>
                      <span className="font-bold">x{quantity}</span>
                    </div>
                    {extraSelections.map((extra) => {
                      const extraVar = hasVariants ? variants[extra.variantIndex] || variants[0] : null;
                      return (
                        <div key={extra.id} className="flex justify-between">
                          <span>
                            • {extraVar ? `${extraVar.colorName}` : "Default"}
                            {showSizeSelector ? ` (${extra.size})` : ""}
                          </span>
                          <span className="font-bold">x{extra.quantity}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">আপনার নাম *</label>
                  <input
                    type="text"
                    required
                    placeholder="আপনার নাম"
                    value={orderForm.customerName}
                    onChange={(e) => setOrderForm({ ...orderForm, customerName: e.target.value })}
                    className="w-full border border-slate-200 focus:border-slate-400 focus:outline-none p-2.5 rounded-xl text-xs sm:text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">মোবাইল নম্বর *</label>
                  <input
                    type="text"
                    required
                    placeholder="017XXXXXXXX"
                    value={orderForm.phone}
                    onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })}
                    className="w-full border border-slate-200 focus:border-slate-400 focus:outline-none p-2.5 rounded-xl text-xs sm:text-sm bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  পূর্ণ ঠিকানা (রোড, বাসা/মহল্লা) *
                </label>
                <textarea
                  required
                  rows="2"
                  placeholder="বাসার নম্বর, রোড, এলাকা..."
                  value={orderForm.address}
                  onChange={(e) => setOrderForm({ ...orderForm, address: e.target.value })}
                  className="w-full border border-slate-200 focus:border-slate-400 focus:outline-none p-2.5 rounded-xl text-xs sm:text-sm bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">থানা / উপজেলা *</label>
                  <input
                    type="text"
                    required
                    placeholder="থানা"
                    value={orderForm.thana}
                    onChange={(e) => setOrderForm({ ...orderForm, thana: e.target.value })}
                    className="w-full border border-slate-200 focus:border-slate-400 focus:outline-none p-2.5 rounded-xl text-xs sm:text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">জেলা *</label>
                  <select
                    value={orderForm.district}
                    onChange={(e) => setOrderForm({ ...orderForm, district: e.target.value })}
                    className="w-full border border-slate-200 focus:border-slate-400 focus:outline-none p-2.5 rounded-xl text-xs sm:text-sm bg-white"
                  >
                    <option value="Dhaka">ঢাকা (Dhaka)</option>
                    <option value="Barguna">বরগুনা (Barguna)</option>
                    <option value="Chittagong">চট্টগ্রাম (Chittagong)</option>
                    <option value="Sylhet">সিলেট (Sylhet)</option>
                    <option value="Rajshahi">রাজশাহী (Rajshahi)</option>
                    <option value="Khulna">খুলনা (Khulna)</option>
                    <option value="Barisal">বরিশাল (Barisal)</option>
                    <option value="Other">অন্যান্য জেলা</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ডেলিভারি এলাকা নির্বাচন করুন *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setOrderForm({ ...orderForm, deliveryArea: "inside_dhaka" })}
                    className={`p-2.5 border rounded-xl text-xs sm:text-sm font-semibold cursor-pointer transition text-center ${
                      orderForm.deliveryArea === "inside_dhaka"
                        ? "border-slate-900 bg-slate-900 text-white shadow-2xs"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    ঢাকার ভিতরে (৳{settings.insideDhakaCharge})
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderForm({ ...orderForm, deliveryArea: "outside_dhaka" })}
                    className={`p-2.5 border rounded-xl text-xs sm:text-sm font-semibold cursor-pointer transition text-center ${
                      orderForm.deliveryArea === "outside_dhaka"
                        ? "border-slate-900 bg-slate-900 text-white shadow-2xs"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    ঢাকার বাইরে (৳{settings.outsideDhakaCharge})
                  </button>
                </div>
              </div>

              {/* Payment Box */}
              <div className="bg-amber-50/90 border border-amber-200 p-3.5 sm:p-4 rounded-xl space-y-3">
                <h3 className="font-bold text-xs sm:text-sm text-amber-900 leading-snug">
                  ⚠️ অগ্রিম ডেলিভারি চার্জ (৳{activeDeliveryCharge}) পেমেন্ট নির্দেশিকা:
                </h3>
                <p className="text-[11px] sm:text-xs text-amber-800 leading-relaxed break-words">
                  কুরিয়ার নিশ্চিত করতে অগ্রিম ডেলিভারি চার্জ বিকাশ/নগদ/রকেট পার্সোনাল নম্বরে সেন্ড মানি করুন:
                  <br />
                  <strong className="font-mono text-pink-700">
                    bKash: {settings.bkashNumber} | Nagad: {settings.nagadNumber}
                  </strong>
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={orderForm.paymentMethod}
                    onChange={(e) => setOrderForm({ ...orderForm, paymentMethod: e.target.value })}
                    className="border border-amber-200 focus:border-amber-400 focus:outline-none p-2 rounded-lg text-xs bg-white"
                  >
                    <option value="bKash">bKash</option>
                    <option value="Nagad">Nagad</option>
                    <option value="Rocket">Rocket</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="যে নম্বর থেকে টাকা পাঠিয়েছেন"
                    value={orderForm.senderNumber}
                    onChange={(e) => setOrderForm({ ...orderForm, senderNumber: e.target.value })}
                    className="border border-amber-200 focus:border-amber-400 focus:outline-none p-2 rounded-lg text-xs bg-white"
                  />
                  <input
                    type="text"
                    required
                    placeholder="TrxID (যেমন: 9N7A...)"
                    value={orderForm.transactionId}
                    onChange={(e) => setOrderForm({ ...orderForm, transactionId: e.target.value })}
                    className="border border-amber-200 focus:border-amber-400 focus:outline-none p-2 rounded-lg text-xs uppercase font-mono bg-white"
                  />
                </div>
              </div>

              {/* Price Summary */}
              <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs sm:text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">পণ্যের মূল্য ({totalQuantity} পিস):</span>
                  <span className="font-bold text-slate-900">৳{finalPrice * totalQuantity}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">ডেলিভারি চার্জ (অগ্রিম প্রদানকৃত):</span>
                  <span className="font-bold text-slate-900">৳{activeDeliveryCharge}</span>
                </div>
                <div className="flex justify-between gap-2 text-sm sm:text-base font-extrabold border-t border-slate-100 pt-2 text-slate-900">
                  <span>ক্যাশ অন ডেলিভারি (বাকি মূল্য):</span>
                  <span className="text-emerald-700">৳{finalPrice * totalQuantity}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                style={{ backgroundColor: settings.actionColor }}
                className="w-full text-white text-xs sm:text-sm font-bold py-3 rounded-xl shadow-sm hover:opacity-95 active:scale-[0.99] transition cursor-pointer disabled:opacity-60"
              >
                {submitting ? "অর্ডার সাবমিট হচ্ছে..." : "অর্ডার কনফার্ম করুন (Confirm Order)"}
              </button>
            </form>
          )}
        </div>
      </main>

      {/* Public Comment / Review Section */}
      <section className="max-w-6xl mx-auto px-3.5 sm:px-6 mt-8 sm:mt-12">
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-xs border border-slate-200/70 space-y-5 sm:space-y-6">
          <h2 className="text-base sm:text-xl font-bold text-slate-900">
            💬 গ্রাহকদের প্রশ্ন ও রিভিউ ({comments.length})
          </h2>

          {/* Comment Form */}
          <form
            onSubmit={handleCommentSubmit}
            className="space-y-3 bg-slate-50 p-3.5 sm:p-4 rounded-xl border border-slate-200/70"
          >
            <h3 className="text-xs sm:text-sm font-bold text-slate-800">আপনার মতামত বা প্রশ্ন লিখুন:</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="আপনার নাম"
                value={newComment.name}
                onChange={(e) => setNewComment({ ...newComment, name: e.target.value })}
                className="border border-slate-200 focus:border-slate-400 focus:outline-none p-2.5 rounded-xl text-xs sm:text-sm bg-white"
              />
              <select
                value={newComment.rating}
                onChange={(e) => setNewComment({ ...newComment, rating: Number(e.target.value) })}
                className="border border-slate-200 focus:border-slate-400 focus:outline-none p-2.5 rounded-xl text-xs sm:text-sm bg-white"
              >
                <option value="5">⭐⭐⭐⭐⭐ (৫ স্টার)</option>
                <option value="4">⭐⭐⭐⭐ (৪ স্টার)</option>
                <option value="3">⭐⭐⭐ (৩ স্টার)</option>
                <option value="2">⭐⭐ (২ স্টার)</option>
                <option value="1">⭐ (১ স্টার)</option>
              </select>
            </div>
            <textarea
              required
              rows="2"
              placeholder="পণ্যটি সম্পর্কে কিছু বলুন..."
              value={newComment.text}
              onChange={(e) => setNewComment({ ...newComment, text: e.target.value })}
              className="w-full border border-slate-200 focus:border-slate-400 focus:outline-none p-2.5 rounded-xl text-xs sm:text-sm bg-white"
            />
            <button
              type="submit"
              style={{ backgroundColor: settings.primaryColor }}
              className="text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:opacity-90 active:scale-95 transition cursor-pointer"
            >
              কমেন্ট প্রকাশ করুন
            </button>
          </form>

          {/* Comments List */}
          <div className="space-y-3.5 sm:space-y-4">
            {comments.length === 0 ? (
              <p className="text-xs sm:text-sm text-slate-500">
                এখনো কোনো কমেন্ট বা রিভিউ নেই। প্রথম কমেন্টটি আপনি করুন!
              </p>
            ) : (
              comments.map((cmt) => (
                <div key={cmt._id} className="border-b border-slate-100 last:border-b-0 pb-3.5 sm:pb-4 space-y-1">
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-bold text-xs sm:text-sm text-slate-900">
                      {cmt.userName || cmt.name}
                    </span>
                    <span className="text-xs text-amber-500 font-bold shrink-0">
                      {"★".repeat(cmt.rating || 5)}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {cmt.commentText || cmt.text}
                  </p>
                  <span className="block text-[10px] text-slate-400">
                    {cmt.createdAt ? new Date(cmt.createdAt).toLocaleDateString("bn-BD") : ""}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}