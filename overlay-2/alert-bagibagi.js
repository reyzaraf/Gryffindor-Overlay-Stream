// 1 poin per Rp 1.000. Kurung kurawal mencegah bentrok saat alert berikutnya memuat ulang skrip ini.
{
  const amount = Number("{{amount}}");
  const durasi = Number("{{duration}}"); // milidetik
  const poin = Math.floor(amount / 1000);
  if (amount > 0) document.querySelector(".nominal").textContent = `Rp ${amount.toLocaleString("id-ID")}`;
  if (poin > 0) {
    const angka = document.querySelector(".angka");
    angka.textContent = `+ ${poin.toLocaleString("id-ID")}`;
    angka.style.fontSize = `${Math.min(34, 200 / angka.textContent.length)}px`; // angka panjang mengecil supaya muat
    document.querySelector(".label").textContent = "poin untuk Gryffindor";
  }
  if (durasi > 1500) document.querySelector(".alert").animate(
    [{ opacity: 1 }, { opacity: 0, transform: "translateY(-40px)" }],
    { delay: durasi - 500, duration: 500, easing: "ease-in", fill: "forwards" });
}
