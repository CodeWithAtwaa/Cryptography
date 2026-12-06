# Cryptography Practical

## Team Members

| Name | Section number |
| :--- | :---: |
| Mohamed Tamer Atwa El-Sayed | 3 |
| Mohamed Ehab Abdel Aziz Abu Warda | 3 |
| Ahmed Osama Saeed | 1 |
| Samir Ali Awad El-Sayed | 2 |

## Cryptography Ciphers

- We use the `Vigenère Cipher`

## Overview

- The **Vigenère Cipher** is a method of encrypting alphabetic text by using a series of interwoven Caesar ciphers based on the letters of a keyword.

## Math Formula

- **Encryption**  C = (P + K) % 26
- **Decryption**  P = (C - K) % 26

## Real EXample

### Encryption

- **Plaintext**: "Sokan El Leel"
- **Key**: "I Hate this"
- **Formula** $C = (P + K) \pmod{26}$

| Type | Value |
| :--- | :--- |
| **Key** | `i h a t e t h i s i h` |
| **Plaintext** | `s o k a n e l l e e l` |
| **Cipher** | `a v k t r x s t w m s` |

### Decryption

- **Cipher:** `avktrxstwms`
- **Key:** `I Hate this`
- **Formula:** $P = (C - K) \pmod{26}$

| Type | Value |
| :--- | :--- |
| **Key** | `i h a t e t h i s i h` |
| **Cipher** | `a v k t r x s t w m s` |
| **Plaintext** | `s o k a n e l l e e l` |
