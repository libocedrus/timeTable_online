export function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const next = y;
    y = x % y;
    x = next;
  }
  return x;
}

export function calculateGCD(numbers) {
  const uniqueNumbers = [...new Set(numbers)];
  if (!uniqueNumbers.length) {
    return 0;
  }
  let result = uniqueNumbers[0];
  for (let index = 1; index < uniqueNumbers.length; index += 1) {
    result = gcd(result, uniqueNumbers[index]);
    if (result === 1) {
      return 1;
    }
  }
  return result;
}
