const axios = require('axios')
const web3 = require('@solana/web3.js');

const GetTransactionHistory = (
    blockChain,
    chainid,
    address = "",
    contractAddress = [],
    perhash = "",
    apiKey = "",
    transactionType = ""
) => {
    return new Promise(async (resolve, reject) => {
        try {
            if (blockChain === "EVM") {
                // EVM-specific code block
                // For example, your existing EVM code here
                const normalizedAddress = address.toLowerCase();

                const { data: evmresult } = await axios.get(
                    `https://api.etherscan.io/v2/api?chainid=${chainid}&module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=1&offset=30&sort=desc&apikey=${apiKey}`
                );

                if (evmresult?.status !== "1" || !evmresult?.result?.length) {
                    return resolve({ status: true, result: [] });
                }

                function decodeTransferInput(input) {
                    const data = input.slice(2);
                    const addressHex = data.slice(8 + 24, 8 + 64);
                    const to = "0x" + addressHex;
                    const amountHex = data.slice(8 + 64, 8 + 128);
                    const amount = BigInt("0x" + amountHex).toString();
                    return { to, amount };
                }

                const evmFinalResult = [];

                for (const tx of evmresult.result) {
                    if (tx.hash === perhash) break;

                    if (tx.methodId === "0x" && tx.functionName === "") {
                        const obj = {
                            hash: tx.hash,
                            from: tx.from,
                            to: tx.to,
                            value: tx.value,
                            contractAddress: tx.contractAddress,
                        };
                        obj.type = obj.to.toLowerCase() === normalizedAddress ? "receive" : "send";

                        if (transactionType && obj.type !== transactionType) continue;

                        evmFinalResult.push(obj);
                        continue;
                    }

                    if (tx.methodId === "0xa9059cbb") {
                        const { to, amount } = decodeTransferInput(tx.input);

                        const obj = {
                            hash: tx.hash,
                            from: tx.from,
                            to,
                            value: amount,
                            contractAddress: tx.to,
                        };
                        obj.type = obj.to.toLowerCase() === normalizedAddress ? "receive" : "send";

                        if (contractAddress.length > 0 && !contractAddress.includes(obj.contractAddress)) continue;
                        if (transactionType && obj.type !== transactionType) continue;

                        evmFinalResult.push(obj);
                        continue;
                    }
                }
                console.log(evmFinalResult, "evmFinalResult")
                return resolve({ status: true, result: evmFinalResult });

            } else if (blockChain === "SOL") {

                const pubKey = new web3.PublicKey(address);
                console.log(pubKey)
                const { data: solanaresult } = await axios.post(`https://go.getblock.us/2a673c4654f54357b38a172aa75fa442`, {
                    jsonrpc: "2.0",
                    id: 1,
                    method: "getSignaturesForAddress",
                    params: [
                        "E7dRcZR4UWu51VGVkiD2Xbe5sqqdLEVFzWpetteEVxjs",
                        { limit: 20 }
                    ]
                });
                console.log(solanaresult, "solanaresult")
                return resolve({ status: true, result: "Run Solana logic here" }); // Replace this with actual code

                return resolve({ status: true, result: "Run Solana logic here" }); // Replace this with actual code

            } else {
                return resolve({ status: false, error: "Unsupported blockchain type" });
            }
        } catch (error) {
            console.error("GetTransactionHistory error:", error);
            return resolve({ status: false, error });
        }
    });
};

// module.exports = { GetTransactionHistory };

// GetTransactionHistory("EVM", "11155111", "0x52307495A627c14DF5590556b0F4cFd994334b14", [], "", "4RFDFCQBJD3B56BH48WR9FBMRJ59B2P2GY", "")
GetTransactionHistory("SOL", "", "4djyw7SiVYuBVWA6NUHJjKND1dK91GYXH75zwdbF7bM1", [], "", "", "")