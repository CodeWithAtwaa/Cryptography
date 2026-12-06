document.addEventListener('DOMContentLoaded', () => {
    const cipherForm = document.getElementById('cipherForm');
    const plaintextInput = document.getElementById('plaintext');
    const keyInput = document.getElementById('key');
    const operationSelect = document.getElementById('operation');
    const visualizerSection = document.getElementById('visualizer');
    const resultTextarea = document.getElementById('result');
    const plainRow = document.getElementById('plainRow');
    const keyRow = document.getElementById('keyRow');
    const executionTable = document.getElementById('executionTable');
    const formulaHint = document.getElementById('formulaHint');

    // Main Form Submit
    cipherForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const text = plaintextInput.value;
        // Extract only alphabetic characters from the key
        const cleanKey = keyInput.value.replace(/[^a-zA-Z]/g, '').toUpperCase();
        const isDecrypt = operationSelect.value === 'decrypt';

        // Update formula text based on operation
        formulaHint.innerHTML = isDecrypt
            ? 'Each letter is converted to a number (A=0 to Z=25). Formula: <strong>P = (C - K + 26) mod 26</strong>'
            : 'Each letter is converted to a number (A=0 to Z=25). Formula: <strong>C = (P + K) mod 26</strong>';

        // Clear previous visualization
        plainRow.innerHTML = '';
        keyRow.innerHTML = '';
        executionTable.innerHTML = '';

        let finalResult = '';
        let keyIndex = 0;

        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            const isLetter = /[a-zA-Z]/.test(char);

            if (isLetter) {
                // Create plain character box
                const plainBox = document.createElement('div');
                plainBox.className = 'char-box';
                plainBox.textContent = char;
                plainRow.appendChild(plainBox);

                const isUpperCase = char === char.toUpperCase();
                const baseCode = isUpperCase ? 65 : 97;

                const pVal = char.charCodeAt(0) - baseCode;
                const kChar = cleanKey[keyIndex % cleanKey.length];
                const kVal = kChar.charCodeAt(0) - 65;

                let outVal;
                let calcString;

                if (isDecrypt) {
                    outVal = (pVal - kVal + 26) % 26;
                    calcString = `(${pVal} - ${kVal} + 26) % 26 = ${outVal}`;
                } else {
                    outVal = (pVal + kVal) % 26;
                    calcString = `(${pVal} + ${kVal}) % 26 = ${outVal}`;
                }

                const outChar = String.fromCharCode(outVal + baseCode);
                finalResult += outChar;

                // Populate key box
                const keyBox = document.createElement('div');
                keyBox.className = 'char-box key-char';
                keyBox.textContent = kChar;
                keyRow.appendChild(keyBox);

                // Add row to execution table
                const tr = document.createElement('tr');
                const values = [
                    String(keyIndex + 1),
                    `${char} (${pVal})`,
                    `${kChar} (${kVal})`,
                    calcString,
                    outChar
                ];
                values.forEach((value, columnIndex) => {
                    const td = document.createElement('td');
                    if (columnIndex === 4) {
                        const badge = document.createElement('span');
                        badge.className = 'badge-output';
                        badge.textContent = value;
                        td.appendChild(badge);
                    } else {
                        td.textContent = value;
                    }
                    tr.appendChild(td);
                });
                executionTable.appendChild(tr);

                keyIndex++;
            } else {
                // Non-alphabetic character remains unchanged
                finalResult += char;
            }
        }

        resultTextarea.value = finalResult;
        visualizerSection.classList.remove('hidden');
        visualizerSection.scrollIntoView({ behavior: 'smooth' });
    });

    // Reset Form
    cipherForm.addEventListener('reset', () => {
        visualizerSection.classList.add('hidden');
        plainRow.innerHTML = '';
        keyRow.innerHTML = '';
        executionTable.innerHTML = '';
        resultTextarea.value = '';
        messageEl.textContent = '';
    });


});


