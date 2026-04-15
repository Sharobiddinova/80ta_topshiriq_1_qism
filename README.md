# Web3.js 8 ta topshiriq (alohida fayllarda)

Bu loyiha siz soragan 8 ta topshiriqni alohida fayllarda bajarilgan holda tayyorlaydi.

## 1) Ornatish

```bash
npm install
```

`.env.example` dan nusxa olib `.env` qiling va qiymatlarni toldiring:

```bash
copy .env.example .env
```

## 2) Fayllar royxati (har biri alohida topshiriq)

1. `1_install_web3.md` - Web3.js va dotenv kutubxonalarini ornatish.
2. `2_connect_localhost_metamask.html` - Localhost tarmogini MetaMaskga ulash.
3. `3_load_abi.js` - ABI faylni loyihaga yuklash.
4. `4_create_contract_object.js` - Contract address orqali contract object yaratish.
5. `5_call_view_function.js` - View funksiyani chaqirish va natijani konsolga chiqarish.
6. `6_send_transaction.js` - `send` metodi bilan tranzaksiya yuborish.
7. `7_error_handling.js` - Error handling va foydalanuvchiga xabar chiqarish.
8. `8_gas_settings.js` - Gas limit va gas price ni sozlash.

Qo'shimcha:
- `abi/ContractABI.json` - Contract ABI fayli.
- `2_task2_server.cjs` - 2-topshiriq uchun local HTTP server.
- `2_run_task2.bat` - 2-topshiriqni avtomatik ochish (Windows).

## 3) Ishga tushirish buyruqlari

```bash
npx hardhat node
npm run deploy:local
node 3_load_abi.js
node 4_create_contract_object.js
node 5_call_view_function.js
node 6_send_transaction.js
node 7_error_handling.js
node 8_gas_settings.js
```

`deploy:local` dan keyin chiqqan `SimpleStorage` addressini `.env` dagi `CONTRACT_ADDRESS`ga yozing.

`2_connect_localhost_metamask.html` faylini brauzerda ochib tugmani bosing.
Yoki Windows uchun bir bosishda ochish:

```bash
2_run_task2.bat
```

Bu `http://127.0.0.1:5500/2_connect_localhost_metamask.html` manzilini avtomatik ochadi.

## 4) MetaMask Localhost sozlamasi

HTML fayl ichida quyidagi network parametrlari ishlatiladi:
- Chain ID: `1337` (`0x539`)
- RPC URL: `http://127.0.0.1:8545`
- Currency Symbol: `ETH`

## 5) Eslatma

- `abi/ContractABI.json` ichida `getValue` va `setValue` funksiyalari bor deb olindi.
- Agar sizga berilgan kontrakt funksiya nomlari boshqacha bolsa, `.env` ichida `VIEW_FUNCTION`, `SEND_FUNCTION`, `VIEW_ARGS`, `SEND_ARGS` ni moslab qoying.
