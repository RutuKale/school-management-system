import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase';
import { COLLECTIONS, getGenderFromPrefix } from '../utils/constants';

const LOCAL_EVENT = 'sadguru_local_db_change';

const getLocalCollection = (name) => {
  try {
    const raw = localStorage.getItem(`sadguru_${name}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const setLocalCollection = (name, items) => {
  localStorage.setItem(`sadguru_${name}`, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(LOCAL_EVENT, { detail: { name } }));
};

const generateId = () =>
  `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

export const buildFullName = ({ surname = '', firstName = '', middleName = '' }) =>
  [surname, firstName, middleName].map((s) => s.trim()).filter(Boolean).join(' ');

export const subscribeCollection = (collectionName, callback) => {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, collectionName));
    return onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        items.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        callback(items);
      },
      (err) => {
        console.error(`Firestore subscribe error (${collectionName}):`, err);
        callback([]);
      }
    );
  }

  const emit = () => {
    const items = getLocalCollection(collectionName);
    items.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
    callback(items);
  };
  emit();

  const handler = (e) => {
    if (!e.detail?.name || e.detail.name === collectionName) emit();
  };
  window.addEventListener(LOCAL_EVENT, handler);
  return () => window.removeEventListener(LOCAL_EVENT, handler);
};

export const addRecord = async (collectionName, data) => {
  const now = Date.now();
  const payload = { ...data, createdAtMs: now, updatedAtMs: now };

  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, collectionName), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { id: ref.id, ...payload };
  }

  const id = generateId();
  const items = getLocalCollection(collectionName);
  const record = { id, ...payload };
  setLocalCollection(collectionName, [record, ...items]);
  return record;
};

export const updateRecord = async (collectionName, id, updates) => {
  const payload = { ...updates, updatedAtMs: Date.now() };
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, collectionName, id), payload);
    return;
  }
  const items = getLocalCollection(collectionName);
  setLocalCollection(
    collectionName,
    items.map((item) => (item.id === id ? { ...item, ...payload } : item))
  );
};

export const deleteRecord = async (collectionName, id) => {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, collectionName, id));
    return;
  }
  const items = getLocalCollection(collectionName);
  setLocalCollection(
    collectionName,
    items.filter((item) => item.id !== id)
  );
};

export const createAdmissionAndBalanceSheet = async (formData) => {
  const gender = getGenderFromPrefix(formData.prefix);
  const fullName = buildFullName(formData);
  const totalFees = Number(formData.totalFees || 35000);

  const studentDetailsRecord = await addRecord(COLLECTIONS.STUDENT_DETAILS, {
    ...formData,
    gender,
    fullName,
  });

  const balanceSheetRecord = await addRecord(COLLECTIONS.STUDENTS, {
    studentDetailsId: studentDetailsRecord.id,
    prefix: formData.prefix,
    gender,
    surname: formData.surname,
    firstName: formData.firstName,
    middleName: formData.middleName,
    fullName,
    email: formData.email,
    mobile: formData.mobile,
    dob: formData.dob,
    course: formData.course,
    batch: formData.batch,
    academicYear: formData.academicYear,
    method1: formData.method1,
    method2: formData.method2,
    totalFees,
    installment1: 0,
    installment2: 0,
    installment3: 0,
    installment4: 0,
    installment5: 0,
    paidAmount: 0,
    pendingBalance: totalFees,
    status: 'Pending',
  });

  return { studentDetailsRecord, balanceSheetRecord };
};

export const updateStudentWithSync = async (studentDetailsId, updates) => {
  const gender = updates.prefix ? getGenderFromPrefix(updates.prefix) : updates.gender;
  const fullName = buildFullName(updates);
  const syncedFields = {
    ...updates,
    gender,
    fullName,
  };

  await updateRecord(COLLECTIONS.STUDENT_DETAILS, studentDetailsId, syncedFields);

  const balanceSyncPayload = {
    prefix: syncedFields.prefix,
    gender: syncedFields.gender,
    surname: syncedFields.surname,
    firstName: syncedFields.firstName,
    middleName: syncedFields.middleName,
    fullName: syncedFields.fullName,
    email: syncedFields.email,
    mobile: syncedFields.mobile,
    dob: syncedFields.dob,
    course: syncedFields.course,
    batch: syncedFields.batch,
    academicYear: syncedFields.academicYear,
    method1: syncedFields.method1,
    method2: syncedFields.method2,
  };

  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, COLLECTIONS.STUDENTS),
      where('studentDetailsId', '==', studentDetailsId)
    );
    const snap = await getDocs(q);
    for (const d of snap.docs) {
      await updateDoc(doc(db, COLLECTIONS.STUDENTS, d.id), {
        ...balanceSyncPayload,
        updatedAtMs: Date.now(),
      });
    }
  } else {
    const students = getLocalCollection(COLLECTIONS.STUDENTS);
    setLocalCollection(
      COLLECTIONS.STUDENTS,
      students.map((s) =>
        s.studentDetailsId === studentDetailsId
          ? { ...s, ...balanceSyncPayload, updatedAtMs: Date.now() }
          : s
      )
    );
  }
};

export const deleteStudentWithSync = async (studentDetailsId) => {
  await deleteRecord(COLLECTIONS.STUDENT_DETAILS, studentDetailsId);

  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, COLLECTIONS.STUDENTS),
      where('studentDetailsId', '==', studentDetailsId)
    );
    const snap = await getDocs(q);
    for (const d of snap.docs) {
      await deleteDoc(doc(db, COLLECTIONS.STUDENTS, d.id));
    }
  } else {
    const students = getLocalCollection(COLLECTIONS.STUDENTS);
    setLocalCollection(
      COLLECTIONS.STUDENTS,
      students.filter((s) => s.studentDetailsId !== studentDetailsId)
    );
  }
};

export const updatePrefixWithSync = async (studentId, studentDetailsId, newPrefix) => {
  const gender = getGenderFromPrefix(newPrefix);
  await updateRecord(COLLECTIONS.STUDENTS, studentId, { prefix: newPrefix, gender });
  if (studentDetailsId) {
    await updateRecord(COLLECTIONS.STUDENT_DETAILS, studentDetailsId, {
      prefix: newPrefix,
      gender,
    });
  }
};

export const computeBalanceFields = (student, overrides = {}) => {
  const merged = { ...student, ...overrides };
  const totalFees = Number(merged.totalFees || 0);
  const paidAmount =
    Number(merged.installment1 || 0) +
    Number(merged.installment2 || 0) +
    Number(merged.installment3 || 0) +
    Number(merged.installment4 || 0) +
    Number(merged.installment5 || 0);
  const pendingBalance = Math.max(0, totalFees - paidAmount);
  const status =
    pendingBalance === 0 && totalFees > 0
      ? 'Paid'
      : paidAmount > 0
      ? 'Partial'
      : 'Pending';
  return { totalFees, paidAmount, pendingBalance, status };
};

export const addFeeReceiptAndSyncInstallment = async (receiptData, studentRecord) => {
  const receipt = await addRecord(COLLECTIONS.FEE_RECEIPTS, receiptData);

  if (studentRecord && receiptData.installmentSlot) {
    const slotKey = `installment${receiptData.installmentSlot}`;
    const currentSlotVal = Number(studentRecord[slotKey] || 0);
    const nextSlotVal = currentSlotVal + Number(receiptData.totalAmount || 0);
    const computed = computeBalanceFields(studentRecord, { [slotKey]: nextSlotVal });
    await updateRecord(COLLECTIONS.STUDENTS, studentRecord.id, {
      [slotKey]: nextSlotVal,
      ...computed,
    });
  }

  return receipt;
};

export const exportAllCollections = async () => {
  const result = {};
  for (const colName of Object.values(COLLECTIONS)) {
    if (isFirebaseConfigured && db) {
      const snap = await getDocs(collection(db, colName));
      result[colName] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } else {
      result[colName] = getLocalCollection(colName);
    }
  }
  return result;
};

export const restoreAllCollections = async (backupData) => {
  for (const colName of Object.values(COLLECTIONS)) {
    const items = Array.isArray(backupData[colName]) ? backupData[colName] : [];
    if (isFirebaseConfigured && db) {
      const batch = writeBatch(db);
      for (const item of items) {
        const { id, ...rest } = item;
        const ref = id ? doc(db, colName, id) : doc(collection(db, colName));
        batch.set(ref, rest);
      }
      await batch.commit();
    } else {
      setLocalCollection(colName, items);
    }
  }
};
