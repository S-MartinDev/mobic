<!-- written: Claude (an AI), from the OCR H446 specification -->

# Data types

## Primitive data types
**Integer** (whole numbers), **real/floating point** (numbers with fractions), **Boolean** (true/false), **character** (one symbol) and **string** (text). Choose the type that suits the data: for example a phone number is a *string* (leading zeros, no arithmetic), a price a *real*. Types can be converted (casting), for example string to integer.

## Binary and hexadecimal
Computers store everything in binary because hardware uses two-state switches. What a pattern *means* depends on how it is interpreted (number, character, colour, sound).
- Convert by place value (128, 64, 32, 16, 8, 4, 2, 1).
- **Hexadecimal** (base 16, digits 0-9 and A-F) is a shorthand for binary: **one hex digit = four bits**. It is shorter, easier for people to read and less error-prone. Used for colours, memory addresses and MAC addresses.
Example: `1011 0110` = `B6` = 182.

## Negative integers
- **Sign and magnitude:** the first bit is the sign (0 positive, 1 negative) and the rest are the size. Simple, but there are two zeros and arithmetic is awkward.
- **Two's complement:** the most significant bit has a *negative* place value. To negate a number, **invert the bits and add 1**. In 8 bits the range is -128 to +127. Addition and subtraction work normally.
Example: 8-bit -5: 5 = `00000101` -> invert `11111010` -> add 1 -> `11111011`.

## Binary addition and subtraction
Add column by column: 0+0=0, 0+1=1, 1+1=10 (write 0, carry 1), 1+1+1=11. **Subtract by adding the two's complement** of the number being subtracted. An **overflow** happens when the result is too big for the bits available.

## Floating point
A real number is stored as **mantissa x 2^exponent**, with both stored in two's complement. A larger exponent gives a bigger range, a larger mantissa gives more precision.
- **Normalised:** the mantissa starts `01` (positive) or `10` (negative), so the first two bits differ. This gives the maximum precision for the bits, and a unique representation.
- To normalise, shift the mantissa until it starts `01` or `10` and adjust the exponent to match (each left shift of the mantissa subtracts 1 from the exponent).
- **Arithmetic:** for addition and subtraction, make the exponents equal (shift the mantissa of the smaller), add or subtract the mantissas, then normalise.
Example: mantissa `0.1100000`, exponent `0011` (3) = 0.11 x 2^3 = 110 in binary = 6.

## Bitwise operations and masks
- **Logical shift left** multiplies by 2, **right** divides by 2 (discarding the bit shifted out, and filling with 0).
- **AND mask:** clears chosen bits (AND with 0) or tests them.
- **OR mask:** sets chosen bits (OR with 1).
- **XOR mask:** flips chosen bits (XOR with 1).

## Character sets
A **character set** assigns a binary code to each character. **ASCII** uses 7 bits (128 characters), and extended versions 8. **Unicode** uses more bits (up to 32) to cover the world's languages, symbols and emoji. It needs more storage per character, but it is the reason text in any language can be stored. You do not need to memorise values, but know that codes for letters are in sequence (so `'A' + 1 = 'B'`).
