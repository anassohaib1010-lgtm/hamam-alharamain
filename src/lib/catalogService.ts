import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { DEFAULT_SETTINGS, STORE_PRODUCTS, TRIPS_DATA } from '../data/appData';
import type { StoreProduct, TripPackage } from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface CloudAppConfig {
  officeName: string;
  officeSubtitle: string;
  whatsappNumber: string;
  announcement: string;
  announcementActive: boolean;
}

export const DEFAULT_CLOUD_CONFIG: CloudAppConfig = {
  officeName: DEFAULT_SETTINGS.officeName,
  officeSubtitle: DEFAULT_SETTINGS.officeSubtitle,
  whatsappNumber: DEFAULT_SETTINGS.whatsappNumber,
  announcement: '',
  announcementActive: false,
};

export interface CloudTrip extends TripPackage {
  sortOrder: number;
}

export interface CloudProduct extends StoreProduct {
  sortOrder: number;
}

export function sanitizeSlugId(raw: string, prefix: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  if (cleaned.length >= 1 && cleaned.length <= 80) return cleaned;
  return `${prefix}-${Date.now()}`;
}

export function subscribeAppConfig(
  onData: (config: CloudAppConfig | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const ref = doc(db, 'appConfig', 'main');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      onData({
        officeName: String(d.officeName ?? DEFAULT_CLOUD_CONFIG.officeName),
        officeSubtitle: String(d.officeSubtitle ?? DEFAULT_CLOUD_CONFIG.officeSubtitle),
        whatsappNumber: String(d.whatsappNumber ?? DEFAULT_CLOUD_CONFIG.whatsappNumber),
        announcement: String(d.announcement ?? ''),
        announcementActive: Boolean(d.announcementActive),
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, 'appConfig/main');
      } catch (e) {
        onError?.(e instanceof Error ? e : new Error(String(e)));
      }
    }
  );
}

export function subscribeTrips(
  onData: (trips: CloudTrip[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'trips'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const items: CloudTrip[] = snap.docs
        .map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            title: String(d.title ?? ''),
            shortTitle: String(d.shortTitle ?? ''),
            hijriDate: String(d.hijriDate ?? ''),
            priceIqd: Number(d.priceIqd ?? 0),
            image: String(d.image ?? ''),
            accommodation: String(d.accommodation ?? ''),
            meals: String(d.meals ?? ''),
            duration: String(d.duration ?? ''),
            route: String(d.route ?? ''),
            departureCity: String(d.departureCity ?? ''),
            seatsLeft: Number(d.seatsLeft ?? 0),
            includes: Array.isArray(d.includes) ? d.includes.map(String) : [],
            sortOrder: Number(d.sortOrder ?? 0),
          };
        })
        .sort((a, b) => a.sortOrder - b.sortOrder);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'trips');
      } catch (e) {
        onError?.(e instanceof Error ? e : new Error(String(e)));
      }
    }
  );
}

export function subscribeProducts(
  onData: (products: CloudProduct[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'products'), limit(80));
  return onSnapshot(
    q,
    (snap) => {
      const items: CloudProduct[] = snap.docs
        .map((docSnap) => {
          const d = docSnap.data();
          const illus = String(d.illustrationType ?? '');
          const validIllus: StoreProduct['illustrationType'] =
            illus === 'dates' || illus === 'ihram' || illus === 'bag' ? illus : undefined;
          return {
            id: docSnap.id,
            name: String(d.name ?? ''),
            subtitle: String(d.subtitle ?? ''),
            description: String(d.description ?? ''),
            priceIqd: Number(d.priceIqd ?? 0),
            category: String(d.category ?? ''),
            image: d.image ? String(d.image) : undefined,
            backdropImage: d.backdropImage ? String(d.backdropImage) : undefined,
            illustrationType: validIllus,
            sortOrder: Number(d.sortOrder ?? 0),
          };
        })
        .sort((a, b) => a.sortOrder - b.sortOrder);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'products');
      } catch (e) {
        onError?.(e instanceof Error ? e : new Error(String(e)));
      }
    }
  );
}

export async function saveAppConfig(config: CloudAppConfig, exists: boolean): Promise<void> {
  const cleanPhone = config.whatsappNumber.replace(/[^\d+]/g, '').slice(0, 20);
  const payload = {
    officeName: config.officeName.trim().slice(0, 80) || DEFAULT_CLOUD_CONFIG.officeName,
    officeSubtitle: config.officeSubtitle.trim().slice(0, 120) || DEFAULT_CLOUD_CONFIG.officeSubtitle,
    whatsappNumber: cleanPhone.length >= 8 ? cleanPhone : DEFAULT_CLOUD_CONFIG.whatsappNumber,
    announcement: config.announcement.trim().slice(0, 300),
    announcementActive: Boolean(config.announcementActive),
    updatedAt: serverTimestamp(),
  };

  try {
    if (exists) {
      await updateDoc(doc(db, 'appConfig', 'main'), payload);
    } else {
      await setDoc(doc(db, 'appConfig', 'main'), payload);
    }
  } catch (error) {
    handleFirestoreError(error, exists ? OperationType.UPDATE : OperationType.CREATE, 'appConfig/main');
  }
}

export async function saveTrip(trip: CloudTrip, isNew: boolean): Promise<void> {
  const id = sanitizeSlugId(trip.id, 'trip');
  const includesClean = trip.includes
    .map((s) => s.trim().slice(0, 200))
    .filter(Boolean)
    .slice(0, 20);

  const mutableFields = {
    title: trip.title.trim().slice(0, 120),
    shortTitle: trip.shortTitle.trim().slice(0, 60) || trip.title.trim().slice(0, 60),
    hijriDate: trip.hijriDate.trim().slice(0, 60),
    priceIqd: Math.min(100000000, Math.max(1, Math.round(Number(trip.priceIqd) || 1))),
    image: trip.image.trim().slice(0, 500) || '/src/assets/images/makkah_twilight_hero_1797742703394.jpg',
    accommodation: trip.accommodation.trim().slice(0, 160),
    meals: trip.meals.trim().slice(0, 160),
    duration: trip.duration.trim().slice(0, 60),
    route: trip.route.trim().slice(0, 240),
    departureCity: trip.departureCity.trim().slice(0, 80),
    seatsLeft: Math.min(500, Math.max(0, Math.round(Number(trip.seatsLeft) || 0))),
    includes: includesClean,
    sortOrder: Math.min(1000, Math.max(0, Math.round(Number(trip.sortOrder) || 0))),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'trips', id), {
        id,
        ...mutableFields,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'trips', id), mutableFields);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `trips/${id}`);
  }
}

export async function deleteTrip(tripId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'trips', tripId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `trips/${tripId}`);
  }
}

export async function saveProduct(product: CloudProduct, isNew: boolean): Promise<void> {
  const id = sanitizeSlugId(product.id, 'prod');
  const illustrationType =
    product.illustrationType === 'dates' ||
    product.illustrationType === 'ihram' ||
    product.illustrationType === 'bag'
      ? product.illustrationType
      : '';

  const mutableFields = {
    name: product.name.trim().slice(0, 80),
    subtitle: product.subtitle.trim().slice(0, 120),
    description: product.description.trim().slice(0, 500),
    priceIqd: Math.min(50000000, Math.max(1, Math.round(Number(product.priceIqd) || 1))),
    category: product.category.trim().slice(0, 80) || 'مستلزمات العمرة',
    image: (product.image ?? '').trim().slice(0, 500),
    backdropImage: (product.backdropImage ?? '').trim().slice(0, 500),
    illustrationType,
    sortOrder: Math.min(1000, Math.max(0, Math.round(Number(product.sortOrder) || 0))),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'products', id), {
        id,
        ...mutableFields,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'products', id), mutableFields);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `products/${id}`);
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function seedInitialCatalog(): Promise<void> {
  try {
    const batch = writeBatch(db);

    batch.set(doc(db, 'appConfig', 'main'), {
      ...DEFAULT_CLOUD_CONFIG,
      updatedAt: serverTimestamp(),
    });

    TRIPS_DATA.forEach((trip, idx) => {
      const id = sanitizeSlugId(trip.id, `trip-${idx}`);
      batch.set(doc(db, 'trips', id), {
        id,
        title: trip.title,
        shortTitle: trip.shortTitle,
        hijriDate: trip.hijriDate,
        priceIqd: trip.priceIqd,
        image: trip.image,
        accommodation: trip.accommodation,
        meals: trip.meals,
        duration: trip.duration,
        route: trip.route,
        departureCity: trip.departureCity,
        seatsLeft: trip.seatsLeft,
        includes: trip.includes,
        sortOrder: idx,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    STORE_PRODUCTS.forEach((p, idx) => {
      const id = sanitizeSlugId(p.id, `prod-${idx}`);
      batch.set(doc(db, 'products', id), {
        id,
        name: p.name,
        subtitle: p.subtitle,
        description: p.description,
        priceIqd: p.priceIqd,
        category: p.category,
        image: p.image ?? '',
        backdropImage: p.backdropImage ?? '',
        illustrationType: p.illustrationType ?? '',
        sortOrder: idx,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
  }
}
