"use strict";

document.addEventListener("contextmenu", function (event) {
    if (event.target.closest("img, video, canvas, .protected-content")) {
        event.preventDefault();
    }
});

document.addEventListener("dragstart", function (event) {
    if (event.target.closest("img, video, canvas")) {
        event.preventDefault();
    }
});

document.addEventListener("DOMContentLoaded", function () {

    // Prevent image dragging
    document.querySelectorAll("img").forEach(function (image) {
        image.draggable = false;
    });

    // Remove download attributes from local links
    document.querySelectorAll("a[download]").forEach(function (link) {
        link.removeAttribute("download");
    });

    // Hide native video download controls where supported
    document.querySelectorAll("video").forEach(function (video) {
        video.setAttribute(
            "controlsList",
            "nodownload"
        );
    });

});