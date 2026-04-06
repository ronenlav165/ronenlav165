// הגדרת מדיות הפילטר Juwel Bioflow M
// המרווחים מתוך מדריך היצרן (ראה README)

const DAY = 1;

const MEDIA = [
  // ===== הכרחיות =====
  {
    id: 'bioPad',
    name: 'bioPad (צמר לבן)',
    category: 'required',
    intervalDays: 7,
    color: '#ffffff',
    description: 'מסנן מכני - מחליף ספוג צמר לבן פעם בשבוע',
    slot: 1,
  },
  {
    id: 'bioCarb',
    name: 'bioCarb (פחם פעיל)',
    category: 'required',
    intervalDays: 35, // אמצע הטווח 4-6 שבועות
    color: '#1a1a1a',
    description: 'פחם פעיל - מסיר זיהומים כימיים. החלפה כל 4-6 שבועות',
    slot: 2,
  },
  {
    id: 'bioPlusCoarse',
    name: 'bioPlus Coarse (כחול גס)',
    category: 'required',
    intervalDays: 63, // ~9 שבועות
    color: '#1976d2',
    description: 'ספוג כחול גס - ניקוי/החלפה כל 6-12 שבועות',
    slot: 3,
    conflictsWith: ['cirax', 'bioPlusFine'], // לא להחליף יחד
  },
  {
    id: 'bioPlusFine',
    name: 'bioPlus Fine (כחול עדין)',
    category: 'required',
    intervalDays: 180, // ~6 חודשים
    color: '#0d47a1',
    description: 'ספוג כחול עדין - החלפה כל 3-9 חודשים',
    slot: 4,
    conflictsWith: ['cirax', 'bioPlusCoarse'],
  },
  {
    id: 'nitrax',
    name: 'Nitrax',
    category: 'required',
    intervalDays: 56,
    color: '#43a047',
    description: 'ספוג להפחתת חנקות - החלפה כל 8 שבועות',
    slot: 5,
  },

  // ===== אופציונליות =====
  {
    id: 'cirax',
    name: 'Cirax',
    category: 'optional',
    intervalDays: 365,
    color: '#f5f5f5',
    description: 'מדיה ביולוגית - החלפה כל 12 חודשים. אסור להחליף יחד עם הספוגים הכחולים!',
    conflictsWith: ['bioPlusCoarse', 'bioPlusFine'],
  },
  {
    id: 'amorax',
    name: 'Amorax',
    category: 'optional',
    intervalDays: 90,
    color: '#e0e0e0',
    description: 'זאוליט - קושר אמוניום. החלפה כל 3 חודשים',
  },
  {
    id: 'carbax',
    name: 'Carbax',
    category: 'optional',
    intervalDays: 60,
    color: '#212121',
    description: 'סופח רעלים וצבעים. החלפה כל חודשיים',
  },
  {
    id: 'phorax',
    name: 'Phorax',
    category: 'optional',
    intervalDays: 14,
    color: '#ef6c00',
    description: 'מפרק פוספטים - מונע אצות. החלפה כל שבועיים',
  },
];

module.exports = { MEDIA };
