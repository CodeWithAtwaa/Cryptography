# Cryptography Lab 🔐

An interactive web-based cryptography lab for exploring classical and symmetric encryption algorithms. This project demonstrates how cryptographic algorithms work through encryption, decryption, and step-by-step visual analysis.

## 📖 Overview

Cryptography Lab is an educational project designed to help students understand the fundamentals of cryptography through practical implementation.

The application provides an interactive interface for experimenting with the Playfair Cipher and the Data Encryption Standard (DES), allowing users to process messages and explore the internal operations of each algorithm.

## ✨ Features

- **Playfair Cipher**
  - Encrypt and decrypt messages using a custom key.
  - Generate and visualize the 5×5 Playfair key matrix.
  - Display the encryption and decryption process step by step.

- **DES (Data Encryption Standard)**
  - Encrypt and decrypt text using DES.
  - Explore the 16-round Feistel structure.
  - View intermediate operations and the final output.
  - Understand the transformation of plaintext into ciphertext.

- **Interactive Web Interface**
  - Switch between different cryptographic algorithms.
  - Enter custom messages and keys.
  - View results and algorithm analysis directly in the browser.

## 🛠️ Technologies

- HTML5
- CSS3
- JavaScript
- Python

## 📂 Project Structure

```text
Cryptography/
├── index.html
├── style.css
├── main.js
├── playfair.py
└── playfair-encrypt.py
```

## 🚀 Getting Started

### Prerequisites

- A modern web browser
- Python 3 (for running the Python scripts)

### Run the Web Application

1. Clone the repository:

   ```bash
   git clone https://github.com/CodeWithAtwaa/Cryptography.git
   ```

2. Navigate to the project directory:

   ```bash
   cd Cryptography
   ```

3. Open `index.html` in your browser.

No additional dependencies are required to run the web interface.

## 💡 How to Use

### Playfair Cipher

1. Open the application and select **Playfair**.
2. Enter the message you want to process.
3. Enter your encryption key.
4. Choose encryption or decryption.
5. Click **Process Text**.
6. Explore the generated key matrix, final result, and step-by-step analysis.

### DES

1. Select **DES** from the algorithm tabs.
2. Enter the plaintext or hexadecimal ciphertext.
3. Enter an 8-character ASCII key.
4. Choose encryption or decryption.
5. Click **Run DES**.
6. Review the final output and intermediate operations.

## 🎯 Learning Objectives

- Understand the difference between classical and modern cryptographic algorithms.
- Learn how encryption and decryption transform data.
- Explore the Playfair Cipher's matrix-based substitution rules.
- Understand DES and its 16-round Feistel structure.
- Practice implementing cryptographic algorithms using JavaScript and Python.
- Improve understanding of cryptography through interactive experimentation.

## ⚠️ Security Disclaimer

This project is intended for educational purposes only.

DES is considered obsolete and insecure for protecting real-world data. The implementation is designed to demonstrate cryptographic concepts and should not be used to secure sensitive information.

For production applications, use modern, professionally maintained cryptographic libraries and algorithms.

## 👨‍💻 Author

**Mohamed Tamer Atwa**

- GitHub: [@CodeWithAtwaa](https://github.com/CodeWithAtwaa)

---

⭐ If you find this project useful for learning cryptography, consider giving it a star!
