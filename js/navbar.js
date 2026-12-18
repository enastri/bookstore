function toggleNavbar() {
    var nav = document.getElementById("navbar");
    var button = document.getElementById("toggle");
    var isOpen = nav.classList.toggle("open");
    button.setAttribute("aria-expanded", isOpen);
}