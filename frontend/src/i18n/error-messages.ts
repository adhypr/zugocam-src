import { useBahasaStore } from "./language.store";
import { terjemahkanTeks } from "./translate";

const PESAN_DEFAULT_ID = "Terjadi kesalahan saat menghubungi server.";
const PESAN_DEFAULT_EN = "An error occurred while contacting the server.";

const PESAN_ERROR_CODE_EN: Readonly<Record<string, string>> = {
  // Autentikasi, sesi, akun, dan alamat.
  AUTHENTICATION_REQUIRED: "Please sign in to access this service.",
  INVALID_SESSION:
    "Your session is invalid or has expired. Please sign in again.",
  FORBIDDEN: "You do not have permission to perform this action.",
  INVALID_CREDENTIALS: "Invalid email or password.",
  EMAIL_ALREADY_REGISTERED: "This email is already registered.",
  USER_PHONE_ALREADY_USED:
    "This phone number is already used by another account.",
  USER_NOT_FOUND: "User account was not found.",
  INVALID_CURRENT_PASSWORD: "Current password does not match.",
  ADDRESS_NOT_FOUND: "Address was not found.",

  // Keranjang, wishlist, dan perbandingan produk.
  CART_INSUFFICIENT_STOCK: "Requested quantity exceeds available stock.",
  CART_ITEM_CONCURRENT_UPDATE:
    "Your cart item changed while updating. Please try again.",
  CART_ITEM_NOT_FOUND: "Product was not found in your cart.",
  CART_NOT_FOUND: "Shopping cart is not available yet.",
  CART_PRODUCT_CATEGORY_UNAVAILABLE:
    "This product category is no longer active.",
  CART_PRODUCT_OUT_OF_STOCK: "This product is currently out of stock.",
  CART_PRODUCT_UNAVAILABLE: "This product is no longer available.",
  CART_QUANTITY_INVALID: "Product quantity is outside the allowed range.",
  WISHLIST_ITEM_NOT_FOUND: "Product was not found in your wishlist.",
  WISHLIST_NOT_FOUND: "Wishlist is not available yet.",
  WISHLIST_PRODUCT_CATEGORY_UNAVAILABLE:
    "This product category is no longer active.",
  WISHLIST_PRODUCT_UNAVAILABLE: "This product is no longer available.",
  COMPARISON_PRODUCTS_NOT_FOUND:
    "One or more products were not found or are unavailable.",
  COMPARISON_PRODUCT_NOT_FOUND: "Product was not found.",

  // Katalog, FAQ, artikel, dan newsletter.
  CATEGORY_NOT_FOUND: "Product category was not found or is inactive.",
  PRODUCT_NOT_FOUND: "Product was not found or is no longer available.",
  PRODUCT_ALREADY_INACTIVE: "Product is already inactive.",
  FAQ_NOT_FOUND: "FAQ was not found or has not been published yet.",
  FAQ_ID_INVALID: "Invalid FAQ ID.",
  NEWSLETTER_CONSENT_REQUIRED: "Newsletter subscription consent is required.",

  // Checkout, promo, dan pesanan.
  CHECKOUT_ADDRESS_CHANGED:
    "Your shipping address changed during checkout. Please review shipping rates again.",
  CHECKOUT_ADDRESS_NOT_FOUND:
    "Shipping address was not found or does not belong to this account.",
  CHECKOUT_CART_CHANGED: "Your cart is now empty.",
  CHECKOUT_CART_EMPTY: "Your cart is still empty.",
  CHECKOUT_COD_NOT_SUPPORTED:
    "The selected courier or service does not support Cash on Delivery (COD).",
  CHECKOUT_INSUFFICIENT_STOCK: "Stock is insufficient for one or more items.",
  CHECKOUT_PRODUCT_UNAVAILABLE: "One or more products are no longer available.",
  CHECKOUT_PRODUCT_VALUE_INVALID:
    "Product price is invalid for shipping calculation.",
  CHECKOUT_PRODUCT_WEIGHT_MISSING:
    "Product weight is not configured yet for shipping calculation.",
  CHECKOUT_QRIS_NOT_CONFIGURED:
    "QRIS payment is currently unavailable. Please choose another method.",
  CHECKOUT_QUERY_INVALID: "Invalid checkout summary parameters.",
  CHECKOUT_SHIPPING_COST_INVALID: "Invalid shipping rate returned by provider.",
  CHECKOUT_SHIPPING_RATE_UNAVAILABLE:
    "The selected shipping service is no longer available. Please refresh shipping rates.",
  CHECKOUT_SHIPPING_VALIDATION_ERROR: "Invalid shipping rate request data.",
  CHECKOUT_TOTAL_INVALID: "Order total is outside the allowed payment range.",
  CHECKOUT_VALIDATION_ERROR:
    "Invalid checkout data. Please verify your details.",
  DUPLICATE_ORDER_PRODUCT:
    "The same product cannot be included more than once.",
  PROMO_CONCURRENT_UPDATE:
    "Promo quota changed during checkout. Please try again.",
  PROMO_EXPIRED: "This promo code has expired.",
  PROMO_INACTIVE: "This promo is currently inactive.",
  PROMO_MINIMUM_PURCHASE_NOT_MET:
    "Subtotal does not meet the minimum purchase requirement for this promo.",
  PROMO_NOT_FOUND: "Promo code not found.",
  PROMO_NOT_STARTED: "This promo has not started yet.",
  PROMO_QUOTA_EXHAUSTED: "Promo quota has been exhausted.",
  PROMO_CODE_ALREADY_USED: "This promo code has already been used.",
  PROMO_PRODUCT_NOT_ELIGIBLE:
    "This promo code is not valid for the selected products.",
  PROMO_ITEMS_REQUIRED:
    "Please select eligible products to apply this promo code.",
  PROMO_PRODUCTS_REQUIRED: "Please select at least one product for this promo.",
  PROMO_TARGET_PRODUCT_NOT_FOUND:
    "One or more target products for this promo were not found.",
  ORDER_CANNOT_BE_CANCELLED: "This order cannot be cancelled.",
  ORDER_INSUFFICIENT_STOCK: "Stock is insufficient for one or more items.",
  ORDER_NOT_FOUND: "Order was not found.",
  ORDER_NOT_PAYABLE: "This order cannot be paid in its current status.",
  ORDER_PAYMENT_AMOUNT_MISMATCH:
    "Payment amount does not match the order total.",
  ORDER_PAYMENT_NOT_FOUND: "Payment data for this order was not found.",
  ORDER_PRODUCT_NOT_FOUND: "Product was not found.",
  ORDER_PRODUCT_UNAVAILABLE:
    "One or more products in this order are no longer available.",
  ORDER_QUERY_VALIDATION_ERROR: "Invalid order filter parameters.",
  ORDER_REFERENCE_INVALID: "Invalid order reference.",
  ORDER_REFUND_REQUIRED:
    "This order already has a confirmed payment. Please complete the refund process first.",
  ORDER_STATUS_CHANGED: "Order status has changed. Please reload the page.",
  ORDER_STOCK_CHANGED:
    "Product stock has changed. Please review your cart before trying again.",
  ORDER_VALIDATION_ERROR: "Invalid order data.",

  // Pembayaran, QRIS, dan pengiriman.
  INVALID_PAYMENT_AMOUNT: "Invalid order payment amount.",
  PAYMENT_AMOUNT_MISMATCH: "Payment amount does not match.",
  PAYMENT_NOT_FOUND: "Payment record was not found.",
  MIDTRANS_NOT_CONFIGURED: "Online payment gateway is not configured yet.",
  MIDTRANS_TRANSACTION_CREATE_FAILED:
    "Failed to create payment transaction. Please try again.",
  QRIS_NOT_AVAILABLE: "QRIS payment method is currently unavailable.",
  QRIS_ORDER_NOT_FOUND: "Order was not found.",
  QRIS_ORDER_NOT_PAYABLE: "This order cannot be paid in its current status.",
  QRIS_PAYMENT_EXPIRED:
    "Payment window has expired and can no longer be confirmed.",
  QRIS_PAYMENT_NOT_FOUND: "QRIS payment record was not found.",
  QRIS_PAYMENT_NOT_PAYABLE:
    "This payment cannot be continued in its current status.",
  QRIS_FILE_EMPTY: "QRIS image cannot be empty.",
  QRIS_FILE_REQUIRED: "QRIS image is required.",
  QRIS_FILE_TOO_LARGE: "QRIS image exceeds the upload size limit.",
  QRIS_FILE_TYPE_NOT_SUPPORTED: "QRIS image must be PNG, JPEG, or WebP.",
  SHIPPING_ADDRESS_NOT_FOUND: "Destination address was not found.",
  SHIPPING_COURIER_SERVICE_UNAVAILABLE:
    "Selected courier service is no longer available.",
  SHIPPING_DESTINATION_INVALID:
    "Address does not have a valid shipping area or postal code.",
  SHIPPING_ORIGIN_NOT_CONFIGURED:
    "Store origin shipping location is not configured yet.",
  SHIPPING_POSTAL_CODE_INVALID: "Invalid destination postal code.",
  SHIPPING_PROVIDER_NOT_CONFIGURED: "Shipping provider is not configured yet.",
  SHIPPING_PROVIDER_UNAVAILABLE: "Shipping service is temporarily unavailable.",
  SHIPPING_RATE_CHANGED:
    "Shipping cost has changed. Please refresh shipping rates first.",
  SHIPPING_TRACKING_NOT_AVAILABLE: "Tracking number is not available yet.",

  // Ulasan, retur, garansi, upload, dan AI Eza.
  ORDER_ITEM_NOT_FOUND: "Order item was not found.",
  ORDER_NOT_COMPLETED: "Reviews can only be submitted for completed orders.",
  REVIEW_ALREADY_EXISTS:
    "A review has already been submitted for this order item.",
  REVIEW_NOT_FOUND: "Review was not found.",
  REVIEW_PRODUCT_UNAVAILABLE:
    "The product for this order item is no longer available.",
  ORDER_NOT_ELIGIBLE_FOR_RETURN:
    "Returns can only be requested for completed orders.",
  RETURN_ATTACHMENT_EMPTY: "Attachment file cannot be empty.",
  RETURN_ATTACHMENT_REQUIRED: "Attachment file is required.",
  RETURN_ATTACHMENT_TOO_LARGE:
    "Attachment exceeds the maximum allowed file size.",
  RETURN_ATTACHMENT_TYPE_UNSUPPORTED:
    "Unsupported attachment format. Use JPEG, PNG, WebP, AVIF, or PDF.",
  RETURN_ATTACHMENT_UPLOAD_CLOSED:
    "Attachments can only be uploaded while the return request is under review.",
  RETURN_ORDER_ITEM_INVALID: "Selected item does not belong to this order.",
  RETURN_QUANTITY_EXCEEDED:
    "Return quantity exceeds the remaining eligible quantity.",
  RETURN_REQUEST_ALREADY_UNDER_REVIEW:
    "This return request is already under review.",
  RETURN_REQUEST_CANNOT_BE_CANCELLED:
    "This return request cannot be cancelled in its current status.",
  RETURN_REQUEST_CONCURRENT_UPDATE:
    "Return request status changed. Please reload and try again.",
  RETURN_REQUEST_NOT_FOUND: "Return request details were not found.",
  WARRANTY_ATTACHMENT_EMPTY: "Attachment file cannot be empty.",
  WARRANTY_ATTACHMENT_REQUIRED: "Attachment file is required.",
  WARRANTY_ATTACHMENT_TOO_LARGE:
    "Attachment exceeds the maximum allowed size (50 MB).",
  WARRANTY_ATTACHMENT_TYPE_UNSUPPORTED:
    "Unsupported attachment format. Use JPEG, PNG, WebP, AVIF, or PDF.",
  WARRANTY_CLAIM_ALREADY_ACTIVE:
    "This unit still has an active warranty claim in progress.",
  WARRANTY_CLAIM_ATTACHMENT_LIMIT_EXCEEDED:
    "Maximum number of attachments per claim exceeded.",
  WARRANTY_CLAIM_ATTACHMENT_NOT_ALLOWED:
    "Attachments cannot be added at this claim stage.",
  WARRANTY_CLAIM_CANNOT_BE_CANCELLED:
    "This warranty claim cannot be cancelled at this stage.",
  WARRANTY_CLAIM_NOT_FOUND: "Warranty claim was not found.",
  WARRANTY_CLAIM_STATUS_CHANGED:
    "Claim status has changed. Please reload and try again.",
  WARRANTY_EXPIRED: "This unit's warranty period has expired.",
  WARRANTY_NOT_STARTED: "This unit's warranty period has not started yet.",
  WARRANTY_PERIOD_NOT_CONFIGURED:
    "Warranty period for this unit is not configured yet.",
  WARRANTY_UNIT_NOT_ACTIVE:
    "This product unit is not active for warranty claims yet.",
  WARRANTY_UNIT_NOT_FOUND: "Warranty unit was not found on your orders.",
  WARRANTY_UNIT_NOT_REGISTERED:
    "Unit serial number is not properly registered.",
  AI_EMPTY_RESPONSE:
    "Eza could not generate a response right now. Please try again.",
  AI_NOT_CONFIGURED: "Eza AI service is currently not configured.",
  AI_PRODUCT_NOT_FOUND: "Product was not found or is no longer available.",
  AI_PRODUCT_REQUIRED: "Please select a product for specification analysis.",
  AI_PROVIDER_UNAVAILABLE: "Eza is temporarily unavailable. Please try again.",
  AI_VALIDATION_ERROR: "Invalid message or AI request parameters.",

  // Upload & error global.
  FILE_TOO_LARGE: "Uploaded file exceeds the maximum allowed size.",
  INVALID_FILE_BUFFER: "Invalid file content.",
  INVALID_FILE_SIGNATURE: "File contents do not match the declared file type.",
  UNSUPPORTED_FILE_TYPE:
    "Unsupported file format. Use JPG, JPEG, PNG, WebP, or AVIF.",
  VALIDATION_ERROR: "Please check your input and try again.",
  DUPLICATE_DATA: "This record already exists.",
  DATA_NOT_FOUND: "Requested data was not found.",
  RELATION_CONFLICT:
    "This record cannot be modified because it is linked to other data.",
  INTERNAL_SERVER_ERROR:
    "An internal server error occurred. Please try again later.",
};

function terjemahkanPolaDinamisEn(
  message: string,
  code: string | undefined,
): string | undefined {
  if (
    code === "CHECKOUT_INSUFFICIENT_STOCK" ||
    code === "ORDER_INSUFFICIENT_STOCK" ||
    code === "SHIPPING_PRODUCT_INSUFFICIENT_STOCK"
  ) {
    const match =
      /^Stok (.+?) tidak mencukupi(?:\.| untuk dikurangi\.)?$/i.exec(
        message.trim(),
      );
    if (match?.[1]) {
      return `Insufficient stock for ${match[1]}.`;
    }
  }

  if (code === "CHECKOUT_PRODUCT_UNAVAILABLE") {
    const match = /^Produk (.+?) sudah tidak tersedia\.?$/i.exec(
      message.trim(),
    );
    if (match?.[1]) {
      return `${match[1]} is no longer available.`;
    }
  }

  if (code === "ORDER_STOCK_CHANGED") {
    const match = /^Stok (.+?) berubah\./i.exec(message.trim());
    if (match?.[1]) {
      return `Stock for ${match[1]} has changed. Please review your cart.`;
    }
  }

  return undefined;
}

function terjemahkanBerdasarkanStatus(status: number): string {
  switch (status) {
    case 400:
    case 422:
      return "Please check your input and try again.";
    case 401:
      return "Your session has expired. Please sign in again.";
    case 403:
      return "You do not have permission to perform this action.";
    case 404:
      return "Requested data was not found.";
    case 409:
      return "A data conflict occurred. Please refresh and try again.";
    case 413:
      return "Uploaded file exceeds the maximum allowed size.";
    case 415:
      return "Unsupported request format.";
    case 429:
      return "Too many requests. Please wait a moment and try again.";
    default:
      if (status >= 500) {
        return "Server error. Please try again later.";
      }
      return PESAN_DEFAULT_EN;
  }
}

function sedangDiHalamanAdmin(): boolean {
  return (
    typeof window !== "undefined" &&
    window.location.pathname.startsWith("/admin")
  );
}

/**
 * Mengembalikan pesan error API sesuai bahasa aktif toko sambil menjaga admin tetap berbahasa Indonesia.
 */
export function lokalkanPesanErrorApi(params: {
  readonly message?: string | undefined;
  readonly status: number;
  readonly code?: string | undefined;
}): string {
  const rawMessage = params.message?.trim() || PESAN_DEFAULT_ID;
  const bahasa = useBahasaStore.getState().bahasa;

  if (bahasa !== "en" || sedangDiHalamanAdmin()) {
    return rawMessage;
  }

  const dinamisEn = terjemahkanPolaDinamisEn(rawMessage, params.code);
  if (dinamisEn) {
    return dinamisEn;
  }

  if (params.code && Object.hasOwn(PESAN_ERROR_CODE_EN, params.code)) {
    const byCode = PESAN_ERROR_CODE_EN[params.code];
    if (byCode) {
      return byCode;
    }
  }

  const dariKamusUmum = terjemahkanTeks(rawMessage, "en");
  if (dariKamusUmum !== rawMessage) {
    return dariKamusUmum;
  }

  return terjemahkanBerdasarkanStatus(params.status);
}
