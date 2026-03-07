-- Up Migration: Create medicines master table with Indian medicines seed data

CREATE TABLE medicines (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  generic_name VARCHAR(255),
  category VARCHAR(100),
  form VARCHAR(50) DEFAULT 'tablet',
  is_active BOOLEAN DEFAULT true,
  tenant_id UUID REFERENCES tenants(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_medicines_name ON medicines(name);
CREATE INDEX idx_medicines_category ON medicines(category);
CREATE INDEX idx_medicines_tenant ON medicines(tenant_id);
CREATE INDEX idx_medicines_active ON medicines(is_active);

-- Seed common Indian medicines
INSERT INTO medicines (name, generic_name, category, form) VALUES
-- Analgesics / Pain Relief
('Dolo 650', 'Paracetamol 650mg', 'Analgesic', 'tablet'),
('Crocin 500', 'Paracetamol 500mg', 'Analgesic', 'tablet'),
('Calpol Syrup', 'Paracetamol 250mg/5ml', 'Analgesic', 'syrup'),
('Combiflam', 'Ibuprofen 400mg + Paracetamol 325mg', 'NSAID', 'tablet'),
('Voveran 50', 'Diclofenac 50mg', 'NSAID', 'tablet'),
('Zerodol SP', 'Aceclofenac + Paracetamol + Serratiopeptidase', 'NSAID', 'tablet'),

-- Antibiotics
('Moxikind CV 625', 'Amoxicillin 500mg + Clavulanic Acid 125mg', 'Antibiotic', 'tablet'),
('Augmentin 625', 'Amoxicillin 500mg + Clavulanic Acid 125mg', 'Antibiotic', 'tablet'),
('Azee 500', 'Azithromycin 500mg', 'Antibiotic', 'tablet'),
('Azithral 500', 'Azithromycin 500mg', 'Antibiotic', 'tablet'),
('Metrogyl 400', 'Metronidazole 400mg', 'Antibiotic', 'tablet'),
('Norflox TZ', 'Norfloxacin 400mg + Tinidazole 600mg', 'Antibiotic', 'tablet'),
('Cifran 500', 'Ciprofloxacin 500mg', 'Antibiotic', 'tablet'),
('Monocef 200', 'Cefixime 200mg', 'Antibiotic', 'tablet'),

-- Antihistamines / Antiallergics
('Allegra 120', 'Fexofenadine 120mg', 'Antihistamine', 'tablet'),
('Allegra 180', 'Fexofenadine 180mg', 'Antihistamine', 'tablet'),
('Cetirizine 10mg', 'Cetirizine 10mg', 'Antihistamine', 'tablet'),
('Montair LC', 'Montelukast 10mg + Levocetirizine 5mg', 'Antiallergic', 'tablet'),
('Levocet M', 'Montelukast 10mg + Levocetirizine 5mg', 'Antiallergic', 'tablet'),
('Avil 25', 'Pheniramine 25mg', 'Antihistamine', 'tablet'),

-- Antacids / GI
('Pan 40', 'Pantoprazole 40mg', 'Antacid', 'tablet'),
('Pan D', 'Pantoprazole 40mg + Domperidone 10mg', 'Antacid', 'capsule'),
('Rantac 150', 'Ranitidine 150mg', 'Antacid', 'tablet'),
('Omez 20', 'Omeprazole 20mg', 'Antacid', 'capsule'),
('Gelusil MPS', 'Aluminium Hydroxide + Magnesium Hydroxide + Simethicone', 'Antacid', 'syrup'),
('Digene', 'Aluminium Hydroxide + Magnesium Hydroxide', 'Antacid', 'tablet'),
('Mucaine Gel', 'Aluminium Hydroxide + Magnesium Hydroxide + Oxetacaine', 'Antacid', 'gel'),

-- Cough & Cold
('Ascoril LS', 'Levosalbutamol + Ambroxol + Guaifenesin', 'Cough', 'syrup'),
('Grilinctus', 'Dextromethorphan + Phenylephrine + Chlorpheniramine', 'Cough', 'syrup'),
('Benadryl', 'Diphenhydramine + Ammonium Chloride', 'Cough', 'syrup'),
('Sinarest', 'Paracetamol + Phenylephrine + Chlorpheniramine', 'Cold', 'tablet'),
('Cheston Cold', 'Paracetamol + Phenylephrine + Cetirizine + Caffeine', 'Cold', 'tablet'),
('Alex Syrup', 'Chlorpheniramine + Dextromethorphan', 'Cough', 'syrup'),

-- Vitamins & Supplements
('Zincovit', 'Multivitamin + Multimineral + Zinc', 'Vitamin', 'tablet'),
('Becosules', 'B-Complex + Vitamin C', 'Vitamin', 'capsule'),
('Limcee 500', 'Vitamin C 500mg', 'Vitamin', 'tablet'),
('Supradyn', 'Multivitamin + Multimineral', 'Vitamin', 'tablet'),
('Shelcal 500', 'Calcium Carbonate 500mg + Vitamin D3', 'Calcium', 'tablet'),
('Calcimax', 'Calcium + Vitamin D3', 'Calcium', 'tablet'),
('Neurobion Forte', 'Vitamin B1 + B6 + B12', 'Vitamin', 'tablet'),
('Folvite 5mg', 'Folic Acid 5mg', 'Vitamin', 'tablet'),

-- Antidiarrheals / Probiotics
('Econorm', 'Saccharomyces boulardii', 'Probiotic', 'capsule'),
('Enterogermina', 'Bacillus clausii', 'Probiotic', 'suspension'),
('Eldoper', 'Loperamide 2mg', 'Antidiarrheal', 'capsule'),
('Electral Powder', 'ORS - Oral Rehydration Salts', 'Electrolyte', 'powder'),
('ORS Powder', 'Oral Rehydration Salts', 'Electrolyte', 'powder'),

-- Antiemetics
('Ondem 4', 'Ondansetron 4mg', 'Antiemetic', 'tablet'),
('Emeset 4', 'Ondansetron 4mg', 'Antiemetic', 'tablet'),
('Domstal 10', 'Domperidone 10mg', 'Antiemetic', 'tablet'),
('Perinorm', 'Metoclopramide 10mg', 'Antiemetic', 'tablet'),

-- Antispasmodics
('Meftal Spas', 'Mefenamic Acid 250mg + Dicyclomine 10mg', 'Antispasmodic', 'tablet'),
('Drotin', 'Drotaverine 40mg', 'Antispasmodic', 'tablet'),
('Cyclopam', 'Dicyclomine 20mg + Paracetamol 500mg', 'Antispasmodic', 'tablet'),

-- Antidiabetics
('Metformin 500', 'Metformin 500mg', 'Antidiabetic', 'tablet'),
('Glycomet 500', 'Metformin 500mg', 'Antidiabetic', 'tablet'),
('Gluconorm G1', 'Glimepiride 1mg + Metformin 500mg', 'Antidiabetic', 'tablet'),

-- Cardiovascular
('Ecosprin 75', 'Aspirin 75mg', 'Antiplatelet', 'tablet'),
('Ecosprin AV 75', 'Aspirin 75mg + Atorvastatin 10mg', 'Cardiovascular', 'capsule'),
('Atorva 10', 'Atorvastatin 10mg', 'Statin', 'tablet'),
('Telmisartan 40', 'Telmisartan 40mg', 'Antihypertensive', 'tablet'),
('Amlodipine 5', 'Amlodipine 5mg', 'Antihypertensive', 'tablet'),

-- Respiratory
('Deriphyllin Retard', 'Etophylline + Theophylline', 'Bronchodilator', 'tablet'),
('Asthalin Inhaler', 'Salbutamol 100mcg', 'Bronchodilator', 'inhaler'),
('Foracort Inhaler', 'Formoterol + Budesonide', 'Bronchodilator', 'inhaler'),
('Budecort Inhaler', 'Budesonide', 'Corticosteroid', 'inhaler'),

-- Topical
('Betadine', 'Povidone Iodine', 'Antiseptic', 'solution'),
('Soframycin', 'Framycetin', 'Antibiotic', 'cream'),
('Candid Cream', 'Clotrimazole', 'Antifungal', 'cream'),
('Volini Gel', 'Diclofenac Diethylamine', 'Analgesic', 'gel');

-- Down Migration
-- DROP TABLE medicines;
