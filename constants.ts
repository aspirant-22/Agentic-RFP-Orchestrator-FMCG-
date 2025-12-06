
import { CatalogProduct } from './types';

export const MOCK_CATALOG: CatalogProduct[] = [
  {
    sku: 'FMEG-HV-001',
    name: 'High Voltage XLPE Cable 11kV',
    specs: {
      voltage: '11kV',
      conductor: 'Copper',
      insulation: 'XLPE',
      armoring: 'Steel Wire',
      jacket: 'PVC Type ST2',
    },
    basePrice: 1200, // Per meter
    imageUrl: 'https://images.unsplash.com/photo-1562408590-e32931084e23?auto=format&fit=crop&q=80&w=400'
  },
  {
    sku: 'FMEG-HV-002',
    name: 'High Voltage XLPE Cable 33kV',
    specs: {
      voltage: '33kV',
      conductor: 'Aluminum',
      insulation: 'XLPE',
      armoring: 'Double Steel Tape',
      jacket: 'HDPE',
    },
    basePrice: 2500,
    imageUrl: 'https://images.unsplash.com/photo-1544724569-5f546fd6dd2d?auto=format&fit=crop&q=80&w=400'
  },
  {
    sku: 'FMEG-HV-003',
    name: 'High Voltage XLPE Cable 22kV',
    specs: {
      voltage: '22kV',
      conductor: 'Aluminum',
      insulation: 'XLPE',
      armoring: 'Steel Strip',
      jacket: 'PVC',
    },
    basePrice: 1800,
    imageUrl: 'https://images.unsplash.com/photo-1621905251189-fc015acafd31?auto=format&fit=crop&q=80&w=400'
  },
  {
    sku: 'FMEG-LV-101',
    name: 'Low Voltage Power Cable 1.1kV',
    specs: {
      voltage: '1.1kV',
      conductor: 'Aluminum',
      insulation: 'PVC',
      armoring: 'Flat Steel Strip',
      jacket: 'FR-LSH',
    },
    basePrice: 450,
    imageUrl: 'https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?auto=format&fit=crop&q=80&w=400'
  },
  {
     sku: 'FMEG-LV-103',
     name: 'Low Voltage Control Cable 1.1kV (Unarmored)',
     specs: {
       voltage: '1.1kV',
       conductor: 'Copper',
       cores: '10 Core',
       insulation: 'PVC',
       shielding: 'None',
     },
     basePrice: 280,
     imageUrl: 'https://plus.unsplash.com/premium_photo-1677443903173-774b7117eb9c?auto=format&fit=crop&q=80&w=400'
  },
  {
    sku: 'FMEG-LV-102',
    name: 'Control Cable Copper 1.1kV',
    specs: {
      voltage: '1.1kV',
      conductor: 'Copper',
      cores: '12 Core',
      insulation: 'PVC',
      shielding: 'Braided',
    },
    basePrice: 320,
    imageUrl: 'https://images.unsplash.com/photo-1616258079524-796593457199?auto=format&fit=crop&q=80&w=400'
  },
  {
    sku: 'FMEG-SOLAR-501',
    name: 'Solar DC Cable 4sqmm',
    specs: {
      voltage: '1.5kV DC',
      conductor: 'Tinned Copper',
      insulation: 'XLPO',
      uvResistance: 'Yes',
      life: '25 Years',
    },
    basePrice: 85,
    imageUrl: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&q=80&w=400'
  },
  {
     sku: 'FMEG-FS-001',
     name: 'Fire Survival Cable 1.1kV',
     specs: {
       voltage: '1.1kV',
       conductor: 'Copper',
       insulation: 'Mica Tape + XLPE',
       fireRating: '3 Hours',
       jacket: 'LSZH',
     },
     basePrice: 650,
     imageUrl: 'https://images.unsplash.com/photo-1563823251936-3a785e05c862?auto=format&fit=crop&q=80&w=400'
  },
  {
    sku: 'FMEG-HV-004',
    name: 'Extra High Voltage Cable 66kV',
    specs: {
        voltage: '66kV',
        conductor: 'Copper',
        insulation: 'XLPE',
        jacket: 'Lead Sheath'
    },
    basePrice: 4500,
    imageUrl: 'https://images.unsplash.com/photo-1487887235947-a955ef187fcc?auto=format&fit=crop&q=80&w=400'
  },
  {
      sku: 'FMEG-OFC-001',
      name: 'Optical Fiber Cable (24 Core)',
      specs: {
          mode: 'Single Mode',
          cores: '24',
          armor: 'Corrugated Steel',
          jacket: 'HDPE'
      },
      basePrice: 150,
      imageUrl: 'https://images.unsplash.com/photo-1544724569-5f546fd6dd2d?auto=format&fit=crop&q=80&w=400'
  }
];

export const SERVICE_PRICING = {
  'Type Test': 50000,
  'Routine Test': 5000,
  'Acceptance Test (On-site)': 15000,
  'Third Party Inspection': 25000,
};
