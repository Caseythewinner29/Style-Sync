// Local data layer for Style Sync. No server and no account: the closet,
// saved outfits, and profile are stored in the browser's localStorage on
// this device. The interface mirrors what the pages already call
// (entities.X.list/filter/create/update/delete, auth.me/updateMe), so
// swapping this for a hosted database later only means changing this file.

const PROFILE_KEY = "style_sync_profile";

const DEFAULT_PROFILE = {
  id: "local-user",
  full_name: "Casey Goldstein",
  email: "",
  role: "user",
};

function readJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error(
      "This device's storage is full, so that could not be saved. " +
        "Try removing a photo or an item you no longer need, then try again."
    );
  }
}

function readProfile() {
  return { ...DEFAULT_PROFILE, ...readJSON(PROFILE_KEY, {}) };
}

function sortRecords(records, sort) {
  const sorted = [...records];
  if (!sort) return sorted;
  const descending = sort.startsWith("-");
  const field = descending ? sort.slice(1) : sort;
  sorted.sort((a, b) => {
    const av = a[field] ?? "";
    const bv = b[field] ?? "";
    const cmp = av < bv ? -1 : av > bv ? 1 : 0;
    return descending ? -cmp : cmp;
  });
  return sorted;
}

// Generic localStorage-backed entity store. Each entity gets its own key;
// records get an id plus created_date/updated_date and created_by stamps.
function makeEntity(storageKey) {
  const readAll = () => {
    const records = readJSON(storageKey, []);
    return Array.isArray(records) ? records : [];
  };
  const stamp = (data) => {
    const now = new Date().toISOString();
    return {
      ...data,
      id: crypto.randomUUID(),
      created_by: readProfile().email,
      created_date: now,
      updated_date: now,
    };
  };

  return {
    async list(sort, limit = 500) {
      return sortRecords(readAll(), sort).slice(0, limit);
    },
    async filter(criteria = {}, sort, limit = 500) {
      const records = readAll().filter((record) =>
        Object.entries(criteria).every(([key, value]) => record[key] === value)
      );
      return sortRecords(records, sort).slice(0, limit);
    },
    async get(id) {
      return readAll().find((record) => record.id === id) ?? null;
    },
    async create(data) {
      const record = stamp(data);
      const records = readAll();
      records.push(record);
      writeJSON(storageKey, records);
      return record;
    },
    async bulkCreate(items) {
      const created = items.map(stamp);
      writeJSON(storageKey, [...readAll(), ...created]);
      return created;
    },
    async update(id, data) {
      const records = readAll();
      const index = records.findIndex((record) => record.id === id);
      if (index === -1) throw new Error("That item could not be found.");
      records[index] = {
        ...records[index],
        ...data,
        id: records[index].id,
        updated_date: new Date().toISOString(),
      };
      writeJSON(storageKey, records);
      return records[index];
    },
    async delete(id) {
      writeJSON(
        storageKey,
        readAll().filter((record) => record.id !== id)
      );
      return { id };
    },
  };
}

export const localClient = {
  entities: {
    ClothingItem: makeEntity("style_sync_clothing_items"),
    Outfit: makeEntity("style_sync_outfits"),
  },
  auth: {
    async me() {
      return readProfile();
    },
    async updateMe(patch) {
      const profile = { ...readProfile(), ...patch, id: DEFAULT_PROFILE.id };
      writeJSON(PROFILE_KEY, profile);
      return profile;
    },
    async isAuthenticated() {
      return true;
    },
    logout() {},
    redirectToLogin() {},
  },
};

// --- Photo uploads ---------------------------------------------------------
// Photos never leave the device: the file is downscaled on a canvas and
// stored as a data URL inside the clothing item record. Downscaling keeps
// each photo small enough that a whole closet fits in localStorage.

const MAX_PHOTO_DIMENSION = 800;
const MAX_DATA_URL_LENGTH = 900_000; // ~0.9 MB of text per photo

export async function fileToDataUrl(file) {
  if (!file.type.startsWith("image/")) {
    throw new Error("That file is not an image. Please choose a photo.");
  }
  if (file.size > 25 * 1024 * 1024) {
    throw new Error("That photo is too large. Please choose one under 25 MB.");
  }

  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) {
    throw new Error(
      "That photo could not be read in this browser. Try a JPG or PNG instead."
    );
  }

  try {
    let scale = Math.min(
      1,
      MAX_PHOTO_DIMENSION / Math.max(bitmap.width, bitmap.height)
    );
    for (let attempt = 0; attempt < 4; attempt++) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
      if (dataUrl.length <= MAX_DATA_URL_LENGTH) return dataUrl;
      scale *= 0.7;
    }
    throw new Error(
      "That photo is still too large to store on this device. " +
        "Try a smaller or simpler photo."
    );
  } finally {
    bitmap.close?.();
  }
}
