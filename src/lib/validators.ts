function luhnCheck(digits: string): boolean {
  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

export function validateSiren(siren: string): boolean {
  const clean = siren.replace(/\s/g, "");
  if (!/^\d{9}$/.test(clean)) return false;
  return luhnCheck(clean);
}

export function validateSiret(siret: string): boolean {
  const clean = siret.replace(/\s/g, "");
  if (!/^\d{14}$/.test(clean)) return false;
  return luhnCheck(clean);
}

export function validateTvaNumber(tva: string): boolean {
  const clean = tva.replace(/\s/g, "").toUpperCase();
  if (!/^FR\d{11}$/.test(clean)) return false;
  const key = parseInt(clean.substring(2, 4), 10);
  const siren = parseInt(clean.substring(4), 10);
  const expectedKey = (12 + 3 * (siren % 97)) % 97;
  return key === expectedKey;
}

export function validateIban(iban: string): boolean {
  const clean = iban.replace(/\s/g, "").toUpperCase();
  if (clean.length < 15 || clean.length > 34) return false;
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(clean)) return false;

  const rearranged = clean.substring(4) + clean.substring(0, 4);
  const numericStr = rearranged
    .split("")
    .map((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 65 && code <= 90 ? (code - 55).toString() : ch;
    })
    .join("");

  let remainder = 0;
  for (let i = 0; i < numericStr.length; i++) {
    remainder = (remainder * 10 + parseInt(numericStr[i], 10)) % 97;
  }
  return remainder === 1;
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validateCodePostal(code: string): boolean {
  return /^\d{5}$/.test(code.replace(/\s/g, ""));
}

export function validatePhone(phone: string): boolean {
  const clean = phone.replace(/[\s.\-()]/g, "");
  return /^(\+33|0)\d{9}$/.test(clean);
}
