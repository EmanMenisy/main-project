// ==========================================
// Module
// ==========================================

export interface Module {
  id: string;
  code: string;
  name: string;
  pages: Page[];
}

// ==========================================
// Page
// ==========================================

export interface Page {
  id: string;
  code: string;
  name: string;
  features: Feature[];
}

// ==========================================
// Feature
// ==========================================

export interface Feature {
  id: string;
  code: number;
  name: string;
  actionType: string;
}