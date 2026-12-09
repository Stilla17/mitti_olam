/** Kiritilgan matndan +998 dan keyingi 9 ta raqamni ajratib oladi. */
export function normalizePhone(input: string): string {
  let digits = input.replace(/\D/g, '')
  if (digits.length > 9 && digits.startsWith('998')) digits = digits.slice(3)
  return digits.slice(0, 9)
}

/** "901234567" -> "90 123 45 67" */
export function formatPhone(digits: string): string {
  return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)]
    .filter(Boolean)
    .join(' ')
}
