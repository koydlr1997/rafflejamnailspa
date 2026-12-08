export const categories = ['Minor', 'Mid', 'Major', 'Family'] as const
export type Category = (typeof categories)[number]

export interface Participant {
  id: string
  name: string
  category: Category
}

export interface Prize {
  id: string
  name: string
  category: Category
}

export const participants: readonly Participant[] = [
  { id: 'N001', name: 'SHANIE', category: 'Minor' },
  { id: 'N002', name: 'MARICAR', category: 'Minor' },
  { id: 'N003', name: 'ROSE', category: 'Minor' },
  { id: 'N004', name: 'JEN', category: 'Minor' },
  { id: 'N005', name: 'ERICA', category: 'Minor' },
  { id: 'N006', name: 'JOREEN', category: 'Minor' },
  { id: 'N007', name: 'RHONA', category: 'Minor' },
  { id: 'N008', name: 'SESA', category: 'Minor' },
  { id: 'N009', name: 'JOMARIE', category: 'Minor' },
  { id: 'N010', name: 'ILO', category: 'Minor' },
  { id: 'N011', name: 'NANAY ATANG', category: 'Minor' },
  { id: 'N012', name: 'MARGIE', category: 'Minor' },
  { id: 'N013', name: 'ANGKOL CARLOS', category: 'Minor' },
  { id: 'N014', name: 'JESCHEL', category: 'Mid' },
  { id: 'N015', name: 'MHAE', category: 'Mid' },
  { id: 'N016', name: 'BOBOT', category: 'Mid' },
  { id: 'N017', name: 'AUBREY', category: 'Major' },
  { id: 'N018', name: 'AIDEN', category: 'Major' },
  { id: 'N019', name: 'JESSICA', category: 'Major' },
  { id: 'N020', name: 'MANIN', category: 'Major' },
  { id: 'N021', name: 'AIMEE', category: 'Major' },
  { id: 'N022', name: 'TATAY', category: 'Family' },
  { id: 'N023', name: 'JOCELYN', category: 'Family' },
  { id: 'N024', name: 'BELEN', category: 'Family' },
  { id: 'N025', name: 'ROSALIE', category: 'Family' },
  { id: 'N026', name: 'MEAN', category: 'Family' },
  { id: 'N027', name: 'ATE HAZEL', category: 'Family' },
]

export const prizes: readonly Prize[] = [
  { id: 'P001', name: 'Rice Cooker', category: 'Minor' },
  { id: 'P002', name: 'Kettle', category: 'Minor' },
  { id: 'P003', name: 'Rice Cooker', category: 'Minor' },
  { id: 'P004', name: 'Kettle', category: 'Minor' },
  { id: 'P005', name: 'Single Burner', category: 'Minor' },
  { id: 'P006', name: 'Sandwich Maker', category: 'Minor' },
  { id: 'P007', name: 'Fundador', category: 'Family' },
  { id: 'P008', name: 'Double Burner', category: 'Family' },
  { id: 'P009', name: 'Turbo Electric Fan', category: 'Mid' },
  { id: 'P010', name: 'Griller', category: 'Major' },
  { id: 'P011', name: 'Single Burner', category: 'Minor' },
  { id: 'P012', name: 'Sandwich Maker', category: 'Minor' },
  { id: 'P013', name: 'Bread Toaster', category: 'Minor' },
  { id: 'P014', name: 'Cellphone', category: 'Family' },
  { id: 'P015', name: 'Sofa Bed', category: 'Mid' },
  { id: 'P016', name: 'Microwave Oven', category: 'Major' },
  { id: 'P017', name: 'Bread Toaster', category: 'Minor' },
  { id: 'P018', name: 'Kettle', category: 'Minor' },
  { id: 'P019', name: 'Kettle', category: 'Minor' },
  { id: 'P020', name: 'Iron', category: 'Minor' },
  { id: 'P021', name: 'Double Burner', category: 'Family' },
  { id: 'P022', name: 'Turbo Electric Fan', category: 'Mid' },
  { id: 'P023', name: 'Cellphone', category: 'Family' },
  { id: 'P024', name: 'Griller', category: 'Major' },
  { id: 'P025', name: 'Cellphone', category: 'Family' },
  { id: 'P026', name: 'Dryer', category: 'Major' },
  { id: 'P027', name: 'Aircon', category: 'Major' },
]
