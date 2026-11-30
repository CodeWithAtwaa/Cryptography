document.getElementById('cipher-form').addEventListener('submit', function (e) {
    e.preventDefault();

    let message = document.getElementById('message').value.trim();
    let key = document.getElementById('key').value.trim();
    let mode = document.getElementById('list').value;

    let matrix = generatePlayfairMatrix(key);
    displayMatrix(matrix);

    let { pairs, stepsBefore } = prepareMessage(message, mode);
    let { finalResult, stepsExecution } = processPlayfair(pairs, matrix, mode);

    displayResults(finalResult, stepsBefore + stepsExecution);
});

function generatePlayfairMatrix(key) {
    let cleanKey = key.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '');
    let alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ";
    let uniqueChars = [];
    
    for (let char of (cleanKey + alphabet)) {
        if (!uniqueChars.includes(char)) {
            uniqueChars.push(char);
        }
    }

    let matrix = [];
    for (let i = 0; i < 25; i += 5) {
        matrix.push(uniqueChars.slice(i, i + 5));
    }
    return matrix;
}

function displayMatrix(matrix) {
    let flatMatrix = matrix.flat();
    let cells = document.querySelectorAll('.grid .cell');
    cells.forEach((cell, index) => {
        cell.textContent = flatMatrix[index];
        cell.classList.add('active');
    });
}

function prepareMessage(message, mode) {
    let cleanMsg = message.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '');
    let steps = `Prepared Input: ${cleanMsg}\n`;
    let pairs = [];

    if (mode === "encryption") {
        let modifiedMsg = "";
        for (let i = 0; i < cleanMsg.length; i++) {
            modifiedMsg += cleanMsg[i];
            if (i < cleanMsg.length - 1 && cleanMsg[i] === cleanMsg[i + 1] && (modifiedMsg.length % 2 !== 0)) {
                modifiedMsg += 'X';
                steps += `-> Duplicate fixed inside pair: ${cleanMsg[i]}${cleanMsg[i]} -> ${cleanMsg[i]}X\n`;
            }
        }
        
        if (modifiedMsg.length % 2 !== 0) {
            let lastChar = modifiedMsg[modifiedMsg.length - 1];
            modifiedMsg += 'Z';
            steps += `-> Lone final char fixed: ${lastChar} -> ${lastChar}X\n`;
        }

        for (let i = 0; i < modifiedMsg.length; i += 2) {
            pairs.push(modifiedMsg[i] + modifiedMsg[i + 1]);
        }
    } else {
        for (let i = 0; i < cleanMsg.length; i += 2) {
            pairs.push(cleanMsg[i] + (cleanMsg[i + 1] || 'X'));
        }
    }

    steps += `Split Digraphs: ${pairs.join(' ')}\n\n`;
    return { pairs, stepsBefore: steps };
}

function findPosition(char, matrix) {
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
            if (matrix[row][col] === char) return { row, col };
        }
    }
    return null;
}

function processPlayfair(pairs, matrix, mode) {
    let finalResult = "";
    let steps = `Cipher Execution Rules:\n`;
    let shift = (mode === "encryption") ? 1 : -1;

    pairs.forEach(pair => {
        let p1 = findPosition(pair[0], matrix);
        let p2 = findPosition(pair[1], matrix);
        let c1, c2;

        if (p1.row === p2.row) {
            c1 = matrix[p1.row][(p1.col + shift + 5) % 5];
            c2 = matrix[p2.row][(p2.col + shift + 5) % 5];
            steps += `-> ${pair} (Row Match) => ${c1}${c2}\n`;
        } else if (p1.col === p2.col) {
            c1 = matrix[(p1.row + shift + 5) % 5][p1.col];
            c2 = matrix[(p2.row + shift + 5) % 5][p2.col];
            steps += `-> ${pair} (Col Match) => ${c1}${c2}\n`;
        } else {
            c1 = matrix[p1.row][p2.col];
            c2 = matrix[p2.row][p1.col];
            steps += `-> ${pair} (Box Match) => ${c1}${c2}\n`;
        }
        finalResult += c1 + c2;
    });

    return { finalResult, stepsExecution: steps };
}

function displayResults(result, stepsText) {
    document.getElementById('result-box').style.display = 'block';
    document.getElementById('final-result').textContent = result.toLowerCase();
    document.getElementById('steps-log').textContent = stepsText;
}

// =========================
// =========================
// ======== DES ============
// =========================
// =========================


document.querySelectorAll('.cipher-tab').forEach(button => {
    button.addEventListener('click', () => {
        document.querySelectorAll('.cipher-tab').forEach(tab => {
            const selected = tab === button;
            tab.classList.toggle('active', selected);
            tab.setAttribute('aria-selected', String(selected));
        });
        document.querySelectorAll('.cipher-panel').forEach(panel => {
            panel.classList.toggle('active', panel.id === button.dataset.panel);
        });
    });
});

const desMode = document.getElementById('des-mode');
const desMessage = document.getElementById('des-message');
desMode.addEventListener('change', () => {
    const decrypting = desMode.value === 'decryption';
    desMessage.placeholder = decrypting
        ? 'Enter hexadecimal ciphertext to decrypt'
        : 'Enter text to encrypt';
});

document.getElementById('des-form').addEventListener('submit', event => {
    event.preventDefault();
    const errorBox = document.getElementById('des-error');
    const resultBox = document.getElementById('des-result');
    errorBox.textContent = '';
    errorBox.classList.remove('visible');
    resultBox.classList.remove('visible');

    try {
        const keyText = document.getElementById('des-key').value;
        const mode = desMode.value;
        const keyBytes = Array.from(keyText, char => char.charCodeAt(0));
        if (keyBytes.length !== 8 || keyBytes.some(byte => byte > 0x7f)) {
            throw new Error('The DES key must be exactly 8 ASCII characters.');
        }

        const isDecrypting = mode === 'decryption';
        let inputBytes;
        if (isDecrypting) {
            const hex = desMessage.value.replace(/\s+/g, '').replace(/^0x/i, '');
            if (!hex || !/^[0-9a-f]+$/i.test(hex) || hex.length % 16 !== 0) {
                throw new Error('Ciphertext must be hexadecimal and contain complete 16-character (8-byte) blocks.');
            }
            inputBytes = hexToBytes(hex);
        } else {
            inputBytes = Array.from(new TextEncoder().encode(desMessage.value));
            if (inputBytes.length === 0) {
                throw new Error('Enter a message to encrypt.');
            }
            if (inputBytes.length > 512) {
                throw new Error('Messages are limited to 512 UTF-8 bytes so the full round trace stays readable.');
            }
        }

        const roundKeys = generateDesRoundKeys(keyBytes);
        const traces = [];
        let outputBytes;
        let paddingDescription;

        if (isDecrypting) {
            outputBytes = [];
            for (let offset = 0; offset < inputBytes.length; offset += 8) {
                const block = inputBytes.slice(offset, offset + 8);
                const { bytes, trace } = processDesBlock(block, roundKeys, true);
                outputBytes.push(...bytes);
                traces.push(trace);
            }

            const paddingLength = outputBytes[outputBytes.length - 1];
            if (paddingLength < 1 || paddingLength > 8 ||
                outputBytes.slice(-paddingLength).some(byte => byte !== paddingLength)) {
                throw new Error('Invalid PKCS#7 padding. Check that the ciphertext and key are correct.');
            }
            outputBytes = outputBytes.slice(0, -paddingLength);
            paddingDescription = `Removed ${paddingLength} PKCS#7 padding byte${paddingLength === 1 ? '' : 's'}`;
        } else {
            const paddingLength = 8 - (inputBytes.length % 8);
            const paddedBytes = inputBytes.concat(Array(paddingLength).fill(paddingLength));
            outputBytes = [];
            for (let offset = 0; offset < paddedBytes.length; offset += 8) {
                const block = paddedBytes.slice(offset, offset + 8);
                const { bytes, trace } = processDesBlock(block, roundKeys, false);
                outputBytes.push(...bytes);
                traces.push(trace);
            }
            paddingDescription = `Added ${paddingLength} PKCS#7 padding byte${paddingLength === 1 ? '' : 's'}`;
        }

        let finalOutput;
        if (isDecrypting) {
            try {
                finalOutput = new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(outputBytes));
            } catch {
                throw new Error('The decrypted bytes are not valid UTF-8 text. Check that the ciphertext and key are correct.');
            }
        } else {
            finalOutput = bytesToHex(outputBytes).toUpperCase();
        }

        document.getElementById('des-final-result').textContent = finalOutput || '(empty message)';
        renderDesTrace(traces, isDecrypting, paddingDescription);
        resultBox.classList.add('visible');
    } catch (error) {
        errorBox.textContent = error.message;
        errorBox.classList.add('visible');
    }
});

const DES_TABLES = {
    initialPermutation: [
        58, 50, 42, 34, 26, 18, 10, 2, 60, 52, 44, 36, 28, 20, 12, 4,
        62, 54, 46, 38, 30, 22, 14, 6, 64, 56, 48, 40, 32, 24, 16, 8,
        57, 49, 41, 33, 25, 17, 9, 1, 59, 51, 43, 35, 27, 19, 11, 3,
        61, 53, 45, 37, 29, 21, 13, 5, 63, 55, 47, 39, 31, 23, 15, 7
    ],
    finalPermutation: [
        40, 8, 48, 16, 56, 24, 64, 32, 39, 7, 47, 15, 55, 23, 63, 31,
        38, 6, 46, 14, 54, 22, 62, 30, 37, 5, 45, 13, 53, 21, 61, 29,
        36, 4, 44, 12, 52, 20, 60, 28, 35, 3, 43, 11, 51, 19, 59, 27,
        34, 2, 42, 10, 50, 18, 58, 26, 33, 1, 41, 9, 49, 17, 57, 25
    ],
    expansion: [
        32, 1, 2, 3, 4, 5, 4, 5, 6, 7, 8, 9, 8, 9, 10, 11, 12, 13,
        12, 13, 14, 15, 16, 17, 16, 17, 18, 19, 20, 21, 20, 21, 22, 23, 24, 25,
        24, 25, 26, 27, 28, 29, 28, 29, 30, 31, 32, 1
    ],
    permutation: [
        16, 7, 20, 21, 29, 12, 28, 17, 1, 15, 23, 26, 5, 18, 31, 10,
        2, 8, 24, 14, 32, 27, 3, 9, 19, 13, 30, 6, 22, 11, 4, 25
    ],
    permutedChoice1: [
        57, 49, 41, 33, 25, 17, 9, 1, 58, 50, 42, 34, 26, 18, 10, 2,
        59, 51, 43, 35, 27, 19, 11, 3, 60, 52, 44, 36, 63, 55, 47, 39,
        31, 23, 15, 7, 62, 54, 46, 38, 30, 22, 14, 6, 61, 53, 45, 37,
        29, 21, 13, 5, 28, 20, 12, 4
    ],
    permutedChoice2: [
        14, 17, 11, 24, 1, 5, 3, 28, 15, 6, 21, 10, 23, 19, 12, 4,
        26, 8, 16, 7, 27, 20, 13, 2, 41, 52, 31, 37, 47, 55, 30, 40,
        51, 45, 33, 48, 44, 49, 39, 56, 34, 53, 46, 42, 50, 36, 29, 32
    ],
    shifts: [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1],
    sBoxes: [
        [
            [14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7],
            [0, 15, 7, 4, 14, 2, 13, 1, 10, 6, 12, 11, 9, 5, 3, 8],
            [4, 1, 14, 8, 13, 6, 2, 11, 15, 12, 9, 7, 3, 10, 5, 0],
            [15, 12, 8, 2, 4, 9, 1, 7, 5, 11, 3, 14, 10, 0, 6, 13]
        ],
        [
            [15, 1, 8, 14, 6, 11, 3, 4, 9, 7, 2, 13, 12, 0, 5, 10],
            [3, 13, 4, 7, 15, 2, 8, 14, 12, 0, 1, 10, 6, 9, 11, 5],
            [0, 14, 7, 11, 10, 4, 13, 1, 5, 8, 12, 6, 9, 3, 2, 15],
            [13, 8, 10, 1, 3, 15, 4, 2, 11, 6, 7, 12, 0, 5, 14, 9]
        ],
        [
            [10, 0, 9, 14, 6, 3, 15, 5, 1, 13, 12, 7, 11, 4, 2, 8],
            [13, 7, 0, 9, 3, 4, 6, 10, 2, 8, 5, 14, 12, 11, 15, 1],
            [13, 6, 4, 9, 8, 15, 3, 0, 11, 1, 2, 12, 5, 10, 14, 7],
            [1, 10, 13, 0, 6, 9, 8, 7, 4, 15, 14, 3, 11, 5, 2, 12]
        ],
        [
            [7, 13, 14, 3, 0, 6, 9, 10, 1, 2, 8, 5, 11, 12, 4, 15],
            [13, 8, 11, 5, 6, 15, 0, 3, 4, 7, 2, 12, 1, 10, 14, 9],
            [10, 6, 9, 0, 12, 11, 7, 13, 15, 1, 3, 14, 5, 2, 8, 4],
            [3, 15, 0, 6, 10, 1, 13, 8, 9, 4, 5, 11, 12, 7, 2, 14]
        ],
        [
            [2, 12, 4, 1, 7, 10, 11, 6, 8, 5, 3, 15, 13, 0, 14, 9],
            [14, 11, 2, 12, 4, 7, 13, 1, 5, 0, 15, 10, 3, 9, 8, 6],
            [4, 2, 1, 11, 10, 13, 7, 8, 15, 9, 12, 5, 6, 3, 0, 14],
            [11, 8, 12, 7, 1, 14, 2, 13, 6, 15, 0, 9, 10, 4, 5, 3]
        ],
        [
            [12, 1, 10, 15, 9, 2, 6, 8, 0, 13, 3, 4, 14, 7, 5, 11],
            [10, 15, 4, 2, 7, 12, 9, 5, 6, 1, 13, 14, 0, 11, 3, 8],
            [9, 14, 15, 5, 2, 8, 12, 3, 7, 0, 4, 10, 1, 13, 11, 6],
            [4, 3, 2, 12, 9, 5, 15, 10, 11, 14, 1, 7, 6, 0, 8, 13]
        ],
        [
            [4, 11, 2, 14, 15, 0, 8, 13, 3, 12, 9, 7, 5, 10, 6, 1],
            [13, 0, 11, 7, 4, 9, 1, 10, 14, 3, 5, 12, 2, 15, 8, 6],
            [1, 4, 11, 13, 12, 3, 7, 14, 10, 15, 6, 8, 0, 5, 9, 2],
            [6, 11, 13, 8, 1, 4, 10, 7, 9, 5, 0, 15, 14, 2, 3, 12]
        ],
        [
            [13, 2, 8, 4, 6, 15, 11, 1, 10, 9, 3, 14, 5, 0, 12, 7],
            [1, 15, 13, 8, 10, 3, 7, 4, 12, 5, 6, 11, 0, 14, 9, 2],
            [7, 11, 4, 1, 9, 12, 14, 2, 0, 6, 10, 13, 15, 3, 5, 8],
            [2, 1, 14, 7, 4, 10, 8, 13, 15, 12, 9, 0, 3, 5, 6, 11]
        ]
    ]
};

function permuteDes(value, inputWidth, table) {
    let result = 0n;
    for (const position of table) {
        result = (result << 1n) | ((value >> BigInt(inputWidth - position)) & 1n);
    }
    return result;
}

function bytesToBigInt(bytes) {
    return bytes.reduce((value, byte) => (value << 8n) | BigInt(byte), 0n);
}

function bigIntToBytes(value, length) {
    const bytes = Array(length);
    for (let index = length - 1; index >= 0; index--) {
        bytes[index] = Number(value & 0xffn);
        value >>= 8n;
    }
    return bytes;
}

function toFixedHex(value, digits) {
    return value.toString(16).toUpperCase().padStart(digits, '0');
}

function generateDesRoundKeys(keyBytes) {
    const key = permuteDes(bytesToBigInt(keyBytes), 64, DES_TABLES.permutedChoice1);
    const mask28 = (1n << 28n) - 1n;
    let left = (key >> 28n) & mask28;
    let right = key & mask28;
    return DES_TABLES.shifts.map(shift => {
        left = ((left << BigInt(shift)) | (left >> BigInt(28 - shift))) & mask28;
        right = ((right << BigInt(shift)) | (right >> BigInt(28 - shift))) & mask28;
        return permuteDes((left << 28n) | right, 56, DES_TABLES.permutedChoice2);
    });
}

function desRoundFunction(right, roundKey) {
    const expanded = permuteDes(BigInt(right), 32, DES_TABLES.expansion) ^ roundKey;
    let substituted = 0n;
    for (let box = 0; box < 8; box++) {
        const sixBits = Number((expanded >> BigInt(42 - (box * 6))) & 0x3fn);
        const row = ((sixBits & 0x20) >> 4) | (sixBits & 1);
        const column = (sixBits >> 1) & 0xf;
        substituted = (substituted << 4n) | BigInt(DES_TABLES.sBoxes[box][row][column]);
    }
    return Number(permuteDes(substituted, 32, DES_TABLES.permutation));
}

function processDesBlock(blockBytes, roundKeys, decrypting) {
    const block = bytesToBigInt(blockBytes);
    const permuted = permuteDes(block, 64, DES_TABLES.initialPermutation);
    let left = Number((permuted >> 32n) & 0xffffffffn);
    let right = Number(permuted & 0xffffffffn);
    const trace = {
        input: bytesToHex(blockBytes).toUpperCase(),
        initialPermutation: toFixedHex(permuted, 16),
        rounds: []
    };

    for (let index = 0; index < 16; index++) {
        const keyIndex = decrypting ? 15 - index : index;
        const oldLeft = left;
        const oldRight = right;
        left = oldRight;
        right = (oldLeft ^ desRoundFunction(oldRight, roundKeys[keyIndex])) >>> 0;
        trace.rounds.push({
            number: index + 1,
            key: keyIndex + 1,
            left: toFixedHex(BigInt(left), 8),
            right: toFixedHex(BigInt(right), 8),
            roundKey: toFixedHex(roundKeys[keyIndex], 12)
        });
    }

    const preoutput = (BigInt(right) << 32n) | BigInt(left);
    const output = permuteDes(preoutput, 64, DES_TABLES.finalPermutation);
    trace.preoutput = toFixedHex(preoutput, 16);
    trace.output = toFixedHex(output, 16);
    return { bytes: bigIntToBytes(output, 8), trace };
}

function bytesToHex(bytes) {
    return bytes.map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
    const bytes = [];
    for (let index = 0; index < hex.length; index += 2) {
        bytes.push(parseInt(hex.slice(index, index + 2), 16));
    }
    return bytes;
}

function renderDesTrace(traces, decrypting, paddingDescription) {
    const traceContainer = document.getElementById('des-trace');
    traceContainer.replaceChildren();

    const overview = document.createElement('p');
    overview.className = 'panel-description';
    overview.textContent = `${decrypting ? 'Decryption' : 'Encryption'} uses ECB mode. ${paddingDescription}. ${traces.length} block${traces.length === 1 ? '' : 's'} processed.`;
    traceContainer.append(overview);

    traces.forEach((trace, blockIndex) => {
        const blockSection = document.createElement('section');
        blockSection.className = 'trace-block';

        const heading = document.createElement('h4');
        heading.textContent = `Block ${blockIndex + 1} — 64 bits`;
        blockSection.append(heading);

        const stages = [
            ['Input block', trace.input],
            ['Initial permutation (IP)', trace.initialPermutation],
            ['After round 16 (R16 || L16)', trace.preoutput],
            ['Final permutation (FP)', trace.output]
        ];
        stages.forEach(([label, value]) => {
            const stage = document.createElement('div');
            stage.className = 'trace-stage';
            const name = document.createElement('span');
            name.textContent = `${label}:`;
            const code = document.createElement('code');
            code.textContent = value;
            stage.append(name, code);
            blockSection.append(stage);
        });

        const tableWrap = document.createElement('div');
        tableWrap.className = 'round-table-wrap';
        const table = document.createElement('table');
        table.className = 'round-table';
        const header = document.createElement('thead');
        const headerRow = document.createElement('tr');
        ['Round', 'Subkey', 'Left half (L)', 'Right half (R)'].forEach(title => {
            const cell = document.createElement('th');
            cell.scope = 'col';
            cell.textContent = title;
            headerRow.append(cell);
        });
        header.append(headerRow);
        const body = document.createElement('tbody');
        trace.rounds.forEach(round => {
            const row = document.createElement('tr');
            [
                `Round ${round.number}${decrypting ? ` (K${round.key})` : ''}`,
                round.roundKey,
                round.left,
                round.right
            ].forEach(value => {
                const cell = document.createElement('td');
                const code = document.createElement('code');
                code.textContent = value;
                cell.append(code);
                row.append(cell);
            });
            body.append(row);
        });
        table.append(header, body);
        tableWrap.append(table);
        blockSection.append(tableWrap);
        traceContainer.append(blockSection);
    });
}
