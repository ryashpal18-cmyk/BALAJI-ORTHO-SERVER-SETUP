export interface MedicineProduct {
  id: string;
  name: string;
  rate: number;
}

export interface MedicineLine {
  name: string;
  quantity: number;
  rate: number;
}

const prefix = "Medicine · ";

export function medicineCharge(line: MedicineLine) {
  return Math.round(line.rate * 100) * line.quantity / 100;
}

export function medicineBillItem(line: MedicineLine) {
  const name = line.name.trim().replace(/:/g, "：").replace(/\|/g, "｜");
  return { name: `${prefix}${name} × ${line.quantity}`, amount: String(medicineCharge(line)) };
}

export function readMedicineItem(name: string, amount: string): MedicineLine | null {
  if (!name.startsWith(prefix)) return null;
  const match = /^(.*) × ([1-9]\d*)$/.exec(name.slice(prefix.length));
  if (!match || !amount.trim()) return null;
  const quantity = Number(match[2]);
  const total = Number(amount);
  if (!Number.isSafeInteger(quantity) || !Number.isFinite(total) || total < 0) return null;
  return { name: match[1], quantity, rate: Math.round(total * 100 / quantity) / 100 };
}
