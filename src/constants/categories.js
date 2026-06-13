// Constants: Category and Gender definitions

export const CATEGORIES = [
  { label: 'OC', value: 'OC' },
  { label: 'BC-A', value: 'BC_A' },
  { label: 'BC-B', value: 'BC_B' },
  { label: 'BC-C', value: 'BC_C' },
  { label: 'BC-D', value: 'BC_D' },
  { label: 'BC-E', value: 'BC_E' },
  { label: 'SC-I', value: 'SC_I' },
  { label: 'SC-II', value: 'SC_II' },
  { label: 'SC-III', value: 'SC_III' },
  { label: 'ST', value: 'ST' },
  { label: 'EWS', value: 'EWS' },
];

export const GENDERS = [
  { label: 'Boys', value: 'BOYS' },
  { label: 'Girls', value: 'GIRLS' },
];

// Maps category+gender to the XLSX column name
export const getCutoffColumn = (category, gender) => {
  const cat = category.replace('-', '_').replace(/ /g, '_').toUpperCase();
  const gen = gender.toUpperCase();
  return `${cat} ${gen}`;
};

export const CATEGORY_COLUMNS = [
  'OC BOYS', 'OC GIRLS',
  'BC_A BOYS', 'BC_A GIRLS',
  'BC_B BOYS', 'BC_B GIRLS',
  'BC_C BOYS', 'BC_C GIRLS',
  'BC_D BOYS', 'BC_D GIRLS',
  'BC_E BOYS', 'BC_E GIRLS',
  'SC_I BOYS', 'SC_I GIRLS',
  'SC_II BOYS', 'SC_II GIRLS',
  'SC_III BOYS', 'SC_III GIRLS',
  'ST BOYS', 'ST GIRLS',
  'EWS BOYS', 'EWS GIRLS',
];

export const PHASES = [
  { label: 'Phase 1', value: 'phase1', key: 'phase1' },
  { label: 'Phase 2', value: 'phase2', key: 'phase2' },
  { label: 'Special Round', value: 'finalphase', key: 'finalphase' },
];
