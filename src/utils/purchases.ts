import { Platform } from 'react-native';
import Purchases, { LOG_LEVEL } from 'react-native-purchases';

const API_KEY_APPLE = process.env.EXPO_PUBLIC_RC_APPLE_KEY || '';
const API_KEY_GOOGLE = process.env.EXPO_PUBLIC_RC_GOOGLE_KEY || '';

export const setupPurchases = async (userId?: string) => {
  Purchases.setLogLevel(LOG_LEVEL.DEBUG);

  if (Platform.OS === 'ios' && API_KEY_APPLE) {
    await Purchases.configure({ apiKey: API_KEY_APPLE, appUserID: userId });
  } else if (Platform.OS === 'android' && API_KEY_GOOGLE) {
    await Purchases.configure({ apiKey: API_KEY_GOOGLE, appUserID: userId });
  }
};

export const fetchOfferings = async () => {
  try {
    const offerings = await Purchases.getOfferings();
    return offerings.current;
  } catch (e) {
    console.error('Error fetching offerings', e);
    return null;
  }
};

export const purchasePackage = async (pack: any) => {
  try {
    const { customerInfo } = await Purchases.purchasePackage(pack);
    return { success: true, customerInfo };
  } catch (e: any) {
    if (!e.userCancelled) {
      console.error('Error purchasing package', e);
    }
    return { success: false, error: e };
  }
};

export const purchaseProductById = async (productId: string) => {
  try {
    const products = await Purchases.getProducts([productId]);
    if (products && products.length > 0) {
      const { customerInfo } = await Purchases.purchaseStoreProduct(products[0]);
      return { success: true, customerInfo };
    }
    return { success: false, error: new Error('Product not found') };
  } catch (e: any) {
    if (!e.userCancelled) {
      console.error('Error purchasing product', e);
    }
    return { success: false, error: e };
  }
};
