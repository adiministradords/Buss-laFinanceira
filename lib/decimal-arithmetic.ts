type Operator = '+' | '-' | '*' | '/';
const zero = BigInt(0);
const one = BigInt(1);
const ten = BigInt(10);

function decimal(text: string) {
  const [integer, fraction = ''] = text.split('.');
  return { units: BigInt(integer + fraction), scale: fraction.length };
}

function powerOfTen(scale: number) {
  return ten ** BigInt(scale);
}

function render(units: bigint, scale: number): string {
  if (!scale || units === zero) return units.toString();
  const digits = (units < zero ? -units : units).toString().padStart(scale + 1, '0');
  const fraction = digits.slice(-scale).replace(/0+$/, '');
  return (units < zero ? '-' : '') + digits.slice(0, -scale) + (fraction ? '.' + fraction : '');
}

function divide(numerator: bigint, denominator: bigint): string {
  if (!denominator) throw new Error('Não é possível dividir por zero.');
  const negative = (numerator < zero) !== (denominator < zero);
  const n = numerator < zero ? -numerator : numerator;
  const d = denominator < zero ? -denominator : denominator;
  let gcd = n, remainder = d;
  while (remainder) [gcd, remainder] = [remainder, gcd % remainder];
  let reduced = d / gcd;
  // A reduced fraction terminates precisely when its denominator divides a power of ten.
  function removeFactor(factor: bigint) {
    let count = 0;
    while (reduced % factor === zero) { reduced /= factor; count++; }
    return count;
  }
  const twos = removeFactor(BigInt(2));
  const fives = removeFactor(BigInt(5));
  const scale = reduced === one ? Math.max(twos, fives)
    : 32 + Math.max(0, d.toString().length - n.toString().length);
  const scaled = n * powerOfTen(scale);
  const rounded = (scaled + d / BigInt(2)) / d;
  return render(negative ? -rounded : rounded, scale);
}

export function arithmetic(left: string, operator: Operator, right: string): string {
  const a = decimal(left), b = decimal(right);
  if (operator === '*') return render(a.units * b.units, a.scale + b.scale);
  if (operator === '/') return divide(a.units * powerOfTen(b.scale), b.units * powerOfTen(a.scale));
  const scale = Math.max(a.scale, b.scale);
  const x = a.units * powerOfTen(scale - a.scale), y = b.units * powerOfTen(scale - b.scale);
  return render(operator === '+' ? x + y : x - y, scale);
}

export function displayDecimal(text: string): string {
  const [integer, fraction] = text.split('.');
  const grouped = BigInt(integer).toLocaleString('pt-BR');
  const sign = integer === '-0' ? '-' : '';
  return sign + grouped + (fraction === undefined ? '' : ',' + fraction);
}

// The financial form validates principal, monthly rate and period count before use.
export function compoundCents(principal: string, monthlyRate: string, months: number) {
  const capital = decimal(principal), rate = decimal(monthlyRate);
  const base = powerOfTen(rate.scale + 2);
  const exponent = BigInt(months);
  const denominator = powerOfTen(capital.scale) * base ** exponent;
  const numerator = capital.units * (base + rate.units) ** exponent;
  return (numerator * BigInt(100) + denominator / BigInt(2)) / denominator;
}

export function formatCents(value: bigint): string {
  const digits = value.toString().padStart(3, '0');
  return 'R$ ' + displayDecimal(digits.slice(0, -2)) + ',' + digits.slice(-2);
}
