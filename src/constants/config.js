// App-wide configuration
export const APP_CONFIG = {
  name: 'EAPCET Predictor',
  version: '1.0.0',
  year: 2025,
  state: 'Telangana',
  examName: 'TG EAPCET',

  // Cache keys
  CACHE_KEYS: {
    PHASE1: 'cache_phase1_data',
    PHASE2: 'cache_phase2_data',
    FINAL: 'cache_final_data',
    SUPPORTED: 'cache_supported_colleges',
    DATA_VERSION: 'cache_data_version',
    ONBOARDING_DONE: 'onboarding_done',
    THEME: 'app_theme',
    SAVED_PREDICTIONS: 'saved_predictions',
    SAVED_COLLEGES: 'saved_colleges',
  },

  // Data version — bump to force reload
  DATA_VERSION: '1.0.8',

  // Dataset Version Transparency info
  datasetYear: 2025,
  datasetVersion: '1.0.4',
  datasetLastUpdated: 'June 2026',

  // Confidence thresholds
  CONFIDENCE: {
    SAFE_RATIO: 0.3,    // rankDiff/cutoff >= 30% → SAFE
    MODERATE_RATIO: 0.05, // rankDiff/cutoff >= 5% → MODERATE
    // below 5% → DREAM
  },
};

export default APP_CONFIG;
