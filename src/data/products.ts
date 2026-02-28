export interface Product {
  id: string;
  name: string;
  category: 'Medicine' | 'Surgical';
  unit: string;
  price: number;
  gst: number;
  stock: number;
  description?: string;
  image: string;
}

export const MEDICINES: Product[] = [
  { id: 'm1', name: 'SODIUM CHLORIDE 3% 100 ml', category: 'Medicine', unit: '100 ml', price: 45, gst: 12, stock: 150, image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600' },
  { id: 'm2', name: '3 LTR NORMAL SALINE', category: 'Medicine', unit: '3 ltr', price: 120, gst: 12, stock: 45, image: 'https://images.unsplash.com/photo-1585435557343-3b092031a831?q=80&w=600' },
  { id: 'm3', name: 'BACCILOCID SOLUTION', category: 'Medicine', unit: '500 ml', price: 350, gst: 18, stock: 20, image: 'https://images.unsplash.com/photo-1603398938378-e54eab446f8a?q=80&w=600' },
  { id: 'm4', name: 'BIFILAC SACHET', category: 'Medicine', unit: '1', price: 15, gst: 12, stock: 500, image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbbb88?q=80&w=600' },
  { id: 'm5', name: 'BUDESONIDE INHALAR 200 mg', category: 'Medicine', unit: '1', price: 280, gst: 12, stock: 30, image: 'https://images.unsplash.com/photo-1550572017-4fcdbb59cc32?q=80&w=600' },
  { id: 'm6', name: 'BUDESONIDE AND FORMOTEROL INHALER', category: 'Medicine', unit: '1', price: 450, gst: 12, stock: 15, image: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?q=80&w=600' },
  { id: 'm8', name: 'CAP. PREGABALIN 75 MG', category: 'Medicine', unit: '1', price: 12, gst: 12, stock: 1200, image: 'https://images.unsplash.com/photo-1471864190281-ad5fe9bb0720?q=80&w=600' },
  { id: 'm13', name: 'GCSF INJ 300 MCG', category: 'Medicine', unit: '1', price: 1200, gst: 12, stock: 8, image: 'https://images.unsplash.com/photo-1579154273155-93230e395420?q=80&w=600' },
  { id: 'm15', name: 'INJ. COLISTIN 1 MILLION IU', category: 'Medicine', unit: '1', price: 850, gst: 12, stock: 12, image: 'https://images.unsplash.com/photo-1512069772995-ec65ed45afd6?q=80&w=600' },
  { id: 'm100', name: 'PARACETAMOL PAEDIATRIC DROPS', category: 'Medicine', unit: '15 ml', price: 35, gst: 12, stock: 85, image: 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?q=80&w=600' },
  { id: 'm105', name: 'SYP. LACTULOSE 200 ML', category: 'Medicine', unit: '1', price: 180, gst: 12, stock: 40, image: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?q=80&w=600' },
  { id: 'm146', name: 'TAB. TRANEXAMIC ACID 500 MG', category: 'Medicine', unit: '1', price: 18, gst: 12, stock: 2500, image: 'https://images.unsplash.com/photo-1585435421671-0c16764628ce?q=80&w=600' },
];

export const SURGICALS: Product[] = [
  { id: 's1', name: '3-Way Adopter', category: 'Surgical', unit: '1', price: 25, gst: 12, stock: 300, image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=600' },
  { id: 's12', name: 'AV Fistula Needle 17G', category: 'Surgical', unit: '1', price: 85, gst: 12, stock: 150, image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=600' },
  { id: 's18', name: 'Blood Administration Set', category: 'Surgical', unit: '1', price: 35, gst: 12, stock: 200, image: 'https://images.unsplash.com/photo-1579154273155-93230e395420?q=80&w=600' },
  { id: 's25', name: 'BP Apparatus Cuff Adult', category: 'Surgical', unit: '1', price: 450, gst: 12, stock: 25, image: 'https://images.unsplash.com/photo-1631815587646-b85a1bb027e1?q=80&w=600' },
  { id: 's50', name: 'Sterile Gloves 7.5"', category: 'Surgical', unit: 'Pair', price: 45, gst: 12, stock: 400, image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=600' },
  { id: 's56', name: 'Triple Layer Face Mask', category: 'Surgical', unit: '1', price: 3, gst: 12, stock: 5000, image: 'https://images.unsplash.com/photo-1586942593568-293f15995186?q=80&w=600' },
  { id: 's114', name: 'Insulin Syringe 1ml', category: 'Surgical', unit: '1', price: 12, gst: 12, stock: 1000, image: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?q=80&w=600' },
  { id: 's134', name: 'Nebulizer Mask Adult', category: 'Surgical', unit: '1', price: 150, gst: 12, stock: 60, image: 'https://images.unsplash.com/photo-1581093588401-fbb62a02f120?q=80&w=600' },
  { id: 's196', name: 'Hemo Dialyser F6', category: 'Surgical', unit: '1', price: 1800, gst: 12, stock: 5, image: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?q=80&w=600' },
  { id: 's209', name: 'Glucostrips (Blue)', category: 'Surgical', unit: 'Pack', price: 650, gst: 12, stock: 40, image: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?q=80&w=600' },
];

export const ALL_PRODUCTS = [...MEDICINES, ...SURGICALS];


