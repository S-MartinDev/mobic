<!-- written: Claude (an AI), from the OCR H446 specification -->

# Compression, encryption and hashing

## Why compress?
Smaller files use less storage and are **faster to send**, which matters on the Internet.
- **Lossy:** permanently removes some data (detail the eye or ear is unlikely to notice). Much smaller files, but the original cannot be rebuilt. For photos, video, audio (JPEG, MP3).
- **Lossless:** the original can be rebuilt exactly. Smaller savings. Needed for text, program files, and any data where every bit matters (PNG, ZIP).

## Run-length encoding (RLE)
Replaces a run of repeated data with a count and the value.
`AAAABBBCC` becomes `4A3B2C`. It works best where there are long runs, such as simple images with large areas of one colour, and can make data *bigger* if there are few repeats.

## Dictionary coding
Repeated patterns (such as common words) are stored once in a **dictionary** and replaced in the data by a short code. Both sides need the dictionary (it is stored in the file). It works well on text with repeated words.

## Encryption
Encryption scrambles data (plaintext) into **ciphertext** so that only people with the key can read it. It is needed to keep data confidential in transit and in storage.
- **Symmetric:** the **same key** encrypts and decrypts. Fast, but the key must be shared securely, which is the weakness.
- **Asymmetric:** a **public key** encrypts and a different, **private key** decrypts. The public key can be shared openly, so there is no secret to exchange. Slower. Used to set up secure connections (and, in reverse, for digital signatures).

## Hashing
A hash function turns any input into a **fixed-size value** (hash). It is **one-way**, so you cannot recover the input, and the same input always gives the same hash.
Uses:
- **Storing passwords:** the system stores the hash, not the password. At login it hashes what you typed and compares.
- **Checking integrity:** a changed file gives a different hash.
- **Hash tables:** the hash gives the storage position, for very fast lookup.
- **Digital signatures.**
A good hash makes **collisions** (two inputs with the same hash) very unlikely.

**Do not confuse** hashing with encryption: encryption is reversible with a key, hashing is not.
