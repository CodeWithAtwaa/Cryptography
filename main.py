"""
============================================================
  VIGENERE CIPHER - explained step by step
============================================================
  Encryption:  c = (p + k) mod 26
  Decryption:  p = (c - k) mod 26

  p = plaintext letter as a number   (A=0, B=1, ..., Z=25)
  c = ciphertext letter as a number
  k = shift taken from the KEYWORD, repeated again and again

  Big idea:
      Caesar   -> ONE shift for the whole message
      Vigenere -> SEVERAL Caesar shifts used in rotation,
                  chosen by the letters of a keyword



============================================================
 How the key is repeated
============================================================
The shifts repeat cyclically:  10, 4, 24, 10, 4, 24, ...

IMPORTANT: the key advances on LETTERS only. Spaces and
punctuation are copied unchanged and do NOT use up a key letter.

Worked example: encrypt "We are" with the key "KEY"

    plain letter     W    e    a    r    e
    key letter       K    E    Y    K    E
    shift (k)       10    4   24   10    4
    p (0-25)        22    4    0   17    4
    p + k           32    8   24   27    8
    (p + k) mod 26   6    8   24    1    8
    cipher letter    G    i    y    b    i

Result: "Gi ybi"   (the space stays a space)

(Both e's became 'i' only because they met the same key letter E.
With key KEY, the word "eee" encrypts to "oic": three different
letters for the same plaintext letter.)

"""


# PART 1: Encryption
def vigenere_encrypt(text, keyword):
    shifts = [ord(c) - ord('A') for c in keyword.upper()]
    result = []
    key_index = 0                                # position in the key

    for ch in text:
        if ch.isalpha():
            base = ord('A') if ch.isupper() else ord('a')
            p = ord(ch) - base                   # letter -> number 0-25
            k = shifts[key_index % len(shifts)]  # current key shift
            c = (p + k) % 26                     # the encryption formula
            result.append(chr(c + base))         # number -> letter
            key_index += 1                       # advance key on letters only
        else:
            result.append(ch)                    # keep spaces/punctuation

    return ''.join(result)


# PART 2: Decryption
# Same steps, but SUBTRACT the shift instead of adding it.
def vigenere_decrypt(text, keyword):
    shifts = [ord(c) - ord('A') for c in keyword.upper()]
    result = []
    key_index = 0

    for ch in text:
        if ch.isalpha():
            base = ord('A') if ch.isupper() else ord('a')
            c = ord(ch) - base                   # letter -> number 0-25
            k = shifts[key_index % len(shifts)]
            p = (c - k) % 26                     # the decryption formula
            result.append(chr(p + base))         # number -> letter
            key_index += 1
        else:
            result.append(ch)

    return ''.join(result)


# PART 3: Try it
message = "We are discovered SAVE YOURSELF"
keyword = "Key"

encrypted = vigenere_encrypt(message, keyword)
decrypted = vigenere_decrypt(encrypted, keyword)

print("Original:  ", message)
print("Ciphertext:", encrypted)
print("Decrypted: ", decrypted)

