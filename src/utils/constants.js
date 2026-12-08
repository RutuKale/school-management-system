export const COLLEGE_INFO = {
  society: "Sadguru Education Society's",
  name: 'College of Education, Jalgaon',
  marathiSociety: 'सद्गुरू एज्युकेशन सोसायटी संचलित',
  marathiName: 'शिक्षण शास्त्र महाविद्यालय, जळगाव',
  address: 'OPP. KANYA SCHOOL, NEAR KHAJAMIYA DARGAH, GANESH COLONY, JALGAON',
  affiliation: 'Affiliated to Kavayitri Bahinabai Chaudhari North Maharashtra University, Jalgaon',
  estd: 'ESTD. 2007 (NAAC ACCREDITED 1st cycle)',
};

export const PREFIX_OPTIONS = [
  { value: 'Shri.', label: 'Shri.', gender: 'Male' },
  { value: 'Mr.', label: 'Mr.', gender: 'Male' },
  { value: 'Master', label: 'Master', gender: 'Male' },
  { value: 'Smt.', label: 'Smt.', gender: 'Female' },
  { value: 'Kumari', label: 'Kumari', gender: 'Female' },
  { value: 'Ms.', label: 'Ms.', gender: 'Female' },
  { value: 'Miss', label: 'Miss', gender: 'Female' },
];

export const getGenderFromPrefix = (prefix) => {
  const found = PREFIX_OPTIONS.find((p) => p.value === prefix);
  return found ? found.gender : 'Male';
};

export const COURSES = ['B.Ed. 1st Year', 'B.Ed. 2nd Year'];

export const BATCHES = ['2024-2026', '2025-2027', '2026-2028'];

export const ACADEMIC_YEARS = ['2024-2025', '2025-2026', '2026-2027'];

export const METHOD_SUBJECTS = [
  'Marathi',
  'Hindi',
  'English',
  'History',
  'Geography',
  'Mathematics',
  'Science',
  'Commerce',
  'Economics',
  'Social Science',
];

export const FEE_HEADS = [
  { key: 'tuitionFee', label: '1. शैक्षणिक फी (Tuition Fee)' },
  { key: 'studentStoreFee', label: '2. विद्यार्थी ग्राहक भांडार (Student Store)' },
  { key: 'libraryFee', label: '3. ग्रंथालय फी (Library Fee)' },
  { key: 'examFee', label: '4. परिक्षा फी (Exam Fee)' },
  { key: 'depositFee', label: '5. अनामत (Deposit)' },
  { key: 'eligibilityFee', label: '6. पात्रता फी (Eligibility Fee)' },
  { key: 'tcFee', label: '7. टी.सी.फी. (T.C. Fee)' },
  { key: 'lateFee', label: '8. लेट फी (Late Fee)' },
  { key: 'otherFee', label: '9. इतर (Other Fee)' },
];

export const COLLECTIONS = {
  STUDENT_DETAILS: 'STUDENT_DETAILS',
  STUDENTS: 'STUDENTS',
  BONAFIDE_CERTIFICATES: 'BONAFIDE_CERTIFICATES',
  TC_CERTIFICATES: 'TC_CERTIFICATES',
  FEE_RECEIPTS: 'FEE_RECEIPTS',
  PORTAL_USERS: 'PORTAL_USERS',
};

export const ROWS_PER_PAGE_OPTIONS = [10, 20, 50, 100, 200, 'All'];
