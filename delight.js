(function () {
  // Tap the name on touch screens to draw the lotus (hover handles it on desktop).
  var name = document.querySelector(".name");
  if (name) {
    name.addEventListener("click", function () { name.classList.toggle("bloom"); });
  }

  // A note for anyone who opens the console.
  var dark = document.documentElement.dataset.theme !== "light";
  var fg = dark ? "#ededed" : "#111";
  var muted = dark ? "#ffffff8c" : "#0000008f";
  console.log(
    "%c🪷 You opened the console.%c\n\nYou're my kind of person. If you like knowing how things work underneath, we'd probably get along.\n\nSay hi: rajat.lsv@gmail.com\n— Rajat",
    "font: 600 14px Inter, system-ui, sans-serif; color: " + fg + ";",
    "font: 13px/1.6 Inter, system-ui, sans-serif; color: " + muted + ";"
  );
})();
