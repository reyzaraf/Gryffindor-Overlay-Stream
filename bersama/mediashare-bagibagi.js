// Untuk kolom JS Media Share di dashboard BagiBagi. Sama untuk semua desain.
const amount = Number("{{amount}}");
if (amount > 0) document.querySelector(".nominal").textContent = `Rp ${amount.toLocaleString("id-ID")}`;
